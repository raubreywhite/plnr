# Running analyses in parallel

**What you’ll learn** Run a simulation on several R workers and compare
the estimates with a sequential run.

**Functions** `Plan$run_all_parallel()`, `Plan$set_use_foreach()`,
`Plan$clone()`, `Plan$set_verbose()`, `Plan$run_all_progress()`,
`Plan$set_progress()`,
[`set_opts()`](https://www.rwhite.no/plnr/reference/set_opts.md)

**Related variants** `Plan$set_progressor()`

A simulation draws four samples. For each sample, the mean and median
must use the same observations. Different samples can run in separate R
processes. How much work can run at once depends on which inputs the
eight analyses share.

| Term | Meaning | In this simulation |
|----|----|----|
| [Data key](https://www.rwhite.no/plnr/articles/inputs.html#when-the-sample-must-change) | Values that identify the data to load | The sample number |
| Analysis | One calculation with its arguments | The mean of sample 1 |
| Task | Analyses that must run together | The mean and median of sample 1 share its observations |
| Worker | An R process that runs tasks | One process can handle several samples in sequence |

**Table 1.** How plnr groups the work

Four workers can process the samples at the same time. Why would adding
the words “mean” and “median” to the output leave three workers idle?

Each pair of dots represents the mean and median of one sample. A line
joins estimates that share an input. Watch the links when the plan loads
labels by measure, then uses a fixed lookup table.

**Figure 1.** How shared inputs limit the number of tasks

Workers 1 2 4

![](data:image/svg+xml;base64,PHN2ZyBhcmlhLWhpZGRlbj0idHJ1ZSIgZGF0YS1tZWFuPSIwLjEwOSwtMC4wMzEsMC4wMTEsMC4wOTciIGRhdGEtbWVkaWFuPSIwLjExNCwtMC4xNDAsMC4wMzQsLTAuMDE0Ij48L3N2Zz4=)

Each block represents one sample. The schedule assumes equal work per
sample. Worker assignments and timings are illustrative.

| Workers available | Sample keys only             | With shared labels       |
|------------------:|------------------------------|--------------------------|
|                 1 | All four samples in sequence | All four in one task     |
|                 2 | Two samples per worker       | One worker runs all four |
|                 4 | One sample per worker        | One worker runs all four |

**Table 2.** Which samples each worker processes

Start with a sequential run. Save its eight estimates and compare them
with the results from the method for your system.

| Method | Where the work runs |
|----|----|
| `run_all()` with the default settings | In the current R process |
| `run_all_parallel(mc.cores = 2)` | In forked processes on systems that support forking |
| `run_all()` with `use_foreach = TRUE` | On the registered foreach backend, including socket workers on Windows |

**Table 3.** Where each method runs

## Reproduce a simulation

Give each replicate its own seed. Set the seed inside the data function
so that worker assignment cannot change the sample. The mean and median
for a replicate use the same observations.

``` r
library(plnr)

draw <- function(sim) {
  set.seed(sim, "Mersenne-Twister", "Inversion")
  return(rnorm(100))
}
estimate <- function(data, argset) {
  x <- data$sample
  return(switch(argset$measure, mean = mean(x), median = stats::median(x)))
}

p <- Plan$new(verbose = FALSE)
p$add_data("sample", fn = draw)
p$add_argset_from_list(expand_list(sim = 1:4, measure = c("mean", "median")))
p$apply_action_fn_to_all_argsets(fn = estimate)
reference <- p$run_all()
unlist(reference)
```

    ## [1]  0.10888737  0.11390916 -0.03069816 -0.14022391  0.01103557  0.03418798
    ## [7]  0.09652497 -0.01424227

### Check a result before distributing the work

Matching the sequential run only tells you whether the two runs agree.
They can agree on the wrong answer. Reproduce the first sample outside
the plan and calculate its median from the two middle observations. With
100 observations these are positions 50 and 51 in sorted order.

``` r
set.seed(1, "Mersenne-Twister", "Inversion")
first <- sort(rnorm(100))
expected <- c(mean = sum(first) / 100,
              median = (first[50] + first[51]) / 2)
design <- p$get_argsets_as_dt()
first_index <- which(unlist(design$sim) == 1)
actual <- setNames(unlist(reference[first_index]),
                   unlist(design$measure)[first_index])
stopifnot(isTRUE(all.equal(actual[names(expected)], expected)))
rbind(expected, actual = actual[names(expected)])
```

    ##               mean    median
    ## expected 0.1088874 0.1139092
    ## actual   0.1088874 0.1139092

With a seed per worker, the sample would depend on which worker ran the
replicate. Moving a replicate to a different worker could then change
its estimate. Here the same replicate always starts from the same seed.

## How keys limit parallelism

The data function `draw()` takes the replicate number, `sim`, as its
key. That gives four independent tasks, one per sample. Compare the
[worker schedules](#sample-tasks) as the keys change.

Now add a data source with one label for all means and another for all
medians. Each mean shares its sample with the corresponding median. The
labels connect the four samples, placing all eight analyses in one task.

The plan returns results in the order of the analyses, even if the
workers finish in a different order. The added labels affect which
analyses run together. The estimates stay the same because `estimate()`
uses only the sample.

``` r
linked <- p$clone()
linked$add_data("label", fn = function(measure) toupper(measure))
stopifnot(identical(linked$run_all(), reference))
```

### Recover independent tasks

The label source takes `measure` as a required argument. [Table
4](#table-4) shows how the mean for sample 1 connects to the median for
sample 2.

| From              | Shared input    | To                  |
|-------------------|-----------------|---------------------|
| Mean for sample 1 | Label for means | Mean for sample 2   |
| Mean for sample 2 | Sample 2        | Median for sample 2 |

**Table 4.** How a shared label connects two samples

The first and last calculations share no key directly. The middle
calculation connects them. Adding workers cannot break that connection.

Both labels fit in a small lookup table. Load that table directly and
select the label inside the action function. The only remaining data
function with a required argument is `draw()`. Each sample can now run
independently again.

``` r
labelled <- p$clone()
labelled$add_data("labels", direct = c(mean = "Mean", median = "Median"))
labelled$apply_action_fn_to_all_argsets(fn = function(data, argset) {
  x <- data$sample
  value <- switch(argset$measure, mean = mean(x), median = stats::median(x))
  return(data.frame(sample = argset$sim, label = data$labels[[argset$measure]],
                    value = value))
})
labelled_results <- do.call(rbind, labelled$run_all())
stopifnot(identical(labelled_results$value, unname(unlist(reference))),
          all(table(labelled_results$sample, labelled_results$label) == 1L))
labelled_results
```

    ##   sample  label       value
    ## 1      1   Mean  0.10888737
    ## 2      1 Median  0.11390916
    ## 3      2   Mean -0.03069816
    ## 4      2 Median -0.14022391
    ## 5      3   Mean  0.01103557
    ## 6      3 Median  0.03418798
    ## 7      4   Mean  0.09652497
    ## 8      4 Median -0.01424227

This change makes sense for a small table that every worker can hold. If
a source contains a large extract for each measure, loading every
extract on every worker could cost more than sharing the work.

Use the original four-task plan `p` for the parallel runs. These small
samples make the estimates easy to verify. Starting workers and moving
data can take longer than computing the estimates. Measure the complete
run on a representative workload before choosing a worker count.

## Forked processes

Use this method in a standalone R script on Linux or macOS. Avoid
forking from a graphical interface. On Windows, pbmcapply reduces the
worker count to one and runs in sequence.

``` r
if (.Platform$OS.type != "windows") {
  forked <- p$run_all_parallel(mc.cores = 2L)
  stopifnot(identical(forked, reference))
}
```

Inspect returned values for `try-error` if a forked run fails. See
[Plan](https://www.rwhite.no/plnr/reference/Plan.md) for how errors
affect other analyses in the same process.

## Socket workers with foreach

Start a fresh session with doParallel installed. Run both code blocks
under [Reproduce a simulation](#reproduce-a-simulation) to create the
reference results and their design. Socket workers start separate R
sessions. Use package-qualified calls and pass inputs through the plan.
Workers cannot assume access to your global workspace.

``` r
run_on_sockets <- function(p) {
  plan <- p$clone()
  cl <- parallel::makePSOCKcluster(2L)
  on.exit({
    foreach::registerDoSEQ()
    parallel::stopCluster(cl)
  })
  doParallel::registerDoParallel(cl)
  plan$set_use_foreach(TRUE)
  return(plan$run_all())
}

sockets <- run_on_sockets(p)
stopifnot(identical(sockets, reference))
identical(sockets, reference)
```

    ## [1] TRUE

The clone keeps the original plan sequential. The cleanup resets the
session’s foreach backend to sequential execution. It does not restore
an earlier backend.

Registering workers leaves a default plan sequential. With
`use_foreach = NULL`, plnr selects foreach when progressr is installed
and the backend has multiple workers.

### Find the first disagreement

If a comparison fails, use the saved design to identify the analysis.
Sorting the numbers before comparing them would lose that information.
To test the check, reverse the first pair of results in a copy.

``` r
mismatches <- function(candidate) {
  stopifnot(length(candidate) == length(reference))
  match_result <- mapply(identical, reference, candidate)
  return(design[which(!match_result)])
}
swapped <- reference
swapped[first_index] <- rev(reference[first_index])
mismatches(swapped)
```

    ##                           name_analysis index_analysis    sim measure
    ##                                  <char>          <int> <list>  <list>
    ## 1: db995ad4-80cd-4af0-8b51-87690e912a65              1      1    mean
    ## 2: 9c95df02-63b0-4af0-927c-2e25424dd813              2      1  median

``` r
stopifnot(nrow(mismatches(swapped)) == 2L,
          nrow(mismatches(sockets)) == 0L)
```

Both rows refer to sample 1. Check the measure labels and the order of
the results before changing the seed. If the labels match, compare the
observations for that replicate on each system. A seed alone can give
different samples when the caller and workers use different generators.
The example sets both generator types in
[`set.seed()`](https://rdrr.io/r/base/Random.html).

## Progress

Use `verbose = TRUE` for a sequential progress bar. For keyed data, the
pbmcapply bar counts groups of analyses. If the foreach backend forwards
progress conditions, install progressr and use `run_all_progress()`.
Some backends report progress only after the workers finish.

``` r
p$set_verbose(TRUE)
with_progress <- p$run_all_progress()
identical(with_progress, reference)
```

    ## [1] TRUE

### Choose where to show progress

Start with [the simulation and its reference
estimates](#reproduce-a-simulation). Use `set_verbose()` to change one
plan. If a batch script needs progress for every new plan, change the
default before creating them. Reset it afterwards.

``` r
set_opts(force_verbose = TRUE)
batch <- Plan$new()
set_opts(force_verbose = FALSE)
quiet <- Plan$new()

ticks <- function(plan) {
  n <- 0L
  plan$add_analysis("example", fn = function(data, argset) 1)
  plan$set_progressor(function() n <<- n + 1L)
  plan$run_all()
  n
}
if (!interactive()) {
  stopifnot(ticks(batch) == 1L, ticks(quiet) == 0L)
}
```

In a noninteractive R script the first plan signals progress once. The
second stays quiet. In an interactive session, plans already report
progress by default.

If the report already has a progress bar, pass it to a copy of the
sequential plan. Each analysis advances the bar once.

``` r
with_bar <- p$clone()
with_bar$set_verbose(TRUE)
bar <- progress::progress_bar$new(total = p$x_length())
with_bar$set_progress(bar)
stopifnot(identical(with_bar$run_all(), reference), bar$finished)
```

If the report uses progressr, give a separate copy its progressor
instead. Create the progressor inside the reporting function so it
expires when the function returns.

``` r
run_report <- function(p) {
  plan <- p$clone()
  plan$set_verbose(TRUE)
  tick <- progressr::progressor(steps = plan$x_length())
  plan$set_progressor(tick)
  plan$run_all()
}
observed <- progressr::with_progress(run_report(p))
stopifnot(identical(observed, reference))
```

Continue to the [weekly surveillance case
study](https://www.rwhite.no/plnr/articles/case-study.md).
