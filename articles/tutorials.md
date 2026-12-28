# Your first plan in R

**What you’ll learn** Count clinic visits by age group and trace an
unexpected zero to the age label.

**Functions** `Plan$new()`, `Plan$add_data()`, `Plan$add_argset()`,
`Plan$apply_action_fn_to_all_argsets()`, `Plan$run_one()`,
`Plan$run_all()`, `Plan$get_argsets_as_dt()`, `Plan$get_data()`,
`Plan$get_argset()`, `Plan$get_analysis()`,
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

Counting visits for children is one **analysis**. Counting visits for
adults is another. Each analysis pairs a calculation (the **action
function**) with a set of arguments (the **argset**). Both analyses use
the same table and function. Only the age group differs.

The plan `p` stores the table and the instructions for both analyses.
First check the function directly, then run it through the plan. The
video uses an earlier version of the exercise. The script below corrects
the clinic record by day and age group.

[Download the R
script](https://raw.githubusercontent.com/raubreywhite/plnr/main/vignettes/articles/tutorial-01-first-plan.R)
or [view it on
GitHub](https://github.com/raubreywhite/plnr/blob/main/vignettes/articles/tutorial-01-first-plan.R).

### Set up the plan

Install plnr if needed. Run the script up to **Correct Monday’s count
for children**. The table uses `0-17` for children and `18+` for adults.
Each argset supplies one of those labels.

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

### Check the calculation

The plan holds the visits table and two argsets. It still needs a
function to select the records for each age group and sum the counts.

``` r
# ---- action | Write the calculation once
count_visits <- function(data, argset) {
  d <- data$visits
  keep <- d$age == argset$age
  return(sum(d$visits_n[keep]))
}
```

Test the function for children before assigning it to both groups.
`p$get_data()` supplies the table in a list called `data`. The argset
named `children` supplies the age label `0-17`. The first and third
records match, so the function should return 20.

``` r
# ---- inspect | Check the 20 visits by children
data <- p$get_data()
argset <- p$get_argset("children")
count_visits(data, argset)
```

    ## [1] 20

Assign the function to both groups. Check that the plan also returns 20
visits for children.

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

### Correct Monday’s count for children

The clinic recorded 9 visits by children on Monday. Correct that record
in `visits` and rebuild the plan. Which total changes?

Show the correction and the results

The age label alone selects both days. The day alone selects both age
groups. Together they identify the record, even if the order changes.

``` r
# ---- exercise | Correct Monday's count for children
monday <- visits$day == "Monday"
children <- visits$age == "0-17"
visits$visits_n[monday & children] <- 9
visits
```

    ##       day  age visits_n
    ## 1  Monday 0-17        9
    ## 2  Monday  18+       15
    ## 3 Tuesday 0-17       12
    ## 4 Tuesday  18+       18

``` r
# ---- rebuild | Run the plan with the corrected table
revised <- Plan$new()
revised$add_data("visits", direct = visits)
revised$add_argset("children", age = "0-17")
revised$add_argset("adults", age = "18+")
revised$apply_action_fn_to_all_argsets(fn = count_visits)
totals <- revised$get_argsets_as_dt()
totals$visits_n <- unlist(revised$run_all())
totals
```

    ##    name_analysis index_analysis    age visits_n
    ##           <char>          <int> <list>    <num>
    ## 1:      children              1   0-17       21
    ## 2:        adults              2    18+       33

The new plan uses the corrected table. The total for children rises from
20 to 21. The adult total stays at 33. The original plan `p` still holds
the table it received before the correction.

``` r
stopifnot(identical(unname(unlist(p$run_all())), c(20, 33)),
          identical(totals$visits_n, c(21, 33)))
```

## Debugging

A total of zero can mean that no records matched the age label. The
original plan `p` gives 20 visits for children. The following call uses
the same data and returns zero.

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

    ##       day  age visits_n
    ## 1  Monday 0-17        8
    ## 2  Monday  18+       15
    ## 3 Tuesday 0-17       12
    ## 4 Tuesday  18+       18

The stored argset uses `0-17`, which matches the table. To inspect the
selection line by line, put the console setup inside `count_visits()`.

``` r
count_visits <- function(data, argset) {
  if (plnr::is_run_directly()) {
    data <- p$get_data()
    argset <- p$get_argset("children")
  }
  d <- data$visits
  keep <- d$age == argset$age
  return(sum(d$visits_n[keep]))
}
```

At the R console, select the lines from `if` through `keep <-` and run
them together. At the top level,
[`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md)
returns true and the block loads the inputs for children. Leave
[`return()`](https://rdrr.io/r/base/function.html) inside the function.

``` r
d$visits_n[keep]
```

The selected counts are 8 and 12. Inside a function or a knitr chunk,
[`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md)
returns false. Call the function with both inputs there.

The plan still holds the original function. Register the new definition
and check both groups. If the console setup ran inside the function,
both groups would get the children’s total.

``` r
p$apply_action_fn_to_all_argsets(fn = count_visits)
checked <- p$run_all()
stopifnot(count_visits(p$get_data(), wrong) == 0,
          identical(unname(unlist(checked)), c(20, 33)))
unlist(checked)
```

    ## [1] 20 33

[Add an overall
total](https://www.rwhite.no/plnr/articles/adding_analyses.md) or [look
up a Plan method](https://www.rwhite.no/plnr/reference/Plan.md).
