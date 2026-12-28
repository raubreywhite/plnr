# Find an article by function

Look up a method by the name after `$`. For example, look for
`Plan$run_one()` if your script uses `p$run_one()`.

Variants use the same approach. The linked article explains what changes
and checks each result.

Start with [why a plan
helps](https://www.rwhite.no/plnr/articles/plnr.md), then [build your
first plan in R](https://www.rwhite.no/plnr/articles/tutorials.md). For
an older script, see [deprecated
calls](https://www.rwhite.no/plnr/articles/deprecated.md).

| Function | Variants | Article |
|:---|:---|:---|
| [`expand_list()`](https://www.rwhite.no/plnr/reference/expand_list.md) |  | [Adding analyses to a plan](https://www.rwhite.no/plnr/articles/adding_analyses.html#every-combination) |
| [`get_anything()`](https://www.rwhite.no/plnr/reference/get_anything.md) |  | [Adding analyses to a plan](https://www.rwhite.no/plnr/articles/adding_analyses.html#function-names) |
| [`is_run_directly()`](https://www.rwhite.no/plnr/reference/is_run_directly.md) |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#debugging) |
| `Plan$add_analysis()` | `Plan$add_analysis_from_list()`, `Plan$add_analysis_from_df()` | [Adding analyses to a plan](https://www.rwhite.no/plnr/articles/adding_analyses.html#when-you-already-know-the-function) |
| `Plan$add_argset_from_df()` |  | [Adding analyses to a plan](https://www.rwhite.no/plnr/articles/adding_analyses.html#selected-combinations) |
| `Plan$add_argset_from_df()` |  | [Case study, part 2: one pipeline over every registry](https://www.rwhite.no/plnr/articles/case-study-pipeline.html#derive-the-analyses-from-the-extract) |
| `Plan$add_argset_from_list()` |  | [Adding analyses to a plan](https://www.rwhite.no/plnr/articles/adding_analyses.html#every-combination) |
| `Plan$add_argset()` |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#set-up-the-plan) |
| `Plan$add_data()` |  | [Case study, part 2: one pipeline over every registry](https://www.rwhite.no/plnr/articles/case-study-pipeline.html#load-each-registry-once) |
| `Plan$add_data()` |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#set-up-the-plan) |
| `Plan$apply_action_fn_to_all_argsets()` |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#check-the-calculation) |
| `Plan$clone()` |  | [Running analyses in parallel](https://www.rwhite.no/plnr/articles/parallel.html#socket-workers-with-foreach) |
| `Plan$get_analysis()` |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#debugging) |
| `Plan$get_argset()` |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#debugging) |
| `Plan$get_argsets_as_dt()` |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#set-up-the-plan) |
| `Plan$get_data()` |  | [Case study, part 2: one pipeline over every registry](https://www.rwhite.no/plnr/articles/case-study-pipeline.html#derive-the-analyses-from-the-extract) |
| `Plan$get_data()` |  | [Which analyses can share data?](https://www.rwhite.no/plnr/articles/inputs.html#keep-the-data-you-checked) |
| `Plan$get_data()` |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#debugging) |
| `Plan$new()` |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#set-up-the-plan) |
| `Plan$run_all_parallel()` |  | [Running analyses in parallel](https://www.rwhite.no/plnr/articles/parallel.html#forked-processes) |
| `Plan$run_all_progress()` |  | [Running analyses in parallel](https://www.rwhite.no/plnr/articles/parallel.html#progress) |
| `Plan$run_all_with_data()` |  | [Case study, part 2: one pipeline over every registry](https://www.rwhite.no/plnr/articles/case-study-pipeline.html#one-action-function) |
| `Plan$run_all_with_data()` | `Plan$run_one_with_data()` | [Which analyses can share data?](https://www.rwhite.no/plnr/articles/inputs.html#keep-the-data-you-checked) |
| `Plan$run_all_with_data()` |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#your-turn) |
| `Plan$run_all()` |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#check-the-calculation) |
| `Plan$run_one()` |  | [Your first plan in R](https://www.rwhite.no/plnr/articles/tutorials.html#check-the-calculation) |
| `Plan$set_progress()` | `Plan$set_progressor()` | [Running analyses in parallel](https://www.rwhite.no/plnr/articles/parallel.html#choose-where-to-show-progress) |
| `Plan$set_use_foreach()` |  | [Running analyses in parallel](https://www.rwhite.no/plnr/articles/parallel.html#socket-workers-with-foreach) |
| `Plan$set_verbose()` |  | [Running analyses in parallel](https://www.rwhite.no/plnr/articles/parallel.html#progress) |
| `Plan$x_length()` |  | [Adding analyses to a plan](https://www.rwhite.no/plnr/articles/adding_analyses.html#every-combination) |
| `Plan$x_seq_along()` |  | [Adding analyses to a plan](https://www.rwhite.no/plnr/articles/adding_analyses.html#every-combination) |
| [`set_opts()`](https://www.rwhite.no/plnr/reference/set_opts.md) |  | [Running analyses in parallel](https://www.rwhite.no/plnr/articles/parallel.html#choose-where-to-show-progress) |

The [function reference](https://www.rwhite.no/plnr/reference/index.md)
also lists the example and test functions.
