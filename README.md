# plnr <a href="https://www.rwhite.no/plnr/"><img src="man/figures/logo.png" align="right" width="120" /></a>

[![CRAN status](https://www.r-pkg.org/badges/version/plnr)](https://cran.r-project.org/package=plnr)
[![CRAN downloads](https://cranlogs.r-pkg.org/badges/plnr)](https://cran.r-project.org/package=plnr)

[plnr](https://www.rwhite.no/plnr/) runs many analyses on the same data. You add the data and the analyses to a plan, and the plan runs them. Use it to apply one method across strata such as locations or age groups, or across exposures and outcomes. Use it also to make the tables and figures of a report.

## Installation

```r
install.packages("plnr")
```

## Quick start

```r
library(plnr)

# An action function takes the data and one argset
total_deaths <- function(data, argset) {
  d <- data$deaths
  return(sum(d$deaths[d$year <= argset$year_max]))
}

p <- Plan$new()
p$add_data(
  name = "deaths",
  direct = data.frame(year = 2001:2004, deaths = c(10, 12, 9, 15))
)
p$add_argset(name = "to_2002", year_max = 2002)
p$add_argset(name = "to_2004", year_max = 2004)
p$apply_action_fn_to_all_argsets(fn_name = "total_deaths")

p$run_one("to_2002")
#> [1] 22

results <- p$run_all()
unlist(results)
#> [1] 22 46
```

## Which function do I want?

| To | Use |
|---|---|
| Start a plan | `Plan$new()` |
| Add a dataset | `p$add_data()` |
| Add argsets | `p$add_argset()`, `p$add_argset_from_list()`, `p$add_argset_from_df()` |
| Make argsets from every combination of values | `expand_list()` |
| Give every argset the same action function | `p$apply_action_fn_to_all_argsets()` |
| Add analyses that have their own action function | `p$add_analysis()`, `p$add_analysis_from_list()`, `p$add_analysis_from_df()` |
| Run analyses | `p$run_one()`, `p$run_all()` |
| Develop an action function | `p$get_data()`, `p$get_argset()`, `is_run_directly()` |

## Learn more

Open the [article index](https://www.rwhite.no/plnr/articles/index.html) and choose **Find an article by function**.

- [Introduction](https://www.rwhite.no/plnr/articles/plnr.html) explains when to use a plan and how it works.
- [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html) counts clinic visits and checks a wrong total.
- [Adding analyses](https://www.rwhite.no/plnr/articles/adding_analyses.html) combines calculations and selects the requested results.
- The [article index](https://www.rwhite.no/plnr/articles/index.html) includes guides to sharing data and running analyses in parallel.
- [Surveillance pipeline](https://www.rwhite.no/plnr/articles/case-study-pipeline.html) with synthetic registry data.
- [Reference](https://www.rwhite.no/plnr/reference/index.html) lists every function.

## Check article coverage

Publish all teaching material on pkgdown. Keep articles and their files in `vignettes/articles/`. The source package excludes this directory.

Give each teaching article a short learning goal in `learn`. List the functions it teaches in `teaches`. Use `Plan$method` for a method and `[]` for an article that explains a concept without teaching a function.

Use `sections` on longer pages to link the index to the relevant headings. Map each heading ID to the functions it teaches. List each main function once.

Group related calls under the main function in `variants`. Explain the difference and check the result of each call in the same article.

```yaml
teaches: [Plan$add_analysis]
sections:
  when-you-already-know-the-function: [Plan$add_analysis]
variants:
  Plan$add_analysis: [Plan$add_analysis_from_list, Plan$add_analysis_from_df]
```

Every supported function MUST appear in a visible R example in an article that lists it. The index uses these lists. A call in setup code alone does not qualify.

Use the roxygen family `example and test functions` for reference helpers. Document calls to `.Deprecated()` and their replacements in the migration guide in `vignettes/articles/deprecated.Rmd`.

Install the current checkout and build the site. Run `Rscript pkgdown/check-articles.R` from the package root. CI runs this check before publication.
