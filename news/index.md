# Changelog

## Version 2026.12.29

### Documentation

- Embedded the narrated introduction to plnr.
- Numbered and named the figures and tables in each article.
- Placed the clinic diagram directly below the explanation of its two
  branches.
- Named the synthetic districts North, South and West.
- Traced changes through registry readers, methods and the reporting
  plan. Showed how each sample supplies both outcomes.
- Paired definitions with examples and introduced calculations with
  diagrams and tables.
- Checked each function example in the section linked from the index.
- Checked reporting weeks before estimating trends and distinguished
  missing reports from confirmed zeros.
- Revised the clinic exercise, weekly peak checks, data reuse examples,
  parallel guide and migration example.
- Added figures for age labels, weekly peaks, shared tables, testing and
  late reports.
- Animated the regional reports through West’s arrival and South’s
  correction. Added step titles and a countdown to the introduction.
- Traced a correction through the clinic plan.
- Compared missing and zero counts, checked simulation inputs and traced
  late reports through the surveillance examples.
- Kept console debugging inside the action function.
- Revised the article examples and added interactive figures for
  regional counts, reporting delays and parallel tasks.
- Made the introduction conceptual. Moved the R examples to the clinic
  and combinations articles and a new article on data reuse.
- Linked the function index to article sections. Added an interactive
  parallel example and checks for the surveillance examples.
- Moved the introduction to pkgdown. The package kept its reference help
  and examples.
- Added learning goals, a function index and a migration guide. CI
  checked the examples against the public functions.
- Clarified how to check visit totals, compare parallel runs and
  interpret reporting dates.
- Embedded the video for the first lesson on the tutorials page.

## Version 2026.12.28

### Documentation

- Added a tutorial and a downloadable R script for counting clinic
  visits by age group.

## Version 2026.12.27

### Documentation

- Revised the installed introduction and moved the worked examples to
  the website.
- Added a guide to parallel runs with forked processes and socket
  workers.
- Combined the surveillance methods and pipeline articles. The example
  reused one extract, preserved strata, checked denominators and
  labelled each estimate with its week.

## Version 2026.11.19

### Behaviour changes

- `run_all()` and `run_all_with_data()` call `gc(FALSE)` after an
  analysis again. They call it only when 1 second of elapsed time passed
  since the last plnr collection in that R process. `run_all_parallel()`
  does the same with keyed data, and does not collect without it. The
  first check in a process only records the time. Each foreach or forked
  worker keeps its own time, so each worker throttles itself.
- Version 2026.11.18 never called
  [`gc()`](https://rdrr.io/r/base/gc.html). Its NEWS said that R
  collects when it needs memory. cs9 runs long sequential plans under a
  memory limit and relied on a collection inside each plan, so plnr
  collects again.
- One call takes about 46 ms, so the calls take at most about 5% of the
  run time. On one machine with R 4.6.0, data.table and ggplot2, 2,000
  trivial analyses took 0.019 s in `run_all()`. They took 0.016 s in
  2026.11.18 and 92 s in 2026.11.17. With keyed data of 200 keys, they
  took 0.13 s, against 0.12 s and 95 s.
- Short plans keep the peak memory of 2026.11.18. 200 analyses that each
  copy a 16 MB column ran for 2.2 s, with a peak vector memory of 108 Mb
  that [`gc()`](https://rdrr.io/r/base/gc.html) reports. In 2026.11.17
  the peak was 62 Mb.
- A sequential plan of 60 analyses that each run 0.5 s and hold 200 MB
  took 31.8 s, with a peak of 367 Mb. With no collection it took 30.3 s
  and 318 Mb. With a collection after each analysis it took 33.0 s and
  353 Mb. In this case, a collection inside the plan did not lower the
  peak.
- An object that an analysis drops is finalized at the next collection,
  by R or by plnr. An analysis that leaves a connection open for a
  finalizer to close MUST close it itself, for example with
  [`on.exit()`](https://rdrr.io/r/base/on.exit.html).

### Documentation

- New case study on the website: one surveillance pipeline over many
  registries, in an overview and three articles. They cover a data
  contract for each registry, the methods in an analysis package
  (csalert), and one plnr plan over every indicator. The overview
  describes the same structure in production at the Norwegian Institute
  of Public Health/Folkehelseinstituttet (NIPH/FHI). The articles run on
  synthetic data.

## Version 2026.11.18

### Performance

- plnr no longer calls [`gc()`](https://rdrr.io/r/base/gc.html) after
  each analysis. One call took about 45 ms. On one machine with R 4.6.0,
  data.table and ggplot2, 2,000 trivial analyses took 0.016 s in
  `run_all()`, against 92 s before. With keyed data of 200 keys, they
  took 0.11 s, against 95 s.
- Peak memory can be higher, because R now collects only when it needs
  memory. Each of 200 analyses copied a 16 MB column of one 2e6-row
  data.table. The peak vector memory that
  [`gc()`](https://rdrr.io/r/base/gc.html) reports rose from 62 Mb to
  108 Mb.
- Finalizers run later for the same reason. An analysis that leaves a
  connection open for a finalizer to close MUST close it itself, for
  example with [`on.exit()`](https://rdrr.io/r/base/on.exit.html).

## Version 2026.11.17

### New features

- A data function MAY have key fields: its arguments without a default,
  other than `...`. `run_all()` and `run_all_parallel()` call it once
  for each distinct set of values of these argset fields.
  [`?Plan`](https://www.rwhite.no/plnr/reference/Plan.md) gives the
  rules.
- `get_data()` gains `index_analysis`, and returns the data of that
  analysis.

### Behaviour changes

- A data function with only defaulted arguments or `...` runs as before,
  once, with no arguments.
- A data function with an argument without a default, such as
  `function(x) x`, failed before, if it used the argument. One that did
  not use it, such as `function(x) 1`, ran. That function is now keyed:
  the run stops if an argset has no field `x`, and `get_data()` needs an
  analysis. A scan of cs9, cs9example, norsyss.cs9 and the analysis
  projects found no data function with arguments.

## Version 2026.11.16

### Breaking changes

- `create_rmarkdown()` and `try_again()` are removed. No known project
  calls them. The project that `create_rmarkdown()` wrote did not run:
  its `run.R` stopped with “object ‘table_death’ of mode ‘function’ was
  not found”. To keep either function, stay on plnr 2026.9.24. plnr no
  longer imports fs, glue, stats or usethis.

## Version 2026.9.24

### Bug fixes

- `run_all()` with foreach returned a
  [`gc()`](https://rdrr.io/r/base/gc.html) matrix for every analysis. It
  now returns what each action function returns.
- A `fn_name` now resolves first in the local environment where it
  resolved when you added it, then in the global environment and on the
  search path, and last in plnr. A plnr function no longer wins over
  your function of the same name. The plan stores only that local
  environment.
  [`get_anything()`](https://www.rwhite.no/plnr/reference/get_anything.md)
  gains `envir` and `mode`.
- The vignettes now knit with `rmarkdown::render(envir = new.env())`.
  They failed with `object 'fn_fig_1' not found`.
- `progress` is now in Imports. The default verbose path of `run_all()`
  called it without declaring it.
- `.plnr.options = list(chunk_size = n)` now reaches foreach. It no
  longer reaches the action function.
- `add_argset()` and `add_analysis()` no longer copy the whole list of
  analyses on every call.
- `create_rmarkdown()` now ends every file that it writes with a
  newline.
- `run_all()` with foreach on a PSOCK cluster, such as one from
  doParallel, failed with `object 'private' not found`. The foreach call
  now exports what the workers need.

### Behaviour changes

- `add_argset_from_df()` and `add_analysis_from_df()` with zero rows add
  nothing. They failed, and left an analysis named `NA`.
- `get_argsets_as_dt()` reads the element `argset` exactly. An element
  named `argsets` no longer counts as the argset.
- With `use_foreach = NULL` and one registered worker, `run_all()` no
  longer loads the progressr namespace.
- Errors that plnr raises itself, such as “Both fn and fn_name are
  NULL”, carry no call. The messages are unchanged.
- `try_again()` evaluates `verbose` only when it reports.
  `try_again(1, verbose = stop("forced"))` now returns `TRUE`. It
  failed.
- Without progressr, `run_all()` with foreach and `verbose = TRUE` runs
  without a progress bar. It failed. `run_all_progress()` without
  progressr now stops with a message that names the package.

### Checks

- The code passes the static-checks lint gate again. It had failed since
  2026-08-26, so pkgdown had not deployed since 2026.8.21.
- `R/plan.R` is exempt from two lint rules, `cyclocomp_linter` and
  `vector_logic_linter`, because their fixes change behaviour.

### Documentation

- The help pages, both vignettes, `README.md`, `index.md` and the
  `DESCRIPTION` text follow ASD-STE100.
- No page claims hash-based caching. `get_data()` computes digests but
  plnr never reads them.
- The help pages now say that `...` goes to the action function, and
  give the true return values.

## Version 2026.9.23

CRAN release: 2026-09-23

- This CRAN release carries the `Plan$add_analysis_from_list()` fix from
  2026.8.3 ([\#1](https://github.com/raubreywhite/plnr/issues/1)). CRAN
  version 2025.11.22 does not have it.
- `DESCRIPTION` now declares `R (>= 4.1.0)`, because the code uses the
  base pipe `|>`.

## Version 2026.8.21

- The package drops `magrittr`. Every `%>%` is now the base pipe `|>`,
  and `magrittr` is gone from `DESCRIPTION`.
- The rewrite is a relocation, not an edit. Each `%>%` call was
  transformed the way R’s parser transforms `|>`, and the resulting tree
  was required to match the tree parsed from the rewritten file. A file
  whose trees disagreed was left untouched and converted by hand
  instead.

## Version 2026.8.6

### Licensing

- `DESCRIPTION` `Authors@R` now declares **Richard Aubrey White** as the
  copyright holder, with `role = "cph"`. It declared none at all, and
  neither did any other package in the fleet. Nothing in `R CMD check`
  reports that.
- The copyright year is now 2026. It read 2025.
- `CLAUDE.md` now carries a Licensing section, so the year gets checked
  rather than silently ageing.

### Corrections

- `try_again()` was titled “Retry code execution with exponential
  backoff”. It does not implement exponential backoff. The delay is
  `stats::runif(1, delay_seconds_min, delay_seconds_max)`, drawn afresh
  before every retry from fixed bounds that the loop never reassigns, so
  it does not grow with the attempt number. The title now names the real
  behaviour, and the description says what the delay is and what it is
  not. No code changed, and the arguments and their defaults are
  untouched.

- Prose only. This release rewrites the roxygen documentation, both
  vignettes, `README.md`, `index.md` and `NEWS.md` to ASD-STE100
  (Simplified Technical English). The R sources are semantically
  identical to the previous release.

- No claim changed. The sweep found documented claims that the code does
  not support. It left every one of those claims in place, and reported
  it.

- The rewrite splits long sentences, prefers the active voice, and uses
  one term for each concept. It also uses the RFC-2119 keywords MUST and
  MAY in the
  [`test_action_fn()`](https://www.rwhite.no/plnr/reference/test_action_fn.md)
  `@seealso`, which states the action-function contract.

## Version 2026.8.3

- This release is mostly documentation and roxygen comments. It also
  carries two bug fixes that do change behavior: `create_rmarkdown()`
  and `Plan$add_analysis_from_list()`. The entries below describe both.
  Apart from those two fixes, the R sources are semantically identical
  to the previous release.
- `@seealso` added to all ten exported functions. Eight point at the
  vignette that covers them. No vignette covers
  [`set_opts()`](https://www.rwhite.no/plnr/reference/set_opts.md) or
  `try_again()`, and the text of those two says so.
- `@family example and test functions` added to
  [`example_action_fn()`](https://www.rwhite.no/plnr/reference/example_action_fn.md),
  [`test_action_fn()`](https://www.rwhite.no/plnr/reference/test_action_fn.md)
  and
  [`example_data_fn_nor_covid19_cases_by_time_location()`](https://www.rwhite.no/plnr/reference/example_data_fn_nor_covid19_cases_by_time_location.md).
- Runnable examples added to
  [`example_data_fn_nor_covid19_cases_by_time_location()`](https://www.rwhite.no/plnr/reference/example_data_fn_nor_covid19_cases_by_time_location.md)
  and
  [`test_action_fn()`](https://www.rwhite.no/plnr/reference/test_action_fn.md),
  which previously had none.
- `try_again()` examples taken out of `\dontrun{}`. They now run, and
  show a retry that fails once and succeeds on the second attempt.
- `create_rmarkdown()` examples moved from `\dontrun{}` to
  `\donttest{}`, so `R CMD check` runs them.
- Fixed `create_rmarkdown()`, which evaluated `{lubridate::today()}`
  while it generated `run.R`, instead of writing the brace out
  literally. The brace was not escaped, so glue resolved it at
  generation time. That had two consequences. Every generated project
  carried a frozen date, not one that evaluates when the user runs it.
  `create_rmarkdown()` also silently needed lubridate, which plnr does
  not depend on. Both consequences are gone.
- `index.md` and `Rplots.pdf` added to `.Rbuildignore`, so `R CMD build`
  no longer ships the pkgdown home page source in the tarball.
- Fixed `Plan$add_analysis_from_list()`. It decided whether to apply the
  method-level `fn_name` by reading `names(df)`. `df` is not a parameter
  of that method, and the method does not define it. The lookup
  therefore escaped to whatever `df` the search path offered, normally
  [`stats::df`](https://rdrr.io/r/stats/Fdist.html), the F-distribution
  density. `names(stats::df)` is `NULL`, so the guard always passed and
  the mistake stayed invisible. The method now reads `names(argset)`.
  That is what the line above it builds, and what the sibling
  `add_analysis_from_df()` guards on. The fix has two consequences. An
  argset that carries its own `fn_name` keeps it, instead of losing it
  to a silent overwrite, which matches `add_analysis_from_df()`. The
  method also no longer fails when `stats` is not attached, which is how
  `R CMD check` loads a package in its minimal-namespace tests.
  `tests/testthat/test-add-analysis-from-list.R` covers the fix.

## Version 2025.11.22

CRAN release: 2025-11-22

- Replaced
  [`purrr::cross`](https://purrr.tidyverse.org/reference/cross.html)
  with
  [`tidyr::expand_grid()`](https://tidyr.tidyverse.org/reference/expand_grid.html).

## Version 2025.3.19

- Improvements to roxygen2 documentation across all R files:
  - Restructured the Plan class documentation and made the explanations
    clearer
  - Added detailed parameter descriptions and examples to the method
    documentation
  - Added documentation for the internal functions
  - Added documentation for the utility functions
    [`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md),
    [`get_anything()`](https://www.rwhite.no/plnr/reference/get_anything.md)
    and
    [`expand_list()`](https://www.rwhite.no/plnr/reference/expand_list.md)
  - Added detailed examples and usage patterns for all functions
  - Made all the documentation clearer and more consistent

## Version 2024.1.18

- Created the `plan$run_all_parallel()` public method.

## Version 2022.6.8

CRAN release: 2022-06-09

- Created the `plan$set_use_foreach()` public method.

## Version 2022.6.7

- CRAN submission.
- Additional documentation.
- Moved some plan public fields into private.

## Version 2022.5.27

- Added a new vignette that explains how to add analyses to a plan.

## Version 2022.4.6

- Added hash functions to `get_data()`.

## Version 2021.6.9

- Added `easy_split()`.

## Version 2020.5.11

- `fn_name` can now take `package::function_name` arguments.

## Version 2020.5.4

- Created the
  [`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md)
  function. It shows the user whether their code runs directly, or from
  within a function.

## Version 2020.4.3

- Created the
  [`set_opts()`](https://www.rwhite.no/plnr/reference/set_opts.md)
  function. It sets `force_verbose` package wide.

## Version 2020.2.20

- Created the `create_rmarkdown()` skeleton.

## Version 2020.1.28

- Added the `parallel_possible` variable for a new Plan.
