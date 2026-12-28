# Building plans from combinations of arguments

**What you’ll learn** Choose the combinations of location and period for
a report. Check that the plan includes every requested analysis.

**Functions** [`expand_list()`](https://www.rwhite.no/plnr/reference/expand_list.md),
`Plan$add_argset_from_list()`, `Plan$add_argset_from_df()`,
`Plan$x_length()`, `Plan$x_seq_along()`, `Plan$add_analysis()`

**Related variants** `Plan$add_analysis_from_list()`,
`Plan$add_analysis_from_df()`

When did reported Covid-19 cases peak in Norway and Oslo? The answer
depends on whether you count cases by day or by ISO week. The PCR data
in plnr cover both locations. Compare daily counts for calendar year
2021 with weekly counts for ISO year 2021.

## Every combination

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

The date of a weekly peak is the Sunday that ends the week. If counts
tie, the function returns the earliest date.

``` r
results <- p$run_all()
cbind(p$get_argsets_as_dt(), rbindlist(results))
```

    ##     name_analysis index_analysis  place  period       date cases_n
    ##            <char>          <int> <list>  <list>     <Date>   <int>
    ## 1:     Norway/day              1 Norway     day 2021-12-13    6646
    ## 2: Norway/isoweek              2 Norway isoweek 2021-12-12   34160
    ## 3:       Oslo/day              3   Oslo     day 2021-12-06    1265
    ## 4:   Oslo/isoweek              4   Oslo isoweek 2021-12-12    7662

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
Oslo. Pass that specification to `add_argset_from_df()`. The `name`
column identifies each analysis. The other columns supply its arguments.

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
  q <- q + labs(x = "Week ending", y = "Confirmed cases", title = argset$place)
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

![](adding_analyses_files/figure-html/unnamed-chunk-7-1.png)

See [parallel runs](https://www.rwhite.no/plnr/articles/parallel.md) for
worker setup. For a specification that depends on the available data,
see the [surveillance
pipeline](https://www.rwhite.no/plnr/articles/case-study-pipeline.md).
