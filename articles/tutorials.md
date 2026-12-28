# Your first plan in R

**What you’ll learn** Count clinic visits by age group and trace an
unexpected zero to the age label.

**Functions** `Plan$new()`, `Plan$add_data()`, `Plan$add_argset()`,
`Plan$apply_action_fn_to_all_argsets()`, `Plan$run_one()`,
`Plan$run_all()`, `Plan$get_argsets_as_dt()`,
`Plan$run_all_with_data()`, `Plan$get_data()`, `Plan$get_argset()`,
`Plan$get_analysis()`,
[`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md)

## Count visits by age

The
[clinic](https://www.rwhite.no/plnr/articles/plnr.html#one-table-two-age-groups)
recorded 53 visits over two days. A patient can visit more than once, so
these counts cannot tell us how many patients came.

Use the totals in the last column to check the results from R.

| Age group | Monday | Tuesday | Total |
|-----------|-------:|--------:|------:|
| Children  |      8 |      12 |    20 |
| Adults    |     15 |      18 |    33 |

[Download the R
script](https://raw.githubusercontent.com/raubreywhite/plnr/main/vignettes/articles/tutorial-01-first-plan.R)
or [view it on
GitHub](https://github.com/raubreywhite/plnr/blob/main/vignettes/articles/tutorial-01-first-plan.R).

### Set up the plan

Install plnr if needed. Run the script up to **Your turn**. The table
uses `0-17` for children and `18+` for adults. Each argset supplies one
of those labels.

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

The function selects the records with the requested age label and sums
their counts. For children, a direct call and `run_one()` should both
return 20.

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

The clinic counted 9 visits by children on Monday. Correct the first
count in a copy of the data. Run both analyses on the copy and check
that the original plan still gives 20 and 33.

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

The revised totals are 21 visits by children and 33 by adults. Run the
original plan again.

``` r
original <- p$run_all()
stopifnot(identical(original, results),
          identical(unname(unlist(original)), c(20, 33)),
          identical(unname(unlist(revised)), c(21, 33)))
unlist(original)
```

    ## [1] 20 33

The original plan still uses the table supplied to `add_data()`.

## Debugging

A total of zero can mean that no records matched the age label. The
clinic recorded 20 visits by children, but the following call returns
zero.

Run the [clinic setup and calculation](#set-up-the-plan) first. Then try
the label `Under 18`.

``` r
wrong <- list(age = "Under 18")
count_visits(p$get_data(), wrong)
```

    ## [1] 0

R returns zero for the sum of an empty numeric vector. Compare
`Under 18` with the stored argset and the labels in the data.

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

The argset for children uses `0-17`, which matches the table. To inspect
the records in the console, run the selection separately from the sum.

The same lines can run at the console or inside a function. At the
console,
[`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md)
returns true and the next two lines load the inputs for children. Inside
the function, R uses the arguments you pass.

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

[Add an overall
total](https://www.rwhite.no/plnr/articles/adding_analyses.md) or [look
up a Plan method](https://www.rwhite.no/plnr/reference/Plan.md).
