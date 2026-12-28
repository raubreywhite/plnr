# Your first plan in R

**What you’ll learn** Count clinic visits by age group and trace an
unexpected zero to the age label.

**Functions** `Plan$new()`, `Plan$add_data()`, `Plan$add_argset()`,
`Plan$apply_action_fn_to_all_argsets()`, `Plan$run_one()`,
`Plan$run_all()`, `Plan$get_argsets_as_dt()`, `Plan$get_data()`,
`Plan$get_argset()`, `Plan$get_analysis()`,
[`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md)

## Count visits by age

Start with the original [clinic
data](https://www.rwhite.no/plnr/articles/plnr.html#which-input-changed),
before any corrections. The clinic recorded 53 visits over two days. A
patient can visit more than once, so these counts cannot tell us how
many patients came.

Use the totals in the last column to check the results from R.

| Age group | Monday | Tuesday | Total |
|-----------|-------:|--------:|------:|
| Children  |      8 |      12 |    20 |
| Adults    |     15 |      18 |    33 |

**Table 1.** Visits to the clinic over two days

How does the plan know which counts to add? Compare the two
[analyses](https://www.rwhite.no/plnr/articles/plnr.html#which-input-changed).

| Part of the analysis | Children                                | Adults        |
|----------------------|-----------------------------------------|---------------|
| Name in the plan     | `children`                              | `adults`      |
| Data                 | Visits on both days                     | Same table    |
| Argset               | Age `0-17`                              | Age `18+`     |
| Action function      | Select the age group and add its counts | Same function |
| Result               | 8 + 12 = 20                             | 15 + 18 = 33  |

**Table 2.** Inputs and results for each age group

In R, `sum` on the whole column would give 53. The report needs two
subtotals. Write the selection and sum once, then give the plan a list
of groups. You can check the selection on one group before using it for
both.

The video uses an earlier version of the exercise. The script below
corrects the clinic record by day and age group.

[Download the R
script](https://raw.githubusercontent.com/raubreywhite/plnr/main/vignettes/articles/tutorial-01-first-plan.R)
or [view it on
GitHub](https://github.com/raubreywhite/plnr/blob/main/vignettes/articles/tutorial-01-first-plan.R).

### Set up the plan

Install plnr if needed. The examples below follow the downloaded script.
Run them in order in a fresh session.

Each record gives the count for one age group on one day. Monday appears
twice. Filtering on Monday alone would combine children and adults.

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

Create a plan called `p`. The table already exists, so pass it directly.
The name `"visits"` is the name the action function will use to find the
table inside `data`.

``` r
# ---- plan | Give the data a name
p <- Plan$new()
p$add_data("visits", direct = visits)
```

The analysis name lets you ask the plan for `children`. The age value
lets the function find `0-17` in the table. Using `children` as the age
value would select nothing.

``` r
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

The printed age column shows which label each analysis will use. A
spelling error here will affect every record the function compares with
that label.

The function will receive the table inside `data` and the age label
inside `argset`. For children, the comparison should give
`TRUE, FALSE, TRUE, FALSE` in the original order. The expression using
`keep` selects those two counts. Summing `keep` itself would count the
matching days.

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

A direct call checks the arithmetic. It cannot tell you whether the plan
has the correct function. Assign `count_visits` to both groups and run
the analysis named `children` through the plan. The answer should still
be 20.

Pass the name `count_visits` without parentheses. The plan needs the
function so it can call it later with each group’s inputs.

``` r
# ---- assign | Connect the function
p$apply_action_fn_to_all_argsets(
  fn = count_visits
)

# ---- one | Run one analysis
p$run_one("children")
```

    ## [1] 20

### Match each result to a group

`run_all()` returns a list in plan order. Each calculation here returns
one number, so [`unlist()`](https://rdrr.io/r/base/unlist.html) gives
one value per analysis. Attach those values to the argsets before
sorting the report. Sorting just the group names would give the
children’s total to adults.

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

Check both the individual results and the sum. The two groups cover all
records without overlap. Their total must equal the sum of the original
counts.

``` r
by_group <- setNames(totals$visits_n, totals$name_analysis)
stopifnot(by_group[["children"]] == 20, by_group[["adults"]] == 33,
          sum(by_group) == sum(visits$visits_n))
```

Swapping the labels would pass the last check. The first two checks
catch that mistake.

### Correct Tuesday’s count for adults

The clinic recorded 19 adult visits on Tuesday. The table shows 18.
Select the record by day and age, correct it in `visits` and rebuild the
plan. Predict both totals before running the plan.

Show the correction and the results

The age label alone selects both days. The day alone selects both age
groups. Together they identify the record, even if the order changes.

``` r
# ---- exercise | Correct Tuesday's count for adults
tuesday <- visits$day == "Tuesday"
adults <- visits$age == "18+"
visits$visits_n[tuesday & adults] <- 19
visits
```

    ##       day  age visits_n
    ## 1  Monday 0-17        8
    ## 2  Monday  18+       15
    ## 3 Tuesday 0-17       12
    ## 4 Tuesday  18+       19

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
    ## 1:      children              1   0-17       20
    ## 2:        adults              2    18+       34

The adult total rises from 33 to 34. The children’s total stays at 20.
The original plan `p` still holds the table it received before the
correction.

``` r
stopifnot(identical(unname(unlist(p$run_all())), c(20, 33)),
          identical(totals$name_analysis, c("children", "adults")),
          identical(totals$visits_n, c(20, 34)))
```

## Debugging

A total of zero can mean that no records matched the age label. The
original plan `p` gives 20 visits for children. The following call uses
the same data and returns zero.

**Figure 1.** How the age label selects records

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

Both calls show `age = "0-17"`, which matches the table.
`get_analysis()` adds `index_analysis` to its copy of the argset. It
records the name or position you used to request the analysis.

To inspect the selection line by line, put the console setup inside
`count_visits()`.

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

The selected counts are 8 and 12. The comparison with `Under 18`
selected no records. The stored argset selected both days. Inside a
function or a knitr chunk,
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

### A missing day can look like a real total

A file that lacks Tuesday’s count for children will still give a number.
Compare that with a file where the clinic explicitly reported zero
visits on Tuesday. Use the original plan’s table for both comparisons.

``` r
original <- p$get_data()$visits
target <- original$day == "Tuesday" & original$age == "0-17"
incomplete <- original[!target, ]
zero <- original
zero$visits_n[target] <- 0
observed_totals <- vapply(list(incomplete = incomplete, zero = zero), function(records) {
  count_visits(list(visits = records), p$get_argset("children"))
}, numeric(1))
stopifnot(all(observed_totals == 8))
observed_totals
```

    ## incomplete       zero 
    ##          8          8

Both totals are 8. Only the second file accounts for both days. The
clinic expects one observation for every combination of day and age.
Check that agreement before you interpret the sum.

``` r
complete <- function(records) {
  observed <- table(factor(records$day, c("Monday", "Tuesday")),
                    factor(records$age, c("0-17", "18+")))
  return(all(observed == 1L) && sum(observed) == nrow(records))
}
stopifnot(!complete(incomplete), complete(zero), complete(original))
```

This check concerns the presence of the records. It cannot establish
whether the clinic entered the correct counts. If the file is
incomplete, ask for the missing observation before reporting a two-day
total.

[Add an overall
total](https://www.rwhite.no/plnr/articles/adding_analyses.md) or [look
up a Plan method](https://www.rwhite.no/plnr/reference/Plan.md).
