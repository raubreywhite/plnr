# Building plans from combinations of arguments

When did reported Covid-19 cases peak in Norway and Oslo? The answer
depends on whether you count cases by day or by ISO week. We use the PCR
data in plnr and restrict the comparison to 2021. Daily counts use the
calendar year. Weekly counts use the ISO year.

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

![](adding_analyses_files/figure-html/unnamed-chunk-4-1.png)

See [parallel runs](https://www.rwhite.no/plnr/articles/parallel.md) for
worker setup. For a specification that depends on the available data,
see the [surveillance
pipeline](https://www.rwhite.no/plnr/articles/case-study-pipeline.md).
