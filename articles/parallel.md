# Running analyses in parallel

**What you’ll learn** Choose a worker setup for your system, check the
results against a sequential run and track progress.

**Functions** `Plan$run_all_parallel()`, `Plan$set_use_foreach()`,
`Plan$clone()`, `Plan$set_verbose()`, `Plan$run_all_progress()`,
`Plan$set_progress()`,
[`set_opts()`](https://www.rwhite.no/plnr/reference/set_opts.md)

**Related variants** `Plan$set_progressor()`

A simulation takes a mean and a median from each sample. Can you start
the next sample while the first is still running?

A worker is a separate R process. A task is a group of analyses that one
worker runs together. Analyses that share a [data
key](https://www.rwhite.no/plnr/articles/inputs.html#when-the-sample-must-change)
stay in the same task.

Do you get the same estimates when several R processes share the work?
Run the plan sequentially with `run_all()` and save the results. Compare
each parallel run with those results.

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

Four replicates give eight estimates. The key of `draw()` is `sim`. The
mean and median for each replicate share a sample. How many tasks could
run independently?

Share a second input by measure
![](data:image/svg+xml;base64,PHN2ZyB2aWV3Ym94PSIwIDAgMzA0IDI1MiIgYXJpYS1oaWRkZW49InRydWUiIHN0eWxlPSJkaXNwbGF5OmJsb2NrO21heC13aWR0aDozMHJlbTt3aWR0aDoxMDAlO21hcmdpbjoxcmVtIGF1dG87Zm9udC1zaXplOjE1cHgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiMyMzFjMTYiIGRhdGEtbWVhbj0iMC4xMDksLTAuMDMxLDAuMDExLDAuMDk3IiBkYXRhLW1lZGlhbj0iMC4xMTQsLTAuMTQwLDAuMDM0LC0wLjAxNCI+PC9zdmc+)

| Inputs that analyses share | Tasks | What runs together |
|----|---:|----|
| Sample by replicate | 4 | Each pair uses one sample. |
| Sample by replicate and a second input by measure | 1 | All four pairs share data through the other analyses. |

Follow the mean for sample 1. It shares a sample with its median. Now
give all the means one common input and all the medians another. The
mean for sample 1 connects to the mean for sample 2, which connects to
its median. The same links reach every sample.

Try adding labels as the second source. The labels change how plnr
groups work. The estimates should stay in their original order with the
same values.

``` r
linked <- p$clone()
linked$add_data("label", fn = function(measure) toupper(measure))
stopifnot(identical(linked$run_all(), reference))
```

With one task, extra workers cannot divide the work further. Use the
original plan `p` below. Choose the method for your system.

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

Registration alone leaves a default plan sequential. With
`use_foreach = NULL`, plnr selects foreach when progressr is installed
and the backend has multiple workers.

## Progress

Use `verbose = TRUE` for a sequential progress bar. Forked runs use the
pbmcapply bar, which counts groups for keyed data. For a foreach backend
that forwards progress conditions, install progressr and use
`run_all_progress()`. The socket example above makes no assumption about
live progress from workers.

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
