# Which analyses can share data?

**What you’ll learn** Reproduce a clinic report from a saved extract and
reuse each simulated sample for two outcomes.

**Functions** `Plan$get_data()`, `Plan$run_all_with_data()`

**Related variants** `Plan$run_one_with_data()`

The [clinic report](https://www.rwhite.no/plnr/articles/tutorials.md)
gave 20 visits by children. After a correction to Monday’s count, the
same calculation gives 21. Reproducing the published figure requires the
original data.

## Keep the data you checked

Run the setup to create the original plan `p` and its `results`.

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

The clinic example uses `direct` because the table is already in memory.
For a file or database, supply a reader with `fn` or `fn_name`. A reader
without required arguments runs once per call to `run_all()`. Separate
calls to `get_data()` and `run_one()` each run the reader again.

Pass the list from `get_data()` to `run_all_with_data()` to use the
exact records you inspected.

``` r
snapshot <- p$get_data()
unique(snapshot$visits$age)
```

    ## [1] "0-17" "18+"

``` r
identical(results, p$run_all_with_data(snapshot))
```

    ## [1] TRUE

The clinic sends a corrected extract. To reproduce that change here,
select the record by day and age group.

``` r
visits$visits_n[visits$day == "Monday" & visits$age == "0-17"] <- 9
updated <- list(visits = visits)
revised <- p$run_all_with_data(updated)
data.frame(group = c("Children", "Adults"),
           saved = unlist(results), corrected = unlist(revised))
```

    ##      group saved corrected
    ## 1 Children    20        21
    ## 2   Adults    33        33

Both versions give 33 visits by adults. To reproduce the original total
for children, pass the saved extract to `run_one_with_data()`.

``` r
checked <- p$run_one_with_data("children", snapshot)
stopifnot(checked == 20, identical(results, p$run_all_with_data(snapshot)),
          identical(unname(unlist(results)), c(20, 33)),
          identical(unname(unlist(revised)), c(21, 33)))
checked
```

    ## [1] 20

## When the sample must change

In a simulation, reusing one extract for every replicate would give the
same participants each time. Each replicate needs a fresh sample. Within
a replicate, both outcomes refer to the same people.

In the `null` scenario, neither outcome depends on `x`. In the `real`
scenario, only outcome `a` depends on `x`. Pair each scenario with three
replicates, as in [the combinations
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

The scenario and replicate together identify a dataset. This pair is the
data **key**. Changing the outcome changes the calculation on that
dataset.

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

The plan loads six datasets for twelve analyses. The two scenarios use
the same random draws for a given replicate, but the effect differs. The
plan drops each dataset after its last use. The next run starts with an
empty cache.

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

The inspection calls the data function again, bringing the count to
seven.

``` r
stopifnot(n_calls == 7L)
```

Continue to the [weekly surveillance case
study](https://www.rwhite.no/plnr/articles/case-study.md). To see how
shared inputs affect workers, try the optional [parallel
guide](https://www.rwhite.no/plnr/articles/parallel.md).
