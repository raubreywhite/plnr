# Adding analyses to a plan

**What you’ll learn** Choose which calculations and combinations of
arguments belong in a report. Check the result against the request.

**Functions** [`expand_list()`](https://www.rwhite.no/plnr/reference/expand_list.md),
`Plan$add_argset_from_list()`, `Plan$add_argset_from_df()`,
`Plan$x_length()`, `Plan$x_seq_along()`, `Plan$add_analysis()`,
[`get_anything()`](https://www.rwhite.no/plnr/reference/get_anything.md)

**Related variants** `Plan$add_analysis_from_list()`,
`Plan$add_analysis_from_df()`

## A different calculation for the same table

The [clinic](https://www.rwhite.no/plnr/articles/tutorials.md) wants a
total for everyone. The age column contains `0-17` and `18+`. What would
happen if you asked for `everyone`?

No record has that label. For the overall total, add all the counts
without selecting an age group. Run the setup below to create the clinic
plan `p` and its function `count_visits`.

Set up the clinic plan in a fresh R session

``` r
# ---- question | Your first plan in R

# ---- visits | Start with the visits
# install.packages("plnr")
library(plnr)
visits <- data.frame(
  age = c("0-17", "18+", "0-17", "18+"),
  visits_n = c(8, 15, 12, 18)
)
visits
```

    ##    age visits_n
    ## 1 0-17        8
    ## 2  18+       15
    ## 3 0-17       12
    ## 4  18+       18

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

# ---- inspect | Try the function by hand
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

Use `add_analysis()` when a report needs different calculations. Give
each analysis a distinct name. Reusing a name replaces that analysis.

``` r
report <- Plan$new()
report$add_data("visits", direct = p$get_data()$visits)
report$add_analysis("child_visits", fn = count_visits, age = "0-17")
report$add_analysis("all_visits", fn = function(data, argset) {
  return(sum(data$visits$visits_n))
})
```

## Function names

Use `fn` to pass a function object. Use `fn_name` to look up a function
when the plan runs. Define local functions before you register their
names. See
[`?get_anything`](https://www.rwhite.no/plnr/reference/get_anything.md)
for the lookup order and
[`?Plan`](https://www.rwhite.no/plnr/reference/Plan.md) for extra
arguments.

``` r
report$add_analysis("adult_visits", fn_name = "count_visits", age = "18+")
totals <- report$run_all()
names(totals) <- report$get_argsets_as_dt()$name_analysis
unlist(totals)
```

    ## child_visits   all_visits adult_visits 
    ##           20           53           33

Which function did the name select? Check it against the one you
defined.

``` r
chosen <- get_anything("count_visits", mode = "function")
stopifnot(identical(chosen, count_visits), all(unlist(totals) == c(20, 53, 33)))
```

For a package function, specify the package in the name, as in
`"stats::median"`.

| Group    | Calculation | Visits |
|----------|-------------|-------:|
| Children | 8 + 12      |     20 |
| Everyone | 20 + 33     |     53 |
| Adults   | 15 + 18     |     33 |

Adding all three results would count each visit twice.

## Every combination

Norway and Oslo each need daily and weekly peaks. Your list has both
daily peaks and Norway’s weekly peak. What is missing?

| Location | Daily peak | Weekly peak |
|----------|------------|-------------|
| Norway   | Listed     | Listed      |
| Oslo     | Listed     | Missing     |

Oslo’s weekly peak completes the grid. When did reported COVID-19 cases
peak in Norway and Oslo? The answer depends on whether you count cases
by day or by ISO week. The PCR data in plnr cover both locations.
Compare daily counts for calendar year 2021 with weekly counts for ISO
year 2021.

Use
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

Oslo recorded 1,265 cases on 6 December and Norway recorded 6,646 on 13
December. Both weekly peaks fell in the week ending 12 December.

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

Two locations and two periods give four analyses. Check the count with
`x_length()`. Use `x_seq_along()` to inspect the names at those
positions.

``` r
stopifnot(p$x_length() == 4L)
names(p$analyses)[p$x_seq_along()]
```

    ## [1] "Norway/day"     "Norway/isoweek" "Oslo/day"       "Oslo/isoweek"

## Selected combinations

Suppose the report specifies a national weekly peak and a daily peak for
Oslo. Now only two cells belong in the report.

| Location | Daily peak | Weekly peak |
|----------|------------|-------------|
| Norway   | Omit       | Include     |
| Oslo     | Include    | Omit        |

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

## When you already know the function

Use `add_analysis()` for a single request. When several requests use the
same calculation, you can register them together.

For the two selected peaks, use `add_analysis_from_df()` if the requests
arrive as a table. If they arrive as a list, use
`add_analysis_from_list()`. Here we create that list from the same table
so we can compare the results.

``` r
requests <- lapply(seq_len(nrow(spec)), function(i) as.list(spec[i, ]))
from_list <- Plan$new()
from_list$add_data("cases", fn = cases)
from_list$add_analysis_from_list(fn = peak, l = requests)

two_peaks <- Plan$new()
two_peaks$add_data("cases", fn = cases)
two_peaks$add_analysis_from_df(fn = peak, df = spec)
```

The two routes should give the same dates and counts in the same order.
Check both before adding the figure.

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
2021.](adding_analyses_files/figure-html/unnamed-chunk-12-1.png)

The curve shows the weeks leading up to Oslo’s peak. Next, [decide which
analyses can share data](https://www.rwhite.no/plnr/articles/inputs.md).
