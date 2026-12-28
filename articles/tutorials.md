# Tutorials

**What you’ll learn** Build a plan that counts clinic visits by age
group. Correct one count and check which total changes.

**Functions** `Plan$new()`, `Plan$add_data()`, `Plan$add_argset()`,
`Plan$apply_action_fn_to_all_argsets()`, `Plan$run_one()`,
`Plan$run_all()`, `Plan$get_argsets_as_dt()`, `Plan$run_all_with_data()`

## Lesson 1. Your first plan in R

How many visits did children and adults make to a clinic? The fictional
data cover two days. A patient can visit more than once.

The plan uses the same function for both age groups. Check each total by
adding the counts for the two days.

[Download the R
script](https://raw.githubusercontent.com/raubreywhite/plnr/main/vignettes/articles/tutorial-01-first-plan.R)
or [view it on
GitHub](https://github.com/raubreywhite/plnr/blob/main/vignettes/articles/tutorial-01-first-plan.R).

### Set up the plan

Install plnr if needed. Run the script in order and stop at **Your
turn**. Each argument set selects one age group.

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

The children made 21 visits. The adult total stays at 33. Run
`p$run_all()` again to check the original counts.

See the [introduction](https://www.rwhite.no/plnr/articles/plnr.md), the
[Plan reference](https://www.rwhite.no/plnr/reference/Plan.md) and [how
to add
analyses](https://www.rwhite.no/plnr/articles/adding_analyses.md).
