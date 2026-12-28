# Replace deprecated calls

**What you’ll learn** Update an older plan and check that the
replacement gives the same total.

**Deprecated method** `Plan$apply_analysis_fn_to_all()`

## Give every argset the same function

Older scripts use `apply_analysis_fn_to_all()`. It issues a deprecation
warning. Replace the method name and keep the same function and
arguments.

``` r
library(plnr)
p <- Plan$new()
p$add_data("visits", direct = c(8, 12))
p$add_argset("children")
total <- function(data, argset) sum(data$visits)
```

The old call still runs in this version.

``` r
p$apply_analysis_fn_to_all(fn = total)
```

    ## Warning in p$apply_analysis_fn_to_all(fn = total): 'p$apply_analysis_fn_to_all' is deprecated.
    ## Use 'apply_action_fn_to_all_argsets' instead.
    ## See help("Deprecated")

``` r
before <- p$run_one("children")
```

Use this call in the updated script. Both runs should return 20 visits.

``` r
p$apply_action_fn_to_all_argsets(fn = total)
after <- p$run_one("children")
stopifnot(identical(before, after), after == 20)
after
```

    ## [1] 20
