# Case study, part 2: one pipeline over every registry

**What you’ll learn** Build one analysis per available series and
estimate growth using the same extract that defined the series.

**Functions** `Plan$add_data()`, `Plan$get_data()`,
`Plan$add_argset_from_df()`, `Plan$run_all_with_data()`

Which indicators are increasing in the synthetic report? One plan
estimates growth in consultations, admissions and positive tests. The
plan uses the latest available week for each series.

The analysis uses plnr, csalert and ggplot2. Review the [contract
checks](https://www.rwhite.no/plnr/articles/case-study-contract.md)
before fitting the
trends.(<https://raw.githubusercontent.com/raubreywhite/plnr/main/vignettes/articles/case-study-registries.R>)
in your working directory. The script uses data.table and cstime. Run
this command first to create the example tables, readers and validator.

``` r
source("case-study-registries.R")
```

The laboratory reports national totals only. Asking for every indicator
in every district would create empty groups. Count the series in the
extract instead. How many analyses should the plan run?

1.  GP, hospital and laboratory extracts
2.  Check the three tables
3.  List 4 GP, 4 hospital and 2 laboratory series
4.  Run the same function for each series
5.  Combine 10 results in one figure

![](data:image/svg+xml;base64,PHN2ZyB2aWV3Ym94PSIwIDAgNjgwIDI1MCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsbGVkYnk9ImZhbi10aXRsZSIgc3R5bGU9IndpZHRoOiAxMDAlOyBtYXgtd2lkdGg6IDY4MHB4OyBoZWlnaHQ6IGF1dG87IGRpc3BsYXk6IGJsb2NrOyBtYXJnaW46IDAgYXV0bzsgZm9udC1mYW1pbHk6IGluaGVyaXQ7Ij48dGl0bGUgaWQ9ImZhbi10aXRsZSI+Ck9uZSBwbG5yIHBsYW4gaGFzIG9uZSBkYXRhIHNvdXJjZSBmb3IgZWFjaCBvZiB0aHJlZSByZWdpc3RyaWVzLiBJdCBtYWtlcwp0ZW4gYW5hbHlzZXMsIG9uZSBmb3IgZWFjaCBwYWlyIG9mIGFuIGluZGljYXRvciBhbmQgYSBsb2NhdGlvbi4gRWFjaAphbmFseXNpcyBydW5zIHRoZSBzYW1lIGFjdGlvbiBmdW5jdGlvbiwgYW5kIHRoZSByZXN1bHRzIGZvcm0gb25lIHRhYmxlCmFuZCBvbmUgZmlndXJlLgo8L3RpdGxlPgo8ZGVmcz48bWFya2VyIGlkPSJwYSIgdmlld2JveD0iMCAwIDEwIDEwIiByZWZ4PSI5IiByZWZ5PSI1IiBtYXJrZXJ3aWR0aD0iNiIgbWFya2VyaGVpZ2h0PSI2IiBvcmllbnQ9ImF1dG8tc3RhcnQtcmV2ZXJzZSI+PHBhdGggZD0iTTAsMCBMMTAsNSBMMCwxMCB6IiBmaWxsPSJjdXJyZW50Q29sb3IiIC8+PC9tYXJrZXI+PC9kZWZzPjxnIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjEiPjxnIGZpbGw9IiMyMTY2YWMiIGZpbGwtb3BhY2l0eT0iMC4yIj48cmVjdCB4PSIxMCIgeT0iMzAiIHdpZHRoPSIxMTAiIGhlaWdodD0iNDQiIHJ4PSI1IiAvPjxyZWN0IHg9IjEwIiB5PSIxMDAiIHdpZHRoPSIxMTAiIGhlaWdodD0iNDQiIHJ4PSI1IiAvPjxyZWN0IHg9IjEwIiB5PSIxNzAiIHdpZHRoPSIxMTAiIGhlaWdodD0iNDQiIHJ4PSI1IiAvPjwvZz48ZyBmaWxsPSIjNGQ5MjIxIiBmaWxsLW9wYWNpdHk9IjAuMiI+PHJlY3QgeD0iMTY1IiB5PSIyMCIgd2lkdGg9IjE2MCIgaGVpZ2h0PSI3MiIgcng9IjUiIC8+PHJlY3QgeD0iMTY1IiB5PSIxMzAiIHdpZHRoPSIxNjAiIGhlaWdodD0iOTQiIHJ4PSI1IiAvPjwvZz48ZyBmaWxsPSIjZTA4MjE0IiBmaWxsLW9wYWNpdHk9IjAuMiI+PHJlY3QgeD0iMzc1IiB5PSIyMCIgd2lkdGg9IjEzNSIgaGVpZ2h0PSI0MCIgcng9IjUiIC8+PHJlY3QgeD0iMzc1IiB5PSI3MiIgd2lkdGg9IjEzNSIgaGVpZ2h0PSI0MCIgcng9IjUiIC8+PHJlY3QgeD0iMzc1IiB5PSIxMjQiIHdpZHRoPSIxMzUiIGhlaWdodD0iNDAiIHJ4PSI1IiAvPjxyZWN0IHg9IjM3NSIgeT0iMTc2IiB3aWR0aD0iMTM1IiBoZWlnaHQ9IjQwIiByeD0iNSIgLz48L2c+PGcgZmlsbD0iIzk5OTk5OSIgZmlsbC1vcGFjaXR5PSIwLjEyIj48cmVjdCB4PSI1NjAiIHk9IjYwIiB3aWR0aD0iMTEwIiBoZWlnaHQ9IjU2IiByeD0iNSIgLz48cmVjdCB4PSI1NjAiIHk9IjE0MCIgd2lkdGg9IjExMCIgaGVpZ2h0PSI1NiIgcng9IjUiIC8+PC9nPjwvZz48ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIxLjQiIGZpbGw9Im5vbmUiIG1hcmtlci1lbmQ9InVybCgjcGEpIj48bGluZSB4MT0iMTIwIiB5MT0iNTIiIHgyPSIxNjMiIHkyPSI1MiI+PC9saW5lPjxsaW5lIHgxPSIxMjAiIHkxPSIxMjIiIHgyPSIxNjMiIHkyPSI2MiI+PC9saW5lPjxsaW5lIHgxPSIxMjAiIHkxPSIxOTIiIHgyPSIxNjMiIHkyPSI3MiI+PC9saW5lPjxsaW5lIHgxPSIyNDUiIHkxPSI5MiIgeDI9IjI0NSIgeTI9IjEyOCI+PC9saW5lPjxsaW5lIHgxPSIzMjUiIHkxPSIxNjAiIHgyPSIzNzMiIHkyPSI0MCI+PC9saW5lPjxsaW5lIHgxPSIzMjUiIHkxPSIxNzAiIHgyPSIzNzMiIHkyPSI5MiI+PC9saW5lPjxsaW5lIHgxPSIzMjUiIHkxPSIxODAiIHgyPSIzNzMiIHkyPSIxNDQiPjwvbGluZT48bGluZSB4MT0iMzI1IiB5MT0iMTkwIiB4Mj0iMzczIiB5Mj0iMTk2Ij48L2xpbmU+PGxpbmUgeDE9IjUxMCIgeTE9IjQwIiB4Mj0iNTU4IiB5Mj0iODAiPjwvbGluZT48bGluZSB4MT0iNTEwIiB5MT0iOTIiIHgyPSI1NTgiIHkyPSI4OCI+PC9saW5lPjxsaW5lIHgxPSI1MTAiIHkxPSIxNDQiIHgyPSI1NTgiIHkyPSI5NiI+PC9saW5lPjxsaW5lIHgxPSI1MTAiIHkxPSIxOTYiIHgyPSI1NTgiIHkyPSIxMDQiPjwvbGluZT48bGluZSB4MT0iNjE1IiB5MT0iMTE2IiB4Mj0iNjE1IiB5Mj0iMTM4Ij48L2xpbmU+PC9nPjxnIGZpbGw9ImN1cnJlbnRDb2xvciIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIxMiI+PHRleHQgeD0iNjUiIHk9IjU2Ij5ncDwvdGV4dD48dGV4dCB4PSI2NSIgeT0iMTI2Ij5ob3NwPC90ZXh0Pjx0ZXh0IHg9IjY1IiB5PSIxOTYiPmxhYjwvdGV4dD48dGV4dCB4PSIyNDUiIHk9IjQ0IiBmb250LXdlaWdodD0iYm9sZCI+YWRkX2RhdGEoKTwvdGV4dD48dGV4dCB4PSIyNDUiIHk9IjYyIj5vbmXCoGRhdGHCoHNvdXJjZTwvdGV4dD48dGV4dCB4PSIyNDUiIHk9Ijc4Ij5mb3LCoGVhY2jCoHJlZ2lzdHJ5PC90ZXh0Pjx0ZXh0IHg9IjI0NSIgeT0iMTU2IiBmb250LXdlaWdodD0iYm9sZCI+YXJnc2V0czwvdGV4dD48dGV4dCB4PSIyNDUiIHk9IjE3NCI+cmVhZMKgZnJvbcKgdGhlwqBkYXRhOjwvdGV4dD48dGV4dCB4PSIyNDUiIHk9IjE5MCI+MTDCoHBhaXJzwqBvZsKgYW48L3RleHQ+PHRleHQgeD0iMjQ1IiB5PSIyMDYiPmluZGljYXRvcsKgYW5kwqBhwqBsb2NhdGlvbjwvdGV4dD48dGV4dCB4PSI0NDIiIHk9IjQ0Ij5ncF9pbGkswqA0wqBsb2NhdGlvbnM8L3RleHQ+PHRleHQgeD0iNDQyIiB5PSI5NiI+aG9zcF9zYXJpLMKgNMKgbG9jYXRpb25zPC90ZXh0Pjx0ZXh0IHg9IjQ0MiIgeT0iMTQ4Ij5sYWJfaW5mbHVlbnphPC90ZXh0Pjx0ZXh0IHg9IjQ0MiIgeT0iMjAwIj5sYWJfcnN2PC90ZXh0Pjx0ZXh0IHg9IjYxNSIgeT0iODQiPm9uZcKgcmVzdWx0czwvdGV4dD48dGV4dCB4PSI2MTUiIHk9IjEwMCI+dGFibGU8L3RleHQ+PHRleHQgeD0iNjE1IiB5PSIxNjQiPm9uZcKgZmlndXJlPC90ZXh0Pjx0ZXh0IHg9IjYxNSIgeT0iMTgwIj5mb3LCoGFsbMKgYW5hbHlzZXM8L3RleHQ+PHRleHQgeD0iNDQyIiB5PSIyNDAiIGZvbnQtc2l6ZT0iMTEiPnRoZcKgc2FtZcKgYWN0aW9uwqBmdW5jdGlvbsKgaW7CoGVhY2jCoGFuYWx5c2lzPC90ZXh0PjwvZz48L3N2Zz4=)

The plan creates analyses for the indicators and locations it finds in
the data.

## Load each registry once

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

The contract rules out partially missing denominators. A series with
denominators uses a percentage. A series without them uses counts. A
report after the Monday of its reference week triggers a delay
adjustment.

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

`p$get_data()` also returns an element `hash`, which the code above
skips. A new indicator or location in a registry needs no change to the
code.

Four consultation series, four admission series and two national
laboratory series give ten analyses. If the hospital adds a location,
the next extract will give eleven. Keep the extract that defined the
list. Reading the files again might give different data.

## One action function

[csalert](https://niphr.github.io/csalert/articles/pipeline.html)
estimates final counts from reporting delays. Complete series pass
directly to the trend model. For each simulated draw, the model fits a
trend over the last six weeks.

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
  ens <- short_term_trend(ens, measure = measure, trend_isoyearweeks = 6, denominator = if (argset$has_denominator) "denominator_nowcasted", per = 100)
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
#>     source indicator_tag location_code    age    sex isoyearweek growth_pct
#>     <char>        <char>        <char> <char> <char>      <char>      <num>
#>  1:     gp        gp_ili    district_a  total  total     2024-03   7.115856
#>  2:     gp        gp_ili    district_b  total  total     2024-03   5.559025
#>  3:     gp        gp_ili    district_c  total  total     2024-03   4.109583
#>  4:     gp        gp_ili      national  total  total     2024-03   5.620841
#>  5:   hosp     hosp_sari    district_a  total  total     2024-03  12.192209
#>  6:   hosp     hosp_sari    district_b  total  total     2024-03   9.786429
#>  7:   hosp     hosp_sari    district_c  total  total     2024-03   2.259962
#>  8:   hosp     hosp_sari      national  total  total     2024-03   9.394064
#>  9:    lab lab_influenza      national  total  total     2024-03   9.275147
#> 10:    lab       lab_rsv      national  total  total     2024-03  -7.180523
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

## One table and one figure for every registry

Check the week for each estimate before comparing trends. Registries may
report different weeks.

The table shows the national estimates for the synthetic report, with
age and sex both set to total. The model estimates relative weekly
growth over six weeks. The interval runs from the 5th to the 95th
percentile.

| Measure | Week | Median growth | 90% interval |
|:---|:---|:---|:---|
| Share of consultations for influenza-like illness | 2024-03 | 5.6% | 3.2% to 8.3% |
| Severe respiratory admissions (count) | 2024-03 | 9.4% | -1.3% to 16.3% |
| Influenza test positivity | 2024-03 | 9.3% | 1.7% to 15.2% |
| RSV test positivity | 2024-03 | -7.2% | -21.6% to 1.8% |

In ISO week 2024-03, the consultation share and influenza positivity
both have intervals above zero. The admissions estimate is positive and
the RSV estimate is negative. Both intervals include zero, so either
series could have moved in the other direction.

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
q <- q + geom_pointrange()
q <- q + scale_colour_gradient2("P(increasing)", low = "#2166ac", mid = "grey60", high = "#b2182b", midpoint = 0.5, limits = c(0, 1))
q <- q + labs(x = "Weekly growth over six weeks (%), with 90% interval", y = NULL)
q <- q + theme_minimal(base_size = 11)
q <- q + theme(axis.line = element_line(colour = "black", linewidth = 0.6), axis.ticks = element_line(colour = "black", linewidth = 0.6), axis.text = element_text(colour = "black"))
q
```

![Weekly growth with 90% intervals for ten synthetic series. National
consultation share and influenza positivity have intervals above zero.
National admissions and RSV intervals cross
zero.](case-study-pipeline_files/figure-html/unnamed-chunk-9-1.png)
