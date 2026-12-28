# Your first plan in R

**What you’ll learn** Build a plan that counts clinic visits by age
group. Correct one count and check which total changes.

**Functions** `Plan$new()`, `Plan$add_data()`, `Plan$add_argset()`,
`Plan$apply_action_fn_to_all_argsets()`, `Plan$run_one()`,
`Plan$run_all()`, `Plan$get_argsets_as_dt()`,
`Plan$run_all_with_data()`, `Plan$get_data()`, `Plan$get_argset()`,
`Plan$get_analysis()`,
[`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md)

## Count visits by age

How many visits did children and adults make to the clinic in the
[introduction](https://www.rwhite.no/plnr/articles/plnr.md)? The
fictional data cover two days. A patient can visit more than once.

The plan uses the same function for both age groups. Add the counts
before running the code. Which totals should you expect?

| Age group | Monday | Tuesday | Total |
|-----------|-------:|--------:|------:|
| Children  |      8 |      12 |    20 |
| Adults    |     15 |      18 |    33 |

[Download the R
script](https://raw.githubusercontent.com/raubreywhite/plnr/main/vignettes/articles/tutorial-01-first-plan.R)
or [view it on
GitHub](https://github.com/raubreywhite/plnr/blob/main/vignettes/articles/tutorial-01-first-plan.R).

### Set up the plan

Install plnr if needed. Run the script in order up to **Your turn**. The
table holds recorded visits. Each argument set selects one age group.
The plan connects both groups to one calculation.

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

### Check the calculation

The children made 8 visits on the first day and 12 on the second. Check
that the function and `run_one()` both return 20.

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

`run_all()` returns results in the order of the argument sets. Use that
order to match each total to its age group.

### Your turn

The clinic corrects the first count from 8 to 9. Which total changes?
Try the correction on a copy of the data. Keep the original plan.

Show the solution

``` r
# ---- exercise | Your turn
updated <- p$get_data()
updated$visits$visits_n[1] <- 9
revised <- p$run_all_with_data(updated)
totals$visits_n <- unlist(revised)
totals
```

    ##    name_analysis index_analysis    age visits_n
    ##           <char>          <int> <list>    <num>
    ## 1:      children              1   0-17       21
    ## 2:        adults              2    18+       33

The children made 21 visits. The adult total stays at 33. Did the
correction change the original plan?

``` r
original <- p$run_all()
stopifnot(identical(original, results),
          identical(unname(unlist(original)), c(20, 33)),
          identical(unname(unlist(revised)), c(21, 33)))
unlist(original)
```

    ## [1] 20 33

The original still gives 20 and 33. Only the copy changed.

## Debugging

A colleague gets zero visits for children. The table contains 8 and 12.
Before you change the calculation, check which records it selected.

Run the [clinic setup and calculation](#set-up-the-plan) first. Try your
colleague’s label with the original table.

``` r
wrong <- list(age = "Under 18")
count_visits(p$get_data(), wrong)
```

    ## [1] 0

R sums an empty selection to zero. Compare the label with the argset
stored for children and the values in the table.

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

The table uses `0-17`. The plan supplies that exact label. Check the
selection both inside a function and at the console.

When you run the body at the console,
[`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md)
returns true. The next lines load the example inputs. A function call
uses the inputs you supply.

``` r
inspect_visits <- function(data, argset) {
  if (plnr::is_run_directly()) {
    data <- p$get_data()
    argset <- p$get_argset("children")
  }
  d <- data$visits
  d[d$age == argset$age, ]
}
inspect_visits(p$get_data(), p$get_argset("children"))
```

    ##    age visits_n
    ## 1 0-17        8
    ## 3 0-17       12

Run the lines inside the outer braces at the console, starting with
`if`. Both routes select 8 and 12 visits. Inside a knitr chunk the
condition is false, so call the function there.

``` r
selected <- inspect_visits(p$get_data(), p$get_argset("children"))
stopifnot(count_visits(p$get_data(), wrong) == 0,
          identical(selected$visits_n, c(8, 12)), p$run_one("children") == 20)
```

What if the clinic asks for an overall total too? [Add another
calculation](https://www.rwhite.no/plnr/articles/adding_analyses.md) or
look up a method in the [Plan
reference](https://www.rwhite.no/plnr/reference/Plan.md).
