# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**plnr** is an R package that provides a framework for planning and executing analyses. The core concept is the `Plan` R6 class, which enables systematic execution of analyses with flexible data management, parameter sets (argsets), and parallel processing capabilities.

Key use cases:
- Run the same analysis function with different parameters across strata (locations, age groups, etc.)
- Execute multiple analysis functions on the same datasets
- Generate multiple tables/graphs systematically
- Create reproducible surveillance analyses

## Development Commands

### Standard R Package Operations

```r
# Load package functions during development
devtools::load_all(".")

# Generate roxygen2 documentation from R code comments
devtools::document()

# Basic package validation
devtools::check()

# REQUIRED: CRAN compliance check (always run before commits/PRs)
R CMD check . --as-cran

# Build package
devtools::build()

# Install package locally
devtools::install()
```

### Testing

```r
# Run all tests
devtools::test()

# Run specific test file
devtools::test_file("tests/testthat/test_InitialiseProject.R")

# Run tests with coverage
devtools::test_coverage()
```

### Documentation Website

```r
# Build pkgdown documentation site
pkgdown::build_site()

# Preview changes to articles before commit
pkgdown::build_articles()
```

## Architecture Overview

### Core Component: The Plan Class (R/plan.R)

The `Plan` R6 class is the centerpiece of the framework. Key methods:

**Data Management:**
- `add_data(name, fn = NULL, fn_name = NULL, direct = NULL)` - A data function without arguments loads once for the run. A data function with arguments without a default (other than `...`) is keyed: those argument names are argset fields, and the plan calls it once for each distinct set of values
- `get_data(index_analysis = NULL)` - Load every data source into a named list. A plan with keyed data needs `index_analysis`

**Parameter Definition:**
- `add_argset(name, ...)` - Add single parameter set
- `add_argset_from_df()` - Batch add from dataframe
- `add_argset_from_list()` - Batch add from list

**Analysis Definition:**
- `add_analysis(name, fn = NULL, fn_name = NULL, ...)` - Define single analysis
- `add_analysis_from_df()` - Batch from dataframe
- `add_analysis_from_list()` - Batch from list

**Execution:**
- `apply_action_fn_to_all_argsets(fn_name)` - Apply function to all parameter sets
- `apply_analysis_fn_to_all()` - Apply function to all analyses
- `run_one(name)` - Execute single analysis
- `run_all()` - Sequential execution
- `run_all_parallel()` - Parallel execution

**Debugging:**
- `get_analysis(name)` - Retrieve analysis object for inspection
- `get_argset(name)` - Retrieve parameter set for inspection

### Supporting Functions

- **R/expand_list.R** - List expansion helpers
- **R/get_anything.R** - Generic getter utility
- **R/is_run_directly.R** - Debug utility to detect direct vs. function execution
- **R/set_opts.R** - Global configuration options
- **R/0_env.R, R/1_config.R, R/2_onLoad.R, R/3_onAttach.R** - Package initialization

### Data and Examples

- **data/** - Pre-built example dataset (Norwegian COVID-19 cases by time and location)
- **data-raw/** - Scripts to regenerate example data
- **inst/extdata/** - Holds `tab_definitions.xlsx`. No code, test or article reads it

## Design Principles

### Action Function Signature
An action function MUST take the data first and the argset second. It MAY
take further arguments, which the run methods pass on from `...`:
```r
function(data, argset, ...) {
  # data: list of loaded datasets
  # argset: list of analysis-specific parameters
  # Return: results (any format)
}
```

### Separation of Concerns
- **Data loading:** Once for the run, or once for each set of key values for keyed data
- **Parameters:** Defined separately via `add_argset()`
- **Analysis:** The action function gets data and argset, and MAY take more arguments
- **Execution:** Plan orchestrates sequential or parallel runs

### Caching
`get_data()` adds `digest::digest()` hashes under `hash`, but plnr never reads
them. Every call of `get_data()` loads every data source. The only cache is the
keyed-data cache of one run: it lives in the run method's frame, keys on the
exact argset values (`key_of_value()` in `R/plan.R`), and drops a dataset after
the last analysis that needs it. The parallel paths run one task per connected
group of analyses (`keyed_groups()`): analyses that share a key in any keyed
source, so each key is computed in exactly one task.

## Package Dependencies

**Core Imports:**
- `data.table` - Efficient data manipulation
- `R6` - Object-oriented programming (Plan class)
- `foreach` - Parallel execution framework
- `digest` - The hashes that `get_data()` adds (plnr does not read them)
- `pbmcapply`, `progress`, `purrr`, `tidyr`, `uuid`, `utils`

**Suggests (optional):**
- `testthat` - Unit testing framework
- `doParallel`, `parallel` - The PSOCK test
- `progressr` - Progress reporting in `run_all()`
- The website uses knitr, rmarkdown, ggplot2 and csalert. See `Config/Needs/website`.

## Code Organization

- **roxygen2 documentation:** All .Rd files auto-generated from R code comments
- **Markdown support:** Uses roxygen2 8.1.1 (`Config/roxygen2/version`) with markdown = TRUE
- **Articles** MUST stay under `vignettes/articles/`. Publish them on pkgdown only. The package includes reference help and examples.
- **Tests:** Ten test files in `tests/testthat/`

### Documentation Standards

- Use roxygen2 markdown format (`#'` comments with `@family`, `@seealso`, `@examples`)
- Include runnable examples in `@examples` sections
- Document `@param`, `@return`, and side effects clearly
- Use sentence case for article titles.

## Pre-Commit Checklist

Before committing changes:

1. **Run CRAN compliance check** (non-negotiable):
   ```bash
   R CMD check . --as-cran
   ```

2. **Document code** if you modified any R functions:
   ```r
   devtools::document()
   ```

3. **Run tests**:
   ```r
   devtools::test()
   ```

4. **Remove non-portable files:**
   - Delete any `@eaDir/` directories (macOS metadata)
   - `.DS_Store` files should be in .gitignore

5. **Check version format** in DESCRIPTION:
   - Use YYYY.M.D format (e.g., 2026.8.6 for 6 August 2026). Remove leading
     zeroes from month and day. Do NOT write YY.M.D:
     `package_version("26.8.6") > package_version("2026.8.3")` is FALSE, so a
     two-digit year is a version DECREASE and R refuses the upgrade.

6. **Update NEWS.md** with version changes when updating DESCRIPTION version

## GitHub Actions CI/CD

The repository has two GitHub Actions workflows:

1. **check-and-pkgdown.yml** - Runs on push to main/develop, on PRs to main, and on manual dispatch
   - Calls `raubreywhite/rwtemplate/.github/workflows/r-package.yml` at a pinned SHA
   - Runs the `static-checks` lint gate
   - Validates with `R CMD check --no-manual --as-cran`, and fails on a NOTE
   - Builds the pkgdown site. On push to main, it deploys the site to the `gh-pages` branch

2. **rhub.yaml** - Manual R-hub testing (dispatch via GitHub Actions UI)
   - Tests on multiple platforms (Linux, Windows, macOS)

These workflows ensure CRAN compliance automatically.

## Documentation Website

The package website (https://www.rwhite.no/plnr/) is auto-generated by pkgdown from:
- roxygen2 function documentation
- Article files (R Markdown)
- index.md (the home page)
- Custom _pkgdown.yml configuration

After local changes, test with `pkgdown::build_site()` before pushing.

## Common Development Tasks

### Adding a New Analysis Function

1. Create function in `R/` directory following the standard signature:
   ```r
   #' Analysis function
   #' @param data list of datasets
   #' @param argset parameter set
   #' @examples
   #' \dontrun{
   #'   result <- analysis_fn(list(dataset=mtcars), list(param=1))
   #' }
   my_analysis_fn <- function(data, argset) {
     # implementation
   }
   ```

2. Document with roxygen2:
   ```r
   devtools::document()
   ```

3. Add test in `tests/testthat/`:
   ```r
   test_that("my_analysis_fn works", {
     # test code
   })
   ```

4. Update the articles when adding a public function.

### Running the example workflow

The README gives a quick example. These articles give more detail.
- `vignettes/articles/plnr.Rmd` - Concepts without code
- `vignettes/articles/tutorials.Rmd` - First plan and debugging
- `vignettes/articles/inputs.Rmd` - Data reuse and keys
- `vignettes/articles/adding_analyses.Rmd` - Combinations of arguments
- `vignettes/articles/parallel.Rmd` - Parallel runs

### Parallel execution considerations

- `run_all_parallel()` uses `pbmcapply::pbmclapply()`, not `foreach`
- `run_all()` uses `foreach` after `set_use_foreach(TRUE)`. With `NULL`, it uses `foreach` when more than one worker is registered and progressr is installed
- Progress reporting available via `progressr` package
- Test both sequential and parallel execution for new features

## Version Management

**Version Format:** YYYY.M.D (e.g., 2026.8.6 for 6 August 2026)

Do NOT write YY.M.D. `package_version("26.8.6") > package_version("2026.8.3")`
is FALSE, so a two-digit year is a version DECREASE and R refuses the upgrade.
A same-day re-release keeps the current version and appends to that NEWS
section, rather than bumping to a date that has not arrived.

When updating version in DESCRIPTION:
1. Update `Version:` field with YYYY.M.D format
2. Add entry to NEWS.md with:
   - Version number
   - Bug fixes (if any)
   - New features (if any)
   - Documentation updates (if any)

Example NEWS.md entry:
```markdown
# Version 2026.8.6

## New Features
* Added support for custom analysis naming conventions

## Bug Fixes
* Fixed `run_all()` returning `gc()` matrices with foreach
```

## CRAN Publishing Notes

This package is published on CRAN. Pre-submission requirements:

1. Pass `R CMD check . --as-cran` with 0 errors, 0 warnings
2. Remove platform-specific files (@eaDir/, .DS_Store)
3. Verify LICENSE year is current
4. Build the website and check that the source archive excludes articles.
5. Test across multiple platforms via R-hub if major changes
6. Update version and NEWS.md before submission

## Testing Notes

When adding significant features:
- Add comprehensive tests in `tests/testthat/test-*.R`
- Test both single and parallel execution modes
- Test with both data loading methods (`fn_name` and `direct`)

## Additional Resources

- Repository: https://github.com/raubreywhite/plnr
- Documentation: https://www.rwhite.no/plnr/
- CRAN: https://cran.r-project.org/package=plnr

## Licensing

This package is `MIT + file LICENSE`. Two files carry the licence and they MUST
agree with each other:

- `LICENSE` holds exactly two lines, `YEAR:` and `COPYRIGHT HOLDER:`. CRAN
  requires that shape for `MIT + file LICENSE`. Do not put the licence text there.
- `DESCRIPTION` `Authors@R` MUST name the same holder, with `role = "cph"`.

The copyright holder for this package is **Richard Aubrey White**.

**Check the year at the start of each calendar year, and whenever you edit
`DESCRIPTION`.** Nothing in `R CMD check` tests the copyright year, so a stale one
goes unnoticed indefinitely. A fleet sweep on 2026-08-06 found years of 2021, 2023
and 2025 still in place across 15 packages, and not one package declared a `cph`
role at all.

Check both in one step:

```r
readLines("LICENSE")
a <- unclass(eval(parse(text = read.dcf("DESCRIPTION")[1, "Authors@R"])))
Filter(function(p) "cph" %in% p$role, a)
```
