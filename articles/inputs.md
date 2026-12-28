# Which analyses can share data?

**What you’ll learn** Reproduce a clinic report from a saved extract and
reuse each simulated sample for two outcomes.

**Functions** `Plan$get_data()`, `Plan$run_all_with_data()`

**Related variants** `Plan$run_one_with_data()`

Start again with the original [clinic
report](https://www.rwhite.no/plnr/articles/tutorials.md). It gave 20
visits by children. In the
[introduction](https://www.rwhite.no/plnr/articles/plnr.html#one-table-two-age-groups),
a correction to Monday’s count raised that total to 21. Reproducing the
published figure requires the original data.

Which version of the records will the next run use?

| Input | When it can change | Example |
|----|----|----|
| Direct table | When you replace it or edit it by reference | The clinic corrects Monday’s count |
| Reader | Each time the plan reads the file | A new delivery replaces yesterday’s file |
| Saved extract | When you edit a table it contains | A separate copy preserves the original count |
| Data key | When a required argument of the data function changes | Replicate 2 needs a new sample |

**Table 1.** When the data can change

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

Suppose the clinic sends a correction between checking the age labels
and running the report. A second read could include the correction. You
would then have checked one version and reported another.

The clinic table is a base data frame. Pass the list from `get_data()`
to `run_all_with_data()` to repeat the calculation on the original
records.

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

### When an edit changes a saved table

A `data.table` can change by reference. If the plan holds the table
directly, `:=` changes what the plan and the saved list see. Make an
independent copy before editing the original.

**Figure 1.** Editing a table by reference

``` r
library(data.table)
```

    ## 
    ## Attaching package: 'data.table'

    ## The following object is masked from 'package:base':
    ## 
    ##     %notin%

``` r
records <- as.data.table(snapshot$visits)
direct <- Plan$new()
direct$add_data("visits", direct = records)
direct$add_analysis("children", fn = count_visits, age = "0-17")
shared <- direct$get_data()
saved <- data.table::copy(direct$get_data())

records[day == "Monday" & age == "0-17", visits_n := 9]
counts <- c(current = direct$run_one("children"),
            shared = direct$run_one_with_data("children", shared),
            copied = direct$run_one_with_data("children", saved))
stopifnot(identical(unname(counts), c(21, 21, 20)))
counts
```

    ## current  shared  copied 
    ##      21      21      20

### A reader can return a different file on the next call

Use a temporary file to reproduce that sequence. First write the
original table, register a reader and inspect the data. Then overwrite
the temporary file with the corrected extract. Both runs below use the
same plan and the same action function.

``` r
path <- tempfile(fileext = ".rds")
saveRDS(snapshot$visits, path)
live <- Plan$new()
live$add_data("visits", fn = function() readRDS(path))
live$add_analysis("children", fn = count_visits, age = "0-17")
inspected <- live$get_data()

saveRDS(visits, path)
on_disk <- live$run_one("children")
as_checked <- live$run_one_with_data("children", inspected)
unlink(path)
stopifnot(on_disk == 21, as_checked == 20)
c(latest = on_disk, inspected = as_checked)
```

    ##    latest inspected 
    ##        21        20

Use the current file to publish a correction. Use the saved extract to
investigate how the original report arrived at 20. An object in an R
session disappears when the session ends. To reproduce the original
report later, retain the extract and the version of the calculation
alongside it.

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

**Table 2.** Samples by scenario and replicate

**Figure 2.** Which outcomes share a sample

The scenario and replicate together identify a dataset. This pair is the
data **key**. Changing the outcome changes the calculation on that
dataset.

Consider the two decisions separately. Changing the replicate changes
the participants. Changing the outcome selects another measurement on
those participants. If the data function also required the outcome, the
plan would load a separate dataset for each measurement.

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

### Check the difference between scenarios

The call count tells us how many datasets the plan loaded. To check how
the scenario affects each outcome, compare slopes within each replicate.

For a given replicate, both scenarios start the random number generator
at the same seed. They use the same values of `x` and the same random
errors. Outcome `b` must give the same slope in both scenarios. For
outcome `a`, the real scenario adds exactly half of `x` to each
response. Its fitted slope must therefore increase by 0.5.

``` r
design <- as.data.frame(sim_plan$get_argsets_as_dt())
slopes <- data.frame(
  sim = unlist(design$sim), outcome = unlist(design$outcome),
  scenario = unlist(design$scenario), slope = unlist(estimates)
)
paired <- reshape(slopes, idvar = c("sim", "outcome"),
                  timevar = "scenario", direction = "wide")
paired$change <- paired$slope.real - paired$slope.null
paired
```

    ##   sim outcome   slope.null  slope.real change
    ## 1   1       a -0.001060386  0.49893961    0.5
    ## 2   1       b  0.021166862  0.02116686    0.0
    ## 3   2       a -0.047103159  0.45289684    0.5
    ## 4   2       b -0.030228222 -0.03022822    0.0
    ## 5   3       a -0.090165430  0.40983457    0.5
    ## 6   3       b -0.033623370 -0.03362337    0.0

``` r
stopifnot(nrow(paired) == 6,
          all(abs(paired$change - ifelse(paired$outcome == "a", 0.5, 0)) < 1e-10))
```

Individual slopes can vary from replicate to replicate. The fixed
difference comes from pairing the random draws in this particular
simulation. With independent draws in each scenario you would not expect
exactly 0.5 in each pair.

### The cost of reusing one sample

For keyed data, give `get_data()` an analysis name or position. Use
`run_all()` to load the appropriate dataset for each key.
`run_all_with_data()` passes the same list to every analysis.

``` r
one_sample <- sim_plan$get_data(1)
head(one_sample$participants)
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
repeated <- sim_plan$run_all_with_data(one_sample)
slopes$repeated <- unlist(repeated)
unique_counts <- function(x) length(unique(x))
distinct <- aggregate(cbind(slope, repeated) ~ outcome, slopes, unique_counts)
distinct
```

    ##   outcome slope repeated
    ## 1       a     6        1
    ## 2       b     3        1

``` r
stopifnot(n_calls == 7L, all(distinct$repeated == 1L),
          all(distinct$slope > 1L))
```

The run with one sample still returns twelve numbers. Within each
outcome every value is now identical. The function received the same
sample for every replicate and scenario. A check on the length of the
results would miss this error.

### Check the participants within a replicate

The slope comparison uses one outcome at a time. It cannot tell us
whether the two outcomes used the same participants. To inspect the
inputs, copy the plan and replace the calculation with a function that
returns the predictor values in their original order.

``` r
audit <- sim_plan$clone()
audit$apply_action_fn_to_all_argsets(fn = function(data, argset) {
  return(data$participants$x)
})
predictors <- audit$run_all()
by_sample <- split(seq_along(predictors), list(slopes$scenario, slopes$sim))
shared <- vapply(by_sample, function(i) {
  length(i) == 2L && setequal(slopes$outcome[i], c("a", "b")) &&
    identical(predictors[[i[1]]], predictors[[i[2]]])
}, logical(1))
stopifnot(length(shared) == 6L, all(shared))
shared
```

    ## null.1 real.1 null.2 real.2 null.3 real.3 
    ##   TRUE   TRUE   TRUE   TRUE   TRUE   TRUE

This diagnostic reruns the simulation. The seed for each replicate lets
us reproduce its observations. For a study with participant identifiers,
compare those identifiers too. Matching a measured characteristic alone
would not identify a person.

Continue to the [weekly surveillance case
study](https://www.rwhite.no/plnr/articles/case-study.md). To see how
shared inputs affect workers, try the optional [parallel
guide](https://www.rwhite.no/plnr/articles/parallel.md).
