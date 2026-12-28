# Case study, part 1: a contract for each registry

**What you’ll learn** Check registry extracts for duplicate counts and
reporting dates that precede the week of admission.

Hospitals sometimes report admissions weeks after patients arrive. The
admission week determines where to count each admission. The reporting
date tells us when the registry received it.

These batches cover the same indicator, location, age group and sex.

| Admission week | Reported in 2024 | Action                        |
|----------------|------------------|-------------------------------|
| 2024-03        | 15 January       | Count the first batch.        |
| 2024-03        | 22 January       | Add admissions reported late. |
| 2024-03        | 22 January again | Check for a duplicate.        |

The reader aggregates admissions by indicator, location, age and sex.
This combination defines a series. For a given series and admission
week, the reader returns one count per reporting date.

The [surveillance
plan](https://www.rwhite.no/plnr/articles/case-study-pipeline.md)
expects the same format for consultations and tests.

## Synthetic inputs

General practice supplies weekly totals by district. Hospitals report
individual admissions. The laboratory reports influenza and RSV results
for individual tests at national level. Admissions and tests can reach
the registry late.

Save
[case-study-registries.R](https://raw.githubusercontent.com/raubreywhite/plnr/main/vignettes/articles/case-study-registries.R)
in your working directory. The script uses data.table and cstime. Run it
to create the example tables, readers and validator.

``` r
source("case-study-registries.R")
```

Generate the synthetic registries

``` r
library(data.table)

calendar <- cstime::dates_by_isoyearweek[, .(
  isoyearweek,
  isoweek = cstime::isoyearweek_to_isoweek_n(isoyearweek),
  monday = as.Date(mon)
)]
calendar <- calendar[isoyearweek >= "2018-35" & isoyearweek <= "2024-03"]
today <- max(calendar$monday) + 6L
districts <- c("district_a", "district_b", "district_c")
season <- function(isoweek, peak) cos(2 * pi * (isoweek - peak) / 52)

set.seed(4)

# General practice: one file a week, one row for each district and week, one
# column for each diagnosis group.
raw_gp <- CJ(district = districts, isoyearweek = calendar$isoyearweek)
raw_gp[calendar, on = "isoyearweek", isoweek := i.isoweek]
raw_gp[, all_n := rpois(.N, 2000)]
raw_gp[, ili_n := rbinom(.N, all_n, plogis(-4 + 1.2 * season(isoweek, 5)))]
raw_gp[, isoweek := NULL]

# Hospitals: one row for each admission, with the date it reached the registry.
raw_hosp <- calendar[,
  .(
    admission_date = monday +
      sample(0:6, rpois(1, 20 * exp(1.1 * season(isoweek, 6))), TRUE)
  ),
  by = .(isoyearweek, isoweek)
]
raw_hosp[, district := sample(districts, .N, TRUE)]
raw_hosp[,
  diagnosis := sample(c("SARI", "other"), .N, TRUE, prob = c(0.8, 0.2))
]
raw_hosp[, registered_date := admission_date + rgeom(.N, 0.25)]
raw_hosp <- raw_hosp[
  registered_date <= today,
  .(admission_date, registered_date, district, diagnosis)
]

# The laboratory: one row for each test, with the results for two pathogens and
# the date the result was reported. National only.
raw_lab <- calendar[,
  .(
    sample_date = monday +
      sample(0:6, rpois(1, 400 + 120 * season(isoweek, 3)), TRUE)
  ),
  by = .(isoyearweek, isoweek)
]
raw_lab[, influenza := rbinom(.N, 1, plogis(-2.6 + 1.6 * season(isoweek, 5)))]
raw_lab[, rsv := rbinom(.N, 1, plogis(-3.0 + 1.4 * season(isoweek, 50)))]
raw_lab[,
  reported_date := sample_date + sample(0:20, .N, TRUE, prob = 0.8^(0:20))
]
raw_lab <- raw_lab[
  reported_date <= today,
  .(sample_date, reported_date, influenza, rsv)
]
```

``` r
head(raw_gp, 3)
#> Key: <district, isoyearweek>
#>      district isoyearweek all_n ili_n
#>        <char>      <char> <int> <int>
#> 1: district_a     2018-35  2009    15
#> 2: district_a     2018-36  1975    14
#> 3: district_a     2018-37  1971     7
head(raw_hosp, 3)
#>    admission_date registered_date   district diagnosis
#>            <Date>          <Date>     <char>    <char>
#> 1:     2018-09-01      2018-09-02 district_b      SARI
#> 2:     2018-09-02      2018-09-07 district_b      SARI
#> 3:     2018-09-01      2018-09-02 district_b     other
head(raw_lab, 3)
#>    sample_date reported_date influenza   rsv
#>         <Date>        <Date>     <int> <int>
#> 1:  2018-08-28    2018-09-03         0     0
#> 2:  2018-09-01    2018-09-12         0     0
#> 3:  2018-08-31    2018-08-31         0     0
```

## The contract

Each row records what the registry reported on one date for one series
and reference week. Sum across reporting dates to find the total
reported so far.

| Column | Meaning |
|----|----|
| `indicator_tag` | The indicator, prefixed with the registry, for example `hosp_sari`. |
| `location_code` | The location, for example `national` or `district_a`. |
| `age`, `sex` | The stratum. `total` where the registry does not split by it. |
| `isoyearweek_reference` | The ISO week the count belongs to, for example `2024-03`. |
| `reporting_date` | The date the count reached the registry. |
| `numerator` | The count. |
| `denominator` | The total, such as all tests for a count of positive tests. Use `NA` if there is no denominator. |

1.  The table MUST have the 8 columns above. It MAY have more, and the
    methods ignore them.
2.  The key columns `indicator_tag`, `location_code`, `age`, `sex` and
    `isoyearweek_reference` MUST be character. `reporting_date` MUST be
    a `Date`.
3.  The key columns, `reporting_date` and `numerator` MUST NOT be
    missing.
4.  `isoyearweek_reference` MUST be an ISO week of the form `YYYY-WW`,
    for example `2024-03`.
5.  Two rows MUST NOT share all of `indicator_tag`, `location_code`,
    `age`, `sex`, `isoyearweek_reference` and `reporting_date`.
6.  `reporting_date` MUST be on or after the Monday of the reference
    week. Use that Monday for complete weekly counts without reporting
    dates.
7.  Counts MUST be numeric, finite and non-negative. The numerator MUST
    be a whole number. Within a series, denominators MUST be present
    throughout or all `NA`.
8.  A numerator MUST NOT exceed its denominator where one exists.
9.  Each registry MUST include national data.

## Convert weekly consultations

The general practice reader assigns each complete week to its Monday. It
sums the district counts to obtain the national series.

``` r
monday_of <- function(isoyearweek) {
  weeks <- cstime::dates_by_isoyearweek
  as.Date(weeks$mon[match(isoyearweek, weeks$isoyearweek)])
}
week_of <- function(date) cstime::date_to_isoyearweek_c(date)
add_national <- function(d) {
  national <- d[,
    .(
      location_code = "national",
      numerator = sum(numerator),
      denominator = sum(denominator)
    ),
    keyby = .(indicator_tag, age, sex, isoyearweek_reference, reporting_date)
  ]
  rbindlist(list(d, national), use.names = TRUE)
}
```

``` r
get_data_gp <- function(raw = raw_gp) {
  # no reporting date: each week is complete when it arrives, so it counts as
  # reported on the Monday of its reference week (rule 6)
  d <- raw[, .(
    indicator_tag = "gp_ili",
    location_code = district,
    age = "total",
    sex = "total",
    isoyearweek_reference = isoyearweek,
    reporting_date = monday_of(isoyearweek),
    numerator = ili_n,
    denominator = all_n
  )]
  add_national(d)
}
```

``` r
head(get_data_gp(), 3)
#>    indicator_tag location_code    age    sex isoyearweek_reference
#>           <char>        <char> <char> <char>                <char>
#> 1:        gp_ili    district_a  total  total               2018-35
#> 2:        gp_ili    district_a  total  total               2018-36
#> 3:        gp_ili    district_a  total  total               2018-37
#>    reporting_date numerator denominator
#>            <Date>     <int>       <int>
#> 1:     2018-08-27        15        2009
#> 2:     2018-09-03        14        1975
#> 3:     2018-09-10         7        1971
```

## Check the registry before analysis

The pipeline checks each table on load. The validator stops early for
missing columns or incompatible date and count types. It reports the
remaining violations together.

Show the validator

``` r
contract_cols <- c(
  "indicator_tag",
  "location_code",
  "age",
  "sex",
  "isoyearweek_reference",
  "reporting_date",
  "numerator",
  "denominator"
)
contract_key <- setdiff(contract_cols, c("numerator", "denominator"))

check_contract <- function(d, registry) {
  if (!is.data.table(d)) {
    stop("registry ", registry, " breaks rule 1: not a data.table", call. = FALSE)
  }
  missing <- setdiff(contract_cols, names(d))
  if (length(missing) > 0) {
    stop(
      "registry ",
      registry,
      " breaks rule 1: no column ",
      paste(missing, collapse = ", "),
      call. = FALSE
    )
  }
  if (!inherits(d$reporting_date, "Date")) {
    stop("registry ", registry, " breaks rule 2: reporting_date is not a Date", call. = FALSE)
  }
  if (!is.numeric(d$numerator) || !is.numeric(d$denominator)) {
    stop("registry ", registry, " breaks rule 7: counts must be numeric", call. = FALSE)
  }
  mixed <- d[, .(mixed = anyNA(denominator) && !all(is.na(denominator))),
    by = .(indicator_tag, location_code, age, sex)]
  broken <- c(
    "2: a key column is not character" = !all(vapply(
      d[, setdiff(contract_key, "reporting_date"), with = FALSE],
      is.character, logical(1)
    )),
    "3: a key value or a numerator is missing" = anyNA(d[,
      c(contract_key, "numerator"),
      with = FALSE
    ]),
    "4: isoyearweek_reference is not an ISO week YYYY-WW" = anyNA(monday_of(
      d$isoyearweek_reference
    )),
    "5: two rows share a key" = anyDuplicated(d, by = contract_key) > 0,
    "6: a count is reported before its reference week" = any(
      d$reporting_date < monday_of(d$isoyearweek_reference),
      na.rm = TRUE
    ),
    "7: a count is negative, infinite or not whole" = any(
      d$numerator < 0 | is.infinite(d$numerator) | d$numerator %% 1 != 0,
      d$denominator < 0 | is.infinite(d$denominator) | is.nan(d$denominator),
      na.rm = TRUE
    ),
    "7: incomplete denominator within a series" = any(mixed$mixed),
    "8: a numerator is above its denominator" = any(
      d$numerator > d$denominator,
      na.rm = TRUE
    ),
    "9: no location_code national" = !"national" %in% d$location_code
  )
  if (any(broken)) {
    stop(
      "registry ",
      registry,
      " breaks rule ",
      paste(names(broken)[broken], collapse = "; rule "),
      call. = FALSE
    )
  }
  invisible(d)
}
```

If a table meets the contract, `check_contract()` returns it unchanged.

``` r
d_gp <- check_contract(get_data_gp(), "gp")
d_hosp <- check_contract(get_data_hosp(), "hosp")
d_lab <- check_contract(get_data_lab(), "lab")
rbindlist(lapply(list(gp = d_gp, hosp = d_hosp, lab = d_lab), function(d) {
  data.table(rows = nrow(d), indicators = uniqueN(d$indicator_tag), locations = uniqueN(d$location_code))
}), idcol = "registry")
#>    registry  rows indicators locations
#>      <char> <int>      <int>     <int>
#> 1:       gp  1128          1         4
#> 2:     hosp  6780          1         4
#> 3:      lab 13140          2         1
```

## Late reports

The hospital extract contains national counts of admissions for severe
acute respiratory infection. Each column below includes reports received
by the end of that Sunday. A blank means that the admission week had yet
to start.

|         | Week    | 07 Jan | 14 Jan | 21 Jan |
|:--------|:--------|-------:|-------:|-------:|
| 2024-01 | 2024-01 |     24 |     42 |     45 |
| 2024-02 | 2024-02 |        |     27 |     37 |
| 2024-03 | 2024-03 |        |        |     27 |

![](data:image/svg+xml;base64,PHN2ZyBhcmlhLWhpZGRlbj0idHJ1ZSIgZGF0YS1jb3VudHM9IjI0LCwsNDIsMjcsLDQ1LDM3LDI3Ij48L3N2Zz4=)

By 7 January the registry had received 24 reports of admissions in the
first week of 2024. Another 18 arrived the following week and three more
the week after that. All 45 admissions belong to the first week. Adding
the cumulative totals would count early reports more than once.

## Duplicate counts and invalid dates

Copy the first hospital record, including its reporting date.

``` r
duplicate <- rbind(d_hosp, d_hosp[1])
problem <- tryCatch(check_contract(duplicate, "hosp"), error = identity)
stopifnot(inherits(problem, "error"))
stopifnot(grepl("rule 5:", conditionMessage(problem), fixed = TRUE))
conditionMessage(problem)
#> [1] "registry hosp breaks rule 5: two rows share a key"
```

Rule 5 detects the repeated key. Check the source before discarding
either record.

A single file can contain several errors. Here the location is a factor
and the reporting date falls before the week of admission.

``` r
broken <- get_data_hosp()
broken[, location_code := factor(location_code)]
broken[1, reporting_date := reporting_date - 30L]
problem <- tryCatch(check_contract(broken, "hosp"), error = identity)
stopifnot(inherits(problem, "error"))
problem_text <- conditionMessage(problem)
stopifnot(grepl("rule 2:", problem_text, fixed = TRUE),
          grepl("rule 6:", problem_text, fixed = TRUE))
problem_text
#> [1] "registry hosp breaks rule 2: a key column is not character; rule 6: a count is reported before its reference week"
```

Rule 2 requires a character column for location. Rule 6 rules out the
early date. Check the date against the source before correcting the
reader.

Use the same validator in the registry package tests. The
[pipeline](https://www.rwhite.no/plnr/articles/case-study-pipeline.md)
uses the checked tables to choose between counts and rates.
