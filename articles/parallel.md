# Running analyses in parallel

**What you’ll learn** Run a simulation on several R workers and compare
the estimates with a sequential run.

**Functions** `Plan$run_all_parallel()`, `Plan$set_use_foreach()`,
`Plan$clone()`, `Plan$set_verbose()`, `Plan$run_all_progress()`,
`Plan$set_progress()`,
[`set_opts()`](https://www.rwhite.no/plnr/reference/set_opts.md)

**Related variants** `Plan$set_progressor()`

This simulation draws four samples and calculates a mean and a median
for each. The two estimates for a sample use the same observations.
Different samples can run in separate R processes.

Each R process that takes on work is a **worker**. The unit of work is a
**task**. Analyses that share a [data
key](https://www.rwhite.no/plnr/articles/inputs.html#when-the-sample-must-change)
stay in the same task so the worker can load those data once.

Start with a sequential run. Save its eight estimates and compare them
with the results from the method for your system.

| Method | Where the work runs |
|----|----|
| `run_all()` with the default settings | In the current R process |
| `run_all_parallel(mc.cores = 2)` | In forked processes on systems that support forking |
| `run_all()` with `use_foreach = TRUE` | On the registered foreach backend, including socket workers on Windows |

## Reproduce a simulation

Give each replicate its own seed. Set the seed inside the data function
so that worker assignment cannot change the sample. The mean and median
for a replicate use the same observations.

``` r
library(plnr)

draw <- function(sim) {
  set.seed(sim)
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

## How keys limit parallelism

The data function `draw()` takes the replicate number, `sim`, as its
key. That gives four independent tasks, one per sample.

A second data source can tie those tasks together. Suppose it supplies
one label for all means and another for all medians. The means now share
a key across samples. Each mean also shares its sample with the
corresponding median. All eight analyses belong to one task.

Workers 1 2 4 Replay

![](data:image/svg+xml;base64,PHN2ZyBhcmlhLWhpZGRlbj0idHJ1ZSIgZGF0YS1tZWFuPSIwLjEwOSwtMC4wMzEsMC4wMTEsMC4wOTciIGRhdGEtbWVkaWFuPSIwLjExNCwtMC4xNDAsMC4wMzQsLTAuMDE0Ij48L3N2Zz4=)

Each pair of dots represents the mean and median of one sample. A line
joins estimates that share an input. Each block shows where the pair
runs. The schedule assumes equal work per sample. Worker assignments and
timings are illustrative.

| Workers available | Sample keys only             | With shared labels       |
|------------------:|------------------------------|--------------------------|
|                 1 | All four samples in sequence | All four in one task     |
|                 2 | Two samples per worker       | One worker runs all four |
|                 4 | One sample per worker        | One worker runs all four |

The plan returns results in the order of the analyses, even if the
workers finish in a different order. The added labels affect which
analyses run together. The estimates stay the same because `estimate()`
uses only the sample.

``` r
linked <- p$clone()
linked$add_data("label", fn = function(measure) toupper(measure))
stopifnot(identical(linked$run_all(), reference))
```

Use the original four-task plan `p` for the parallel runs.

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

Start a fresh session with doParallel installed. Run the simulation
setup before this example. Socket workers start separate R sessions. Use
package-qualified calls and pass inputs through the plan. Workers cannot
assume access to your global workspace.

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

Use `set_verbose()` to change one plan. If a batch script needs progress
for every new plan, change the default before creating them. Reset it
afterwards.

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
  tick <- progressr::progressor(steps = plan$x_length())
  plan$set_progressor(tick)
  plan$run_all()
}
observed <- progressr::with_progress(run_report(p))
stopifnot(identical(observed, reference))
```

Continue to the [weekly surveillance case
study](https://www.rwhite.no/plnr/articles/case-study.md).
