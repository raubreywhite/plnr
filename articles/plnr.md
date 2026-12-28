# Introduction to plnr

**What you’ll learn** Choose which inputs to share across analyses and
inspect the inputs when a result looks wrong.

**Functions** `Plan$add_analysis()`, `Plan$get_data()`,
`Plan$get_argset()`, `Plan$get_analysis()`, `Plan$run_all_with_data()`,
[`get_anything()`](https://www.rwhite.no/plnr/reference/get_anything.md),
[`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md)

**Related variants** `Plan$run_one_with_data()`

Which age group made more visits to the clinic? Both groups need the
same calculation. Only the age group changes.

## A first plan

A **plan** holds the data sources and the analyses. An **argset** is a
named list of arguments for one analysis. Here the argument is the age
group.

``` r
library(plnr)
```

    ## plnr 2026.12.29
    ## https://www.rwhite.no/plnr/

``` r
p <- Plan$new()
p$add_data("visits", direct = data.frame(
  age = c("0-17", "18+", "0-17", "18+"),
  visits_n = c(8, 15, 12, 18)
))
p$add_argset("children", age = "0-17")
p$add_argset("adults", age = "18+")
```

An **action function** does the calculation. Its first two arguments
MUST accept the list of datasets and the argset, in that order. An
**analysis** pairs an argset with an action function.

``` r
count_visits <- function(data, argset) {
  d <- data$visits
  return(sum(d$visits_n[d$age == argset$age]))
}

p$apply_action_fn_to_all_argsets(fn = count_visits)
p$run_one("children")
```

    ## [1] 20

`run_all()` returns a list invisibly. Save the list and print it. The
results follow the order of the argument sets in `get_argsets_as_dt()`.

``` r
results <- p$run_all()
results
```

    ## [[1]]
    ## [1] 20
    ## 
    ## [[2]]
    ## [1] 33

``` r
summary_by_age <- p$get_argsets_as_dt()
summary_by_age$visits_n <- vapply(results, identity, numeric(1))
summary_by_age
```

    ##    name_analysis index_analysis    age visits_n
    ##           <char>          <int> <list>    <num>
    ## 1:      children              1   0-17       20
    ## 2:        adults              2    18+       33

## A multi-function plan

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

If two packages supply functions with the same name, which one will run?
Check what the name resolves to before you run the plan.

``` r
chosen <- get_anything("count_visits", mode = "function")
stopifnot(identical(chosen, count_visits))
```

For a package function, specify the package in the name, as in
`"stats::median"`.

## Reuse a dataset

Use `direct` for an existing dataset. For a file or database, give
`add_data()` a function with `fn` or `fn_name`. A function without
required arguments runs once per call to `run_all()`. Each call to
`get_data()` or `run_one()` loads the data afresh.

If you inspect the data first, pass that same list to
`run_all_with_data()`. This keeps the inputs fixed even if the source
changes.

``` r
snapshot <- p$get_data()
unique(snapshot$visits$age)
```

    ## [1] "0-17" "18+"

``` r
identical(results, p$run_all_with_data(snapshot))
```

    ## [1] TRUE

If only the children’s total looks wrong, rerun that analysis on the
extract you just inspected. The total should still be 20.

``` r
checked <- p$run_one_with_data("children", snapshot)
stopifnot(checked == 20)
checked
```

    ## [1] 20

## Data that depends on the argset

Suppose a simulation compares two outcomes in the same participants. The
scenario and replicate determine the dataset. The choice of outcome
affects only the analysis.

The required arguments of the data function, except `...`, are its key
fields. Each argset MUST supply them. The plan compares their types and
values exactly, so `1` and `1L` give different keys.

``` r
n_calls <- 0L
simulate_data <- function(scenario, sim) {
  n_calls <<- n_calls + 1L
  set.seed(sim)
  effect <- if (scenario == "null") 0 else 0.5
  x <- rnorm(100)
  return(data.frame(x = x, a = effect * x + rnorm(100), b = rnorm(100)))
}

sim_plan <- Plan$new()
sim_plan$add_data("participants", fn = simulate_data)
sim_plan$add_argset_from_list(expand_list(
  scenario = c("null", "real"),
  sim = 1:3,
  outcome = c("a", "b")
))
sim_plan$apply_action_fn_to_all_argsets(fn = function(data, argset) {
  d <- data$participants
  return(coef(lm(d[[argset$outcome]] ~ d$x))[[2]])
})
estimates <- sim_plan$run_all()
c(analyses = length(estimates), datasets = n_calls)
```

    ## analyses datasets 
    ##       12        6

Both outcomes share the dataset for each scenario and replicate. The
same replicate uses the same random inputs across scenarios. The plan
drops each cached dataset after its last use. The next run starts with
an empty cache.

For keyed data, give `get_data()` an analysis name or position. Use
`run_all()` to load the appropriate dataset for each key.
`run_all_with_data()` passes the same list to every analysis.

``` r
head(sim_plan$get_data(1)$participants)
```

    ##            x           a          b
    ## 1 -0.6264538 -0.62036668  0.4094018
    ## 2  0.1836433  0.04211587  1.6888733
    ## 3 -0.8356286 -0.91092165  1.5865884
    ## 4  1.5952808  0.15802877 -0.3309078
    ## 5  0.3295078 -0.65458464 -2.2852355
    ## 6 -0.8204684  1.76728727  2.4976616

## Debugging

Inspect the inputs of one analysis before you change its action
function.

``` r
p$get_argset("children")
```

    ## $age
    ## [1] "0-17"

``` r
p$get_analysis("children")$argset
```

    ## $age
    ## [1] "0-17"
    ## 
    ## $index_analysis
    ## [1] "children"

``` r
p$get_data()$visits
```

    ##    age visits_n
    ## 1 0-17        8
    ## 2  18+       15
    ## 3 0-17       12
    ## 4  18+       18

To run the body line by line at the console, put
[`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md)
at the start of the function.

``` r
inspect_visits <- function(data, argset) {
  if (plnr::is_run_directly()) {
    data <- p$get_data()
    argset <- p$get_argset("children")
  }
  d <- data$visits
  return(d[d$age == argset$age, ])
}
inspect_visits(p$get_data(), p$get_argset("children"))
```

    ##    age visits_n
    ## 1 0-17        8
    ## 3 0-17       12

The condition is true at the top level of the console. It is false
inside a function or a knitr chunk.

See [combinations of
arguments](https://www.rwhite.no/plnr/articles/adding_analyses.html) and
the [article index](https://www.rwhite.no/plnr/articles/index.html) for
parallel runs.
