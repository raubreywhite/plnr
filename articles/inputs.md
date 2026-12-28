# Which analyses can share data?

**What you’ll learn** Decide when to keep a copy of the data and when to
load a new sample.

**Functions** `Plan$get_data()`, `Plan$run_all_with_data()`

**Related variants** `Plan$run_one_with_data()`

You checked the [clinic
report](https://www.rwhite.no/plnr/articles/tutorials.md) yesterday.
This morning the clinic corrected the first count from 8 to 9. Which
data will reproduce yesterday’s report?

## Keep the data you checked

Keep the extract you inspected. You can rerun the calculation on that
extract even after the file changes. Run the setup to create the
original plan `p` and its `results`.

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

Apply the correction to a copy. Which result changes?

``` r
updated <- snapshot
updated$visits$visits_n[1] <- 9
revised <- p$run_all_with_data(updated)
data.frame(group = c("Children", "Adults"),
           saved = unlist(results), corrected = unlist(revised))
```

    ##      group saved corrected
    ## 1 Children    20        21
    ## 2   Adults    33        33

The children’s total rises from 20 to 21. The adult total stays at 33.
Rerun just the children’s analysis on the saved extract.

``` r
checked <- p$run_one_with_data("children", snapshot)
stopifnot(checked == 20, identical(results, p$run_all_with_data(snapshot)),
          identical(unname(unlist(results)), c(20, 33)),
          identical(unname(unlist(revised)), c(21, 33)))
checked
```

    ## [1] 20

## When the sample must change

What if you pass the same saved sample to every replicate of a
simulation? Each replicate would reuse the same participants. You need a
fresh sample for each replicate, but you want both outcomes measured on
the same people.

Compare a scenario with no effect (`null`) against one with an effect
(`real`). Combine each scenario with three replicates, as in [the
combinations
example](https://www.rwhite.no/plnr/articles/adding_analyses.html#every-combination).

| Scenario | Replicate 1 | Replicate 2 | Replicate 3 |
|----------|-------------|-------------|-------------|
| Null     | Sample N1   | Sample N2   | Sample N3   |
| Real     | Sample R1   | Sample R2   | Sample R3   |

Null, replicate 1  
Sample N1

↗ Outcome a  
↘ Outcome b

Both outcomes use the observations from sample N1.

The scenario and replicate together identify the sample. This pair is
the data **key**. The outcome changes only the analysis. How often
should the plan load data for all the combinations?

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
stopifnot(length(estimates) == 12L, n_calls == 6L)
c(analyses = length(estimates), datasets = n_calls)
```

    ## analyses datasets 
    ##       12        6

Six loads supply twelve analyses. Both outcomes share the dataset for
each scenario and replicate. The same replicate uses the same random
inputs across scenarios. The plan drops each cached dataset after its
last use. The next run starts with an empty cache.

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

This last inspection loads one dataset again. The counter now reads
seven.

``` r
stopifnot(n_calls == 7L)
```

Continue to the [weekly surveillance case
study](https://www.rwhite.no/plnr/articles/case-study.md). To see how
shared inputs affect workers, try the optional [parallel
guide](https://www.rwhite.no/plnr/articles/parallel.md).
