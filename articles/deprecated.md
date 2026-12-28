# Replace deprecated calls

**What you’ll learn** Replace the deprecated method for assigning one
function to every argset.

**Deprecated method** `Plan$apply_analysis_fn_to_all()`

## Give every argset the same function

If `apply_analysis_fn_to_all()` issues a deprecation warning, replace it
with `apply_action_fn_to_all_argsets()`. Keep the same function and
arguments.

``` r
library(plnr)
p <- Plan$new()
p$add_data("visits", direct = c(8, 12))
p$add_argset("children")
total <- function(data, argset) sum(data$visits)
```

Run the old call to save the result for comparison.

``` r
p$apply_analysis_fn_to_all(fn = total)
```

    ## Warning in p$apply_analysis_fn_to_all(fn = total): 'p$apply_analysis_fn_to_all' is deprecated.
    ## Use 'apply_action_fn_to_all_argsets' instead.
    ## See help("Deprecated")

``` r
before <- p$run_one("children")
```

The replacement should give the same 20 visits.

``` r
p$apply_action_fn_to_all_argsets(fn = total)
after <- p$run_one("children")
stopifnot(identical(before, after), after == 20)
after
```

    ## [1] 20
