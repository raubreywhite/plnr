# Adding analyses to a plan

**What you’ll learn** Add an overall total to the clinic report and
specify which places and periods to include in a second report.

**Functions** [`expand_list()`](https://www.rwhite.no/plnr/reference/expand_list.md),
`Plan$add_argset_from_list()`, `Plan$add_argset_from_df()`,
`Plan$x_length()`, `Plan$x_seq_along()`, `Plan$add_analysis()`,
[`get_anything()`](https://www.rwhite.no/plnr/reference/get_anything.md)

**Related variants** `Plan$add_analysis_from_list()`,
`Plan$add_analysis_from_df()`

## A different calculation for the same table

The [clinic report](https://www.rwhite.no/plnr/articles/tutorials.md)
gives 20 visits by children and 33 by adults. The report also needs an
overall total. The age column contains `0-17` and `18+`. An argset with
`age = "everyone"` would match no records and give a total of zero.

For the overall total of 53, sum the counts without an age filter. The
setup creates the clinic plan `p` and its function `count_visits`.

Set up the clinic plan in a fresh R session

``` r
# ---- question | Your first plan in R

# ---- visits | Start with the visits
# install.packages("plnr")
library(plnr)
visits <- data.frame(
  day = rep(c("Monday", "Tuesday"), each = 2),
  age = c("0-17", "18+", "0-17", "18+"),
  visits_n = c(8, 15, 12, 18)
)
visits
```

    ##       day  age visits_n
    ## 1  Monday 0-17        8
    ## 2  Monday  18+       15
    ## 3 Tuesday 0-17       12
    ## 4 Tuesday  18+       18

``` r
# ---- plan | Give the data a name
p <- Plan$new()
p$add_data("visits", direct = visits)

# ---- children | Define the first group
p$add_argset("children", age = "0-17")
p$get_argset("children")
```

    ## $age
    ## [1] "0-17"

``` r
# ---- adults | Check both groups
p$add_argset("adults", age = "18+")
p$get_argsets_as_dt()
```

    ##    name_analysis index_analysis    age
    ##           <char>          <int> <list>
    ## 1:      children              1   0-17
    ## 2:        adults              2    18+

``` r
# ---- action | Write the calculation once
count_visits <- function(data, argset) {
  d <- data$visits
  keep <- d$age == argset$age
  return(sum(d$visits_n[keep]))
}

# ---- inspect | Check the 20 visits by children
data <- p$get_data()
argset <- p$get_argset("children")
count_visits(data, argset)
```

    ## [1] 20

``` r
# ---- assign | Connect the function
p$apply_action_fn_to_all_argsets(
  fn = count_visits
)

# ---- one | Run one analysis
p$run_one("children")
```

    ## [1] 20

``` r
# ---- all | Run the whole plan
results <- p$run_all()
results
```

    ## [[1]]
    ## [1] 20
    ## 
    ## [[2]]
    ## [1] 33

``` r
# ---- table | Put names beside results
totals <- p$get_argsets_as_dt()
totals$visits_n <- unlist(results)
totals
```

    ##    name_analysis index_analysis    age visits_n
    ##           <char>          <int> <list>    <num>
    ## 1:      children              1   0-17       20
    ## 2:        adults              2    18+       33

Test the proposed label on the original table. Compare the result with
the sum of the two groups.

``` r
clinic_data <- p$get_data()
filtered <- count_visits(clinic_data, list(age = "everyone"))
overall <- sum(clinic_data$visits$visits_n)
stopifnot(filtered == 0, overall == 20 + 33)
c(filtered = filtered, overall = overall)
```

    ## filtered  overall 
    ##        0       53

Zero is the sum of the empty selection. For the overall total the rule
changes from “add the matching counts” to “add every count”. Give that
rule its own action function. It still accepts both inputs, although it
has no need for an age argument.

`add_analysis()` pairs a function and its arguments in one call. Give
each analysis a distinct name. Reusing a name replaces that analysis.
The plan below first registers the children’s total and the overall
total.

``` r
report <- Plan$new()
report$add_data("visits", direct = p$get_data()$visits)
report$add_analysis("child_visits", fn = count_visits, age = "0-17")
report$add_analysis("all_visits", fn = function(data, argset) {
  return(sum(data$visits$visits_n))
})
```

## Function names

Pass a function directly with `fn`. With `fn_name`, the plan looks up
the function by name when it runs. Define local functions before
registering their names. See [the lookup
order](https://www.rwhite.no/plnr/reference/get_anything.md) and [extra
arguments](https://www.rwhite.no/plnr/reference/Plan.md).

``` r
report$add_analysis("adult_visits", fn_name = "count_visits", age = "18+")
totals <- report$run_all()
names(totals) <- report$get_argsets_as_dt()$name_analysis
unlist(totals)
```

    ## child_visits   all_visits adult_visits 
    ##           20           53           33

Check that the name resolves to the original function.

``` r
chosen <- get_anything("count_visits", mode = "function")
stopifnot(identical(chosen, count_visits), all(unlist(totals) == c(20, 53, 33)))
```

For a function in a package, use the form `package::function`. The
action function must accept `data` and `argset`.

| Group    | Calculation | Visits |
|----------|-------------|-------:|
| Children | 8 + 12      |     20 |
| Everyone | 20 + 33     |     53 |
| Adults   | 15 + 18     |     33 |

**Table 1.** Visit totals by group

The three outputs are useful together, but summing them would give 106.
The overall result already includes every visit in the other two
results. If a report displays the overall total first, order the results
by name after the run.

``` r
display <- unlist(totals[c("all_visits", "child_visits", "adult_visits")])
stopifnot(sum(display) == 106, display[[1]] == sum(display[-1]))
display
```

    ##   all_visits child_visits adult_visits 
    ##           53           20           33

### Choose how to specify the work

| What varies? | How to specify it | Example |
|----|----|----|
| Calculation | Pair each function with its arguments | Filter by age or count everyone |
| Every combination of arguments | Expand the choices and assign one function | Daily and weekly peaks for each location |
| Selected combinations | List the requested pairs | Weekly peak for Norway and daily peak for Oslo |

**Table 2.** How to specify the analyses

The clinic needed different rules. The next example uses one rule and
varies two arguments. The main risk shifts from applying the wrong
calculation to omitting a requested combination.

## Every combination

The next report compares the dates when reported COVID-19 cases peaked
in Norway and Oslo. A peak day and a peak week can fall in different
weeks.

| Location | Daily peak | Weekly peak |
|----------|------------|-------------|
| Norway   | Listed     | Listed      |
| Oslo     | Listed     | Missing     |

**Table 3.** The initial list of peak requests

This draft omits the weekly peak for Oslo. To include all four
combinations, pair each location with both periods. The PCR data in plnr
cover calendar year 2021 for daily counts and ISO year 2021 for weekly
counts.

Does the week with the busiest day also have the most cases? Compare the
two weeks beginning 6 and 13 December. Each bar starts as one day. The
seven days then stack into a weekly total. Compare heights within each
location. Each location has its own scale.

**Figure 1.** Daily and weekly peaks in Norway and Oslo

The full report needs both periods for each location. Use
[`expand_list()`](https://www.rwhite.no/plnr/reference/expand_list.md)
when every combination makes sense. Give each argset a name so you can
rerun a specific comparison.

``` r
library(plnr)
library(data.table)

cases <- function() {
  d <- plnr::nor_covid19_cases_by_time_location
  return(d[isoyear == 2021 & granularity_time == "isoweek" |
    calyear == 2021 & granularity_time == "day"])
}

locations <- c(Norway = "nation_nor", Oslo = "county_nor03")
grid <- expand_list(place = names(locations), period = c("day", "isoweek"))
for (i in seq_along(grid)) {
  a <- grid[[i]]
  grid[[i]]$name <- paste(a$place, a$period, sep = "/")
}

peak <- function(data, argset) {
  d <- data$cases[location_code == locations[[argset$place]] &
    granularity_time == argset$period]
  return(d[order(date)][which.max(covid19_cases_testdate_n),
    .(date, cases_n = covid19_cases_testdate_n)])
}

p <- Plan$new()
p$add_data("cases", fn = cases)
p$add_argset_from_list(grid)
p$apply_action_fn_to_all_argsets(fn = peak)
p$run_one("Oslo/day")
```

    ##          date cases_n
    ##        <Date>   <int>
    ## 1: 2021-12-06    1265

The largest daily count in Oslo was 1,265 cases on 6 December. Norway
recorded its daily peak of 6,646 cases on 13 December, just after the
peak week for both locations.

The date of a weekly peak is the Sunday that ends the week. If counts
tie, the function returns the earliest date.

``` r
results <- p$run_all()
peaks <- cbind(p$get_argsets_as_dt(), rbindlist(results))
peaks
```

    ##     name_analysis index_analysis  place  period       date cases_n
    ##            <char>          <int> <list>  <list>     <Date>   <int>
    ## 1:     Norway/day              1 Norway     day 2021-12-13    6646
    ## 2: Norway/isoweek              2 Norway isoweek 2021-12-12   34160
    ## 3:       Oslo/day              3   Oslo     day 2021-12-06    1265
    ## 4:   Oslo/isoweek              4   Oslo isoweek 2021-12-12    7662

``` r
expected <- c("Norway/day", "Norway/isoweek", "Oslo/day", "Oslo/isoweek")
stopifnot(nrow(peaks) == 4L, setequal(peaks$name_analysis, expected),
          as.character(peaks[name_analysis == "Oslo/day", date]) == "2021-12-06",
          as.character(peaks[name_analysis == "Norway/day", date]) == "2021-12-13",
          peaks[name_analysis == "Oslo/day", cases_n] == 1265,
          peaks[name_analysis == "Norway/day", cases_n] == 6646,
          sum(unlist(peaks$period) == "isoweek") == 2L,
          all(as.character(peaks$date[unlist(peaks$period) == "isoweek"]) == "2021-12-12"))
```

### Check both weekly peaks against the daily data

Norway’s highest day fell on Monday 13 December. The largest weekly
total belongs to the week that ended the day before. Compare the two
complete weeks using the daily records alone.

``` r
national <- cases()[location_code == "nation_nor" & granularity_time == "day"]
fortnight <- national[date >= as.Date("2021-12-06") & date <= as.Date("2021-12-19")]
comparison <- fortnight[, .(
  days = uniqueN(date),
  largest_day = max(covid19_cases_testdate_n),
  week_total = sum(covid19_cases_testdate_n)
), keyby = .(week_ending = as.Date("2021-12-12") +
    7L * as.integer(date >= as.Date("2021-12-13")))]
comparison
```

    ## Key: <week_ending>
    ##    week_ending  days largest_day week_total
    ##         <Date> <int>       <int>      <int>
    ## 1:  2021-12-12     7        6473      34160
    ## 2:  2021-12-19     7        6646      31125

``` r
stopifnot(all(comparison$days == 7),
          all(comparison$week_total == c(34160, 31125)),
          comparison[which.max(week_total), week_ending] ==
            peaks[name_analysis == "Norway/isoweek", date])
```

Check both peak weeks independently. Use the daily data for the whole
ISO year, including the first two days of January 2022. They belong to
the last week of 2021.

``` r
daily <- plnr::nor_covid19_cases_by_time_location[
  granularity_time == "day" & isoyear == 2021 & location_code %in% locations,
  .(days = uniqueN(date), ending = max(date), total = sum(covid19_cases_testdate_n)),
  keyby = .(location_code, isoyearweek)]
stopifnot(all(daily$days == 7L), all(daily[, .N, by = location_code]$N == 52L))
maxima <- daily[, .SD[which.max(total)], by = location_code]
weekly <- peaks[unlist(period) == "isoweek"]
index <- match(locations[unlist(weekly$place)], maxima$location_code)
stopifnot(!anyNA(index), all(weekly$date == maxima$ending[index]),
          all(weekly$cases_n == maxima$total[index]))
data.frame(place = unlist(weekly$place), weekly = weekly$cases_n,
           from_days = maxima$total[index])
```

    ##    place weekly from_days
    ## 1 Norway  34160     34160
    ## 2   Oslo   7662      7662

The second week had the larger daily maximum but 3,035 fewer cases
overall. Taking the week containing the largest day would answer a
different question. The same distinction matters when a report combines
daily and weekly figures.

Use `x_length()` to check the number of analyses and `x_seq_along()` to
inspect their names in plan order.

``` r
stopifnot(p$x_length() == 4L)
names(p$analyses)[p$x_seq_along()]
```

    ## [1] "Norway/day"     "Norway/isoweek" "Oslo/day"       "Oslo/isoweek"

## Selected combinations

A shorter report needs just the national weekly peak and the daily peak
for Oslo. Expanding both locations across both periods would add two
unwanted analyses.

| Location | Daily peak | Weekly peak |
|----------|------------|-------------|
| Norway   | Omit       | Include     |
| Oslo     | Include    | Omit        |

**Table 4.** The two requested peaks

Pass that specification to `add_argset_from_df()`. The `name` column
identifies each analysis. The other columns supply its arguments.

``` r
spec <- data.frame(
  name = c("national_peak", "oslo_peak"),
  place = c("Norway", "Oslo"),
  period = c("isoweek", "day")
)
selected <- Plan$new()
selected$add_data("cases", fn = cases)
selected$add_argset_from_df(spec)
selected$apply_action_fn_to_all_argsets(fn = peak)
cbind(spec, rbindlist(selected$run_all()))
```

    ##            name  place  period       date cases_n
    ## 1 national_peak Norway isoweek 2021-12-12   34160
    ## 2     oslo_peak   Oslo     day 2021-12-06    1265

Check the registered requests against the report brief. Replacing
Norway’s weekly peak with its daily peak would still give two results.
Then match each result to the full plan by place and period.

``` r
registered <- selected$get_argsets_as_dt()
requested <- paste(unlist(registered$place), unlist(registered$period), sep = "/")
stopifnot(identical(registered$name_analysis, c("national_peak", "oslo_peak")),
          identical(requested, c("Norway/isoweek", "Oslo/day")))
index <- match(requested, peaks$name_analysis)
expected_peaks <- peaks[index, .(date, cases_n)]
stopifnot(!anyNA(index), identical(rbindlist(selected$run_all()), expected_peaks))
```

A request for both Oslo peaks and only the national weekly peak needs
three entries. Expanding the two locations and two periods would also
request the national daily peak. Keep `spec` for the next example and
extend a copy.

``` r
extended <- rbind(spec, data.frame(name = "oslo_week", place = "Oslo", period = "isoweek"))
extra <- Plan$new()
extra$add_data("cases", fn = cases)
extra$add_analysis_from_df(fn = peak, df = extended)
oslo <- extra$run_one("oslo_week")
stopifnot(extra$x_length() == 3L, as.character(oslo$date) == "2021-12-12")
oslo
```

    ##          date cases_n
    ##        <Date>   <int>
    ## 1: 2021-12-12    7662

## When you already know the function

Run [Every combination](#every-combination) to define `cases` and
`peak`. Run [Selected combinations](#selected-combinations) to create
`spec` and `selected`.

For just the national weekly peak, register the function and its
arguments together.

``` r
single <- Plan$new()
single$add_data("cases", fn = cases)
single$add_analysis("national_peak", fn = peak, place = "Norway", period = "isoweek")
stopifnot(identical(single$run_one("national_peak"), selected$run_one("national_peak")))
```

Use `add_analysis_from_df()` for a table of requests and
`add_analysis_from_list()` for a list. Converting the table to a list
lets us compare the methods on identical requests.

``` r
requests <- lapply(seq_len(nrow(spec)), function(i) as.list(spec[i, ]))
from_list <- Plan$new()
from_list$add_data("cases", fn = cases)
from_list$add_analysis_from_list(fn = peak, l = requests)

two_peaks <- Plan$new()
two_peaks$add_data("cases", fn = cases)
two_peaks$add_analysis_from_df(fn = peak, df = spec)
```

Check that both methods return the same dates and counts in the same
order as the plan built from argsets.

``` r
stopifnot(identical(from_list$run_all(), two_peaks$run_all()))
stopifnot(identical(two_peaks$run_all(), selected$run_all()))
```

## A table and a figure

The report also needs a weekly curve for Oslo. Add that analysis after
you assign `peak` to the existing argsets. The new analysis has its own
function.

``` r
library(ggplot2)

weekly_curve <- function(data, argset) {
  d <- data$cases[location_code == locations[[argset$place]] &
    granularity_time == "isoweek"]
  q <- ggplot(d, aes(date, covid19_cases_testdate_n))
  q <- q + geom_line(colour = "steelblue4")
  q <- q + expand_limits(y = 0)
  q <- q + labs(x = "Week ending", y = "Confirmed cases", title = paste(argset$place, "weekly cases, ISO year 2021"))
  return(q + theme_classic())
}
selected$add_analysis("oslo_curve", fn = weekly_curve, place = "Oslo")
report <- selected$run_all()
names(report) <- selected$get_argsets_as_dt()$name_analysis
cbind(spec, rbindlist(report[spec$name]))
```

    ##            name  place  period       date cases_n
    ## 1 national_peak Norway isoweek 2021-12-12   34160
    ## 2     oslo_peak   Oslo     day 2021-12-06    1265

``` r
report$oslo_curve
```

![Oslo weekly confirmed cases peak in the week ending 12 December
2021.](adding_analyses_files/figure-html/unnamed-chunk-20-1.png)

Figure 2. Weekly confirmed cases in Oslo in 2021

The list now contains two tables and a plot. Combining the whole list as
if every entry were a table would fail. The names in `spec` select just
the two tabular results. The separate name `oslo_curve` retrieves the
figure. This is why the plan preserves a list even when a simpler report
returns only numbers.

[Which analyses can share
data?](https://www.rwhite.no/plnr/articles/inputs.md)
