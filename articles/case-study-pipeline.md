# Case study, part 2: one pipeline over every registry

**What you’ll learn** Estimate weekly growth for the combinations of
indicator and location present in the registry extracts.

**Functions** `Plan$add_data()`, `Plan$get_data()`,
`Plan$add_argset_from_df()`, `Plan$run_all_with_data()`

The hospital reports admissions by district and nationally. The
laboratory reports only national results. A plan that paired every
indicator with every district would include analyses with no laboratory
data.

Instead, build the list of analyses from the [validated
extracts](https://www.rwhite.no/plnr/articles/case-study-contract.md).
Use those same records to estimate growth in consultations, admissions
and positive tests.

## Work out the expected analyses first

The hospital and general practice extracts each cover three districts
and the whole country. The laboratory measures two viruses nationally.
All three sources combine age groups and sexes in this example.

| Indicator            | North | South | West | National |
|----------------------|-------|-------|------|----------|
| Consultation share   | Yes   | Yes   | Yes  | Yes      |
| Admissions           | Yes   | Yes   | Yes  | Yes      |
| Influenza positivity | No    | No    | No   | Yes      |
| RSV positivity       | No    | No    | No   | Yes      |

**Table 1.** Available series by location

The plan should contain ten analyses. Crossing all four indicators with
all four locations would give sixteen. The six extra requests would ask
for district laboratory results. Reporting a zero for each missing
series would suggest that the laboratory had tested people in those
districts and found no positives.

**Figure 1.** From registry extracts to ten analyses

![](data:image/svg+xml;base64,PHN2ZyB2aWV3Ym94PSIwIDAgNjgwIDI1MCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsbGVkYnk9ImZhbi10aXRsZSIgc3R5bGU9IndpZHRoOiAxMDAlOyBtYXgtd2lkdGg6IDY4MHB4OyBoZWlnaHQ6IGF1dG87IGRpc3BsYXk6IGJsb2NrOyBtYXJnaW46IDAgYXV0bzsgZm9udC1mYW1pbHk6IGluaGVyaXQ7Ij48dGl0bGUgaWQ9ImZhbi10aXRsZSI+Ck9uZSBwbG5yIHBsYW4gaGFzIG9uZSBkYXRhIHNvdXJjZSBmb3IgZWFjaCBvZiB0aHJlZSByZWdpc3RyaWVzLiBJdCBtYWtlcwp0ZW4gYW5hbHlzZXMsIG9uZSBmb3IgZWFjaCBwYWlyIG9mIGFuIGluZGljYXRvciBhbmQgYSBsb2NhdGlvbi4gRWFjaAphbmFseXNpcyBydW5zIHRoZSBzYW1lIGFjdGlvbiBmdW5jdGlvbiwgYW5kIHRoZSByZXN1bHRzIGZvcm0gb25lIHRhYmxlCmFuZCBvbmUgZmlndXJlLgo8L3RpdGxlPgo8ZGVmcz48bWFya2VyIGlkPSJwYSIgdmlld2JveD0iMCAwIDEwIDEwIiByZWZ4PSI5IiByZWZ5PSI1IiBtYXJrZXJ3aWR0aD0iNiIgbWFya2VyaGVpZ2h0PSI2IiBvcmllbnQ9ImF1dG8tc3RhcnQtcmV2ZXJzZSI+PHBhdGggZD0iTTAsMCBMMTAsNSBMMCwxMCB6IiBmaWxsPSJjdXJyZW50Q29sb3IiIC8+PC9tYXJrZXI+PC9kZWZzPjxnIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjEiPjxnIGZpbGw9IiMyMTY2YWMiIGZpbGwtb3BhY2l0eT0iMC4yIj48cmVjdCB4PSIxMCIgeT0iMzAiIHdpZHRoPSIxMTAiIGhlaWdodD0iNDQiIHJ4PSI1IiAvPjxyZWN0IHg9IjEwIiB5PSIxMDAiIHdpZHRoPSIxMTAiIGhlaWdodD0iNDQiIHJ4PSI1IiAvPjxyZWN0IHg9IjEwIiB5PSIxNzAiIHdpZHRoPSIxMTAiIGhlaWdodD0iNDQiIHJ4PSI1IiAvPjwvZz48ZyBmaWxsPSIjNGQ5MjIxIiBmaWxsLW9wYWNpdHk9IjAuMiI+PHJlY3QgeD0iMTY1IiB5PSIyMCIgd2lkdGg9IjE2MCIgaGVpZ2h0PSI3MiIgcng9IjUiIC8+PHJlY3QgeD0iMTY1IiB5PSIxMzAiIHdpZHRoPSIxNjAiIGhlaWdodD0iOTQiIHJ4PSI1IiAvPjwvZz48ZyBmaWxsPSIjZTA4MjE0IiBmaWxsLW9wYWNpdHk9IjAuMiI+PHJlY3QgeD0iMzc1IiB5PSIyMCIgd2lkdGg9IjEzNSIgaGVpZ2h0PSI0MCIgcng9IjUiIC8+PHJlY3QgeD0iMzc1IiB5PSI3MiIgd2lkdGg9IjEzNSIgaGVpZ2h0PSI0MCIgcng9IjUiIC8+PHJlY3QgeD0iMzc1IiB5PSIxMjQiIHdpZHRoPSIxMzUiIGhlaWdodD0iNDAiIHJ4PSI1IiAvPjxyZWN0IHg9IjM3NSIgeT0iMTc2IiB3aWR0aD0iMTM1IiBoZWlnaHQ9IjQwIiByeD0iNSIgLz48L2c+PGcgZmlsbD0iIzk5OTk5OSIgZmlsbC1vcGFjaXR5PSIwLjEyIj48cmVjdCB4PSI1NjAiIHk9IjYwIiB3aWR0aD0iMTEwIiBoZWlnaHQ9IjU2IiByeD0iNSIgLz48cmVjdCB4PSI1NjAiIHk9IjE0MCIgd2lkdGg9IjExMCIgaGVpZ2h0PSI1NiIgcng9IjUiIC8+PC9nPjwvZz48ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIxLjQiIGZpbGw9Im5vbmUiIG1hcmtlci1lbmQ9InVybCgjcGEpIj48bGluZSB4MT0iMTIwIiB5MT0iNTIiIHgyPSIxNjMiIHkyPSI1MiI+PC9saW5lPjxsaW5lIHgxPSIxMjAiIHkxPSIxMjIiIHgyPSIxNjMiIHkyPSI2MiI+PC9saW5lPjxsaW5lIHgxPSIxMjAiIHkxPSIxOTIiIHgyPSIxNjMiIHkyPSI3MiI+PC9saW5lPjxsaW5lIHgxPSIyNDUiIHkxPSI5MiIgeDI9IjI0NSIgeTI9IjEyOCI+PC9saW5lPjxsaW5lIHgxPSIzMjUiIHkxPSIxNjAiIHgyPSIzNzMiIHkyPSI0MCI+PC9saW5lPjxsaW5lIHgxPSIzMjUiIHkxPSIxNzAiIHgyPSIzNzMiIHkyPSI5MiI+PC9saW5lPjxsaW5lIHgxPSIzMjUiIHkxPSIxODAiIHgyPSIzNzMiIHkyPSIxNDQiPjwvbGluZT48bGluZSB4MT0iMzI1IiB5MT0iMTkwIiB4Mj0iMzczIiB5Mj0iMTk2Ij48L2xpbmU+PGxpbmUgeDE9IjUxMCIgeTE9IjQwIiB4Mj0iNTU4IiB5Mj0iODAiPjwvbGluZT48bGluZSB4MT0iNTEwIiB5MT0iOTIiIHgyPSI1NTgiIHkyPSI4OCI+PC9saW5lPjxsaW5lIHgxPSI1MTAiIHkxPSIxNDQiIHgyPSI1NTgiIHkyPSI5NiI+PC9saW5lPjxsaW5lIHgxPSI1MTAiIHkxPSIxOTYiIHgyPSI1NTgiIHkyPSIxMDQiPjwvbGluZT48bGluZSB4MT0iNjE1IiB5MT0iMTE2IiB4Mj0iNjE1IiB5Mj0iMTM4Ij48L2xpbmU+PC9nPjxnIGZpbGw9ImN1cnJlbnRDb2xvciIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIxMiI+PHRleHQgeD0iNjUiIHk9IjU2Ij5ncDwvdGV4dD48dGV4dCB4PSI2NSIgeT0iMTI2Ij5ob3NwPC90ZXh0Pjx0ZXh0IHg9IjY1IiB5PSIxOTYiPmxhYjwvdGV4dD48dGV4dCB4PSIyNDUiIHk9IjQ0IiBmb250LXdlaWdodD0iYm9sZCI+YWRkX2RhdGEoKTwvdGV4dD48dGV4dCB4PSIyNDUiIHk9IjYyIj5vbmXCoGRhdGHCoHNvdXJjZTwvdGV4dD48dGV4dCB4PSIyNDUiIHk9Ijc4Ij5mb3LCoGVhY2jCoHJlZ2lzdHJ5PC90ZXh0Pjx0ZXh0IHg9IjI0NSIgeT0iMTU2IiBmb250LXdlaWdodD0iYm9sZCI+YXJnc2V0czwvdGV4dD48dGV4dCB4PSIyNDUiIHk9IjE3NCI+cmVhZMKgZnJvbcKgdGhlwqBkYXRhOjwvdGV4dD48dGV4dCB4PSIyNDUiIHk9IjE5MCI+MTDCoHBhaXJzwqBvZsKgYW48L3RleHQ+PHRleHQgeD0iMjQ1IiB5PSIyMDYiPmluZGljYXRvcsKgYW5kwqBhwqBsb2NhdGlvbjwvdGV4dD48dGV4dCB4PSI0NDIiIHk9IjQ0Ij5ncF9pbGkswqA0wqBsb2NhdGlvbnM8L3RleHQ+PHRleHQgeD0iNDQyIiB5PSI5NiI+aG9zcF9zYXJpLMKgNMKgbG9jYXRpb25zPC90ZXh0Pjx0ZXh0IHg9IjQ0MiIgeT0iMTQ4Ij5sYWJfaW5mbHVlbnphPC90ZXh0Pjx0ZXh0IHg9IjQ0MiIgeT0iMjAwIj5sYWJfcnN2PC90ZXh0Pjx0ZXh0IHg9IjYxNSIgeT0iODQiPm9uZcKgcmVzdWx0czwvdGV4dD48dGV4dCB4PSI2MTUiIHk9IjEwMCI+dGFibGU8L3RleHQ+PHRleHQgeD0iNjE1IiB5PSIxNjQiPm9uZcKgZmlndXJlPC90ZXh0Pjx0ZXh0IHg9IjYxNSIgeT0iMTgwIj5mb3LCoGFsbMKgYW5hbHlzZXM8L3RleHQ+PHRleHQgeD0iNDQyIiB5PSIyNDAiIGZvbnQtc2l6ZT0iMTEiPnRoZcKgc2FtZcKgYWN0aW9uwqBmdW5jdGlvbsKgaW7CoGVhY2jCoGFuYWx5c2lzPC90ZXh0PjwvZz48L3N2Zz4=)

The plan creates analyses for the indicators and locations it finds in
the data.

## Load each registry once

The example uses plnr, csalert, ggplot2, data.table and cstime. Save
[case-study-registries.R](https://raw.githubusercontent.com/raubreywhite/plnr/main/vignettes/articles/case-study-registries.R)
in your working directory. Run the script to create the synthetic data,
readers and validator.

``` r
source("case-study-registries.R")
```

Each reader checks its table before the plan constructs any argsets.
Register an additional reader with `add_data()` to include another
registry.

``` r
library(csalert)
library(plnr)

p <- Plan$new()
p$add_data("gp", fn = function() check_contract(get_data_gp(), "gp"))
p$add_data("hosp", fn = function() check_contract(get_data_hosp(), "hosp"))
p$add_data("lab", fn = function() check_contract(get_data_lab(), "lab"))
```

## Derive the analyses from the extract

Each combination of indicator, location, age and sex defines a series.
The synthetic registries report totals for age and sex. A stratified
extract produces separate analyses for its strata.

The contract rules out partially missing denominators. Each argset
records two decisions about its series.

| Field | Meaning | Hospital admissions |
|----|----|----|
| `has_denominator` | Whether the series supplies a total for calculating a percentage | False. Use counts. |
| `arrives_late` | Whether any reports arrived after the Monday of their reference week | True. Estimate admissions still to arrive. |

**Table 2.** How the plan handles each series

``` r
d <- p$get_data()
argsets <- rbindlist(lapply(setdiff(names(d), "hash"), function(src) {
  d[[src]][, .(
    source = src,
    has_denominator = !anyNA(denominator),
    arrives_late = any(reporting_date > monday_of(isoyearweek_reference))
  ), keyby = .(indicator_tag, location_code, age, sex)]
}))
argsets[, name := paste(source, indicator_tag, location_code, age, sex, sep = "/")]
p$add_argset_from_df(argsets)
argsets[, .N, keyby = .(source, has_denominator, arrives_late)]
#> Key: <source, has_denominator, arrives_late>
#>    source has_denominator arrives_late     N
#>    <char>          <lgcl>       <lgcl> <int>
#> 1:     gp            TRUE        FALSE     4
#> 2:   hosp           FALSE         TRUE     4
#> 3:    lab            TRUE         TRUE     2
```

The plan derives the argsets from the extract. It skips `hash`, which
contains information about the loaded data. Keep this extract for the
run. A second read could include later reports.

### Check the requests against the reporting schedule

The list of argsets tells us which series occur anywhere in the data.
The reporting schedule tells us which ones we expect. For this report we
need six consecutive weeks ending in ISO week 2024-03.

``` r
places <- c("district_north", "district_south", "district_west", "national")
expected <- c(paste("gp/gp_ili", places, sep = "/"),
              paste("hosp/hosp_sari", places, sep = "/"),
              "lab/lab_influenza/national", "lab/lab_rsv/national")
expected <- paste(expected, "total", "total", sep = "/")
stopifnot(setequal(expected, argsets$name), !anyDuplicated(argsets$name))

end_week <- "2024-03"
window_weeks <- week_of(monday_of(end_week) - 7L * (5:0))
schedule <- CJ(name = expected, week = window_weeks)
```

A new hospital district adds an argset automatically. Confirm the
district with the registry before adding it to the schedule. One week of
admissions can identify the district. It cannot supply a six-week trend.

A report can also go missing between two complete weeks. The reporting
triangle can fill a gap with zero. Check the weekly records before
building it.

``` r
weekly <- rbindlist(lapply(c("gp", "hosp", "lab"), function(src) {
  d[[src]][, .(events = sum(numerator), total = sum(denominator)),
           by = .(name = paste(src, indicator_tag, location_code, age, sex, sep = "/"),
                  week = isoyearweek_reference)]
}))
missing_weeks <- function(reports) {
  return(schedule[!reports, on = .(name, week)])
}
gaps <- missing_weeks(weekly)
if (nrow(gaps)) {
  stop("Missing reports for ", toString(paste(gaps$name, gaps$week)), call. = FALSE)
}
stopifnot(max(weekly$week) == end_week)
```

Remove the hospital report for South in week 2. The series still appears
in week 3. The calendar identifies the missing report.

``` r
district_hosp <- "hosp/hosp_sari/district_south/total/total"
partial <- weekly[!(name == district_hosp & week == "2024-02")]
missing <- missing_weeks(partial)
stopifnot(nrow(missing) == 1L, missing$name == district_hosp,
          missing$week == "2024-02")
missing
#> Key: <name, week>
#>                                         name    week
#>                                       <char>  <char>
#> 1: hosp/hosp_sari/district_south/total/total 2024-02
```

An empty file could mean no admissions or an interrupted delivery. Ask
the registry which occurred. If it confirms zero admissions, the reader
can supply an explicit count of zero. A missing file alone gives no such
evidence. Recalculate the national count from the districts after the
correction.

``` r
confirmed <- rbind(partial, data.table(name = district_hosp, week = "2024-02",
                                      events = 0, total = NA_real_))
district_total <- confirmed[startsWith(name, "hosp/hosp_sari/district_") &
                            week == "2024-02", sum(events)]
confirmed[name == "hosp/hosp_sari/national/total/total" & week == "2024-02",
          events := district_total]
stopifnot(nrow(missing_weeks(confirmed)) == 0L)
```

A laboratory week with no tests has a record but no measurable
positivity. Check denominators across the history after adding each
week’s batches. Admissions have no denominator and use counts.

``` r
undefined <- function(reports) {
  return(reports[!is.na(total) & total == 0, .(name, week)])
}
no_tests <- copy(weekly)
no_tests[name == "lab/lab_rsv/national/total/total" & week == end_week, total := 0]
stopifnot(nrow(undefined(weekly)) == 0L, nrow(undefined(no_tests)) == 1L)
undefined(no_tests)
#>                                name    week
#>                              <char>  <char>
#> 1: lab/lab_rsv/national/total/total 2024-03
```

### Follow the hospital argset

``` r
hospital <- argsets[indicator_tag == "hosp_sari" & location_code == "national"]
hospital[, .(source, indicator_tag, location_code, has_denominator, arrives_late)]
#>    source indicator_tag location_code has_denominator arrives_late
#>    <char>        <char>        <char>          <lgcl>       <lgcl>
#> 1:   hosp     hosp_sari      national           FALSE         TRUE
stopifnot(nrow(hospital) == 1L, !hospital$has_denominator, hospital$arrives_late)
```

The source selects the hospital table. The remaining labels select one
series within it. Every reporting date for that series belongs to the
same analysis. That is why the 24, 42 and 45 admissions reported for
week 1 do not generate three requests.

### A change of direction after late reports

Compare the last week of 2023 with the first week of 2024. Keep those
two weeks fixed. Calculate the percentage change using only reports
received by 7 January, then repeat with reports received by 21 January.

**Figure 2.** How late reports change the estimated trend

``` r
change_at <- function(cutoff) {
  x <- d$hosp[location_code == "national" & reporting_date <= cutoff]
  previous <- x[isoyearweek_reference == "2023-52", sum(numerator)]
  current <- x[isoyearweek_reference == "2024-01", sum(numerator)]
  return(data.table(cutoff, previous, current,
                    change_pct = round(100 * (current / previous - 1), 1)))
}
comparison <- rbind(change_at(as.Date("2024-01-07")),
                    change_at(as.Date("2024-01-21")))
stopifnot(all(comparison$previous == c(34, 37)),
          all(comparison$current == c(24, 45)),
          all(comparison$change_pct == c(-29.4, 21.6)))
comparison
#>        cutoff previous current change_pct
#>        <Date>    <int>   <int>      <num>
#> 1: 2024-01-07       34      24      -29.4
#> 2: 2024-01-21       37      45       21.6
```

The first release suggests a fall of 29.4%. Two weeks later the same
comparison suggests a rise of 21.6%. The registry added 21 admissions to
the recent week and only three to the previous week. The recent week had
less time to accumulate reports.

This calculation uses two observed totals. It explains why the analysis
below estimates the counts still to arrive before fitting a trend over
six weeks. Neither comparison tells us that all admissions have arrived
by 21 January.

## One action function

[csalert](https://niphr.github.io/csalert/articles/pipeline.html)
estimates final counts from reporting delays. Complete series pass
directly to the trend model. For each simulated draw, the model fits a
trend over the last six weeks.

Two decisions determine what enters the trend model. A reporting delay
affects the estimate of how many events occurred. A denominator
determines whether to calculate a share.

| Series | Treatment of reports | Quantity for the trend |
|----|----|----|
| Consultations | Use the complete weekly totals | Influenza-like illness consultations per 100 consultations |
| Admissions | Estimate the events still to arrive | Number of admissions |
| Laboratory tests | Estimate positive and total tests | Positive results per 100 tests |

**Table 3.** Quantities used to estimate growth

In this example the readers assign complete weekly totals to Monday.
This makes the date comparison a useful rule for these particular
extracts. A registry that sends complete totals on Friday would also
trigger the rule. Check the reporting convention before applying it
elsewhere.

For week 1, moving from 24 to 45 is a revision to one observation.
Weekly growth compares different reference weeks. Fitting a trend to the
successive releases of week 1 would measure the arrival of reports.

The function returns the median weekly growth and the 5th and 95th
percentiles. The share of draws with a positive slope gives
`p_increasing`.

``` r
trend_fn <- function(data, argset) {
  x <- data[[argset$source]][indicator_tag == argset$indicator_tag & location_code == argset$location_code &
    age == argset$age & sex == argset$sex]
  tri <- csfmt_reporting_triangle_v3(x, id_cols = c("indicator_tag", "location_code", "age", "sex"))
  denominator <- if (argset$has_denominator) "denominator"
  ens <- if (argset$arrives_late) {
    nowcast_delay_ecdf_v1(tri, max_delay_days = 28, n_sim = 500, denominator_col = denominator)
  } else {
    nowcast_passthrough_to_ensemble_v1(tri, max_delay_days = 28, denominator_col = denominator)
  }
  measure <- "numerator_nowcasted"
  if (argset$has_denominator) {
    ens <- ens_add_rate(ens, numerator = measure, denominator = "denominator_nowcasted", per = 100)
    measure <- csfmt_var(measure, denom = "denominator_nowcasted", per = 100)
  }
  ens <- short_term_trend(ens, measure = measure, trend_isoyearweeks = length(window_weeks),
                          family = "identity",
                          denominator = if (argset$has_denominator) "denominator_nowcasted", per = 100)
  res <- ens_collapse(ens, probs = c(0.05, 0.5, 0.95))
  gr <- csfmt_var(measure, role = "trend", suffix = "_gr")
  res[which.max(monday_of(isoyearweek)), .(
    source = argset$source, indicator_tag, location_code, age, sex, isoyearweek,
    growth_pct = get(csfmt_var(gr, q = 0.5)),
    growth_pct_p05 = get(csfmt_var(gr, q = 0.05)),
    growth_pct_p95 = get(csfmt_var(gr, q = 0.95)),
    p_increasing = get(csfmt_var(measure, role = "trend", suffix = "_increasing_pr"))
  )]
}

p$apply_action_fn_to_all_argsets(fn = trend_fn)
set.seed(2)
res <- rbindlist(p$run_all_with_data(d))
res
#>     source indicator_tag  location_code    age    sex isoyearweek growth_pct
#>     <char>        <char>         <char> <char> <char>      <char>      <num>
#>  1:     gp        gp_ili district_north  total  total     2024-03   7.115856
#>  2:     gp        gp_ili district_south  total  total     2024-03   5.559025
#>  3:     gp        gp_ili  district_west  total  total     2024-03   4.109583
#>  4:     gp        gp_ili       national  total  total     2024-03   5.620841
#>  5:   hosp     hosp_sari district_north  total  total     2024-03  12.192209
#>  6:   hosp     hosp_sari district_south  total  total     2024-03   9.786429
#>  7:   hosp     hosp_sari  district_west  total  total     2024-03   2.259962
#>  8:   hosp     hosp_sari       national  total  total     2024-03   9.394064
#>  9:    lab lab_influenza       national  total  total     2024-03   9.275147
#> 10:    lab       lab_rsv       national  total  total     2024-03  -7.180523
#>     growth_pct_p05 growth_pct_p95 p_increasing
#>              <num>          <num>        <num>
#>  1:      3.0661256      11.268934        0.992
#>  2:      1.1145332      10.251953        0.973
#>  3:     -0.3784135       8.571016        0.934
#>  4:      3.2024720       8.266010        0.997
#>  5:     -3.4173068      27.252624        0.928
#>  6:     -1.2880501      20.922620        0.938
#>  7:    -36.9866325      33.770764        0.556
#>  8:     -1.3142596      16.326881        0.938
#>  9:      1.7179264      15.184068        0.968
#> 10:    -21.5983251       1.786009        0.080
```

`run_all_with_data(d)` runs the 10 analyses on the same extract that
supplied the argsets. A call to `run_all()` here would read the
registries again.

### Match each estimate to the request that produced it

A table with ten estimates could still contain two entries for one
series and none for another. Compare the full identifiers. The source
and the strata matter even when the example uses just one age group.

``` r
returned <- res[, paste(source, indicator_tag, location_code, age, sex, sep = "/")]
stopifnot(identical(returned, argsets$name))
res[returned == hospital$name, .(isoyearweek, growth_pct, growth_pct_p05, growth_pct_p95)]
#>    isoyearweek growth_pct growth_pct_p05 growth_pct_p95
#>         <char>      <num>          <num>          <num>
#> 1:     2024-03   9.394064       -1.31426       16.32688
```

The match lets you trace a surprising estimate back to its series in
`d`. Check the selected weeks and reporting dates in that extract before
querying the current registry. A later extract may contain additional
reports.

## One table and one figure for every registry

Check the week for each estimate before comparing trends. Registries may
report different weeks.

These national estimates combine all ages and both sexes. Each draw
gives a fitted weekly slope over six weeks. The model adds sampling
error to the slope using its estimated standard error. For delayed
reports, the draws also reflect uncertainty about events still to
arrive.

The identity model divides each simulated slope by that draw’s final
weekly value and multiplies by 100. The table gives the median and the
5th and 95th percentiles of the finite estimates.

| Measure | Week | Median growth | 90% interval |
|:---|:---|:---|:---|
| Share of consultations for influenza-like illness | 2024-03 | 5.6% | 3.2% to 8.3% |
| Severe respiratory admissions (count) | 2024-03 | 9.4% | -1.3% to 16.3% |
| Influenza test positivity | 2024-03 | 9.3% | 1.7% to 15.2% |
| RSV test positivity | 2024-03 | -7.2% | -21.6% to 1.8% |

**Table 4.** National growth estimates for week 3 of 2024

In ISO week 2024-03, the intervals for consultation share and influenza
positivity lie above zero. The median suggests an increase in admissions
and a decrease in RSV positivity. Both intervals include zero, so the
direction is uncertain.

Doubling both positive tests and total tests would leave positivity
unchanged. For admissions the report uses counts. Late reports can
change the most recent estimates.

``` r
library(ggplot2)
pd <- copy(res)
pd[, label := paste(indicator_tag, ifelse(source == "hosp", "count", "share"), location_code, sep = " / ")]
pd[age != "total" | sex != "total", label := paste(label, age, sex, sep = " / ")]
pd[, analysis := paste(label, isoyearweek, sep = "  ")]
q <- ggplot(pd, aes(y = analysis, x = growth_pct, xmin = growth_pct_p05, xmax = growth_pct_p95, colour = p_increasing))
q <- q + geom_vline(xintercept = 0, linetype = "dashed")
q <- q + geom_pointrange(data = pd[is.finite(growth_pct)])
q <- q + geom_text(data = pd[!is.finite(growth_pct)], aes(y = analysis),
                   x = 0, label = "Undefined", inherit.aes = FALSE)
q <- q + scale_colour_gradient2("P(increasing)", low = "#2166ac", mid = "grey60", high = "#b2182b", midpoint = 0.5, limits = c(0, 1))
q <- q + labs(x = "Weekly growth over six weeks (%), with 90% interval", y = NULL)
q <- q + theme_minimal(base_size = 11)
q <- q + theme(axis.line = element_line(colour = "black", linewidth = 0.6), axis.ticks = element_line(colour = "black", linewidth = 0.6), axis.text = element_text(colour = "black"))
q
```

![Weekly growth with 90% intervals for ten synthetic series. National
consultation share and influenza positivity have intervals above zero.
National admissions and RSV intervals cross
zero.](case-study-pipeline_files/figure-html/unnamed-chunk-16-1.png)

Figure 3. Weekly growth and 90% intervals for all ten series

### Read the estimate in the units of the series

Consider a hospital that reports complete Monday totals. Admissions rise
by two per week from 12 to 22. The last increase, from 20 to 22, is 10%
of the previous week’s count. The fitted slope of two is 9.09% of the
final count.

``` r
example <- data.table(
  indicator_tag = "hosp_sari", location_code = "national",
  age = "total", sex = "total", isoyearweek_reference = window_weeks,
  reporting_date = monday_of(window_weeks),
  numerator = seq(12L, 22L, 2L), denominator = NA_integer_
)
complete <- copy(hospital)
complete[, arrives_late := FALSE]
fit <- trend_fn(list(hosp = check_contract(example, "hosp")), complete)
stopifnot(isTRUE(all.equal(fit$growth_pct, 100 * 2 / 22)))
c(last_change = 100 * (22 / 20 - 1), fitted_growth = fit$growth_pct)
#>   last_change fitted_growth 
#>     10.000000      9.090909
```

If the final value is zero, the slope still has a direction but relative
growth is undefined. A zero numerator can occur even when the
denominator is positive.

``` r
example[isoyearweek_reference == end_week, numerator := 0L]
zero <- trend_fn(list(hosp = check_contract(example, "hosp")), complete)
stopifnot(is.na(zero$growth_pct), is.na(zero$growth_pct_p05),
          is.na(zero$growth_pct_p95), is.finite(zero$p_increasing))
zero[, .(growth_pct, p_increasing)]
#>    growth_pct p_increasing
#>         <num>        <num>
#> 1:         NA        0.282
```

The hospital estimate uses the latest available release for each
reference week. To explain the result to someone who saw the earlier
report, show the revisions to week 1 separately from the estimated
trend. The [reporting
triangle](https://www.rwhite.no/plnr/articles/case-study-contract.html#late-reports)
gives the evidence for those revisions.
