#' Find an object by name
#'
#' `get_anything()` returns the object that a name refers to. [Plan] uses it to
#' find the function that `fn_name` names.
#'
#' `get_anything()` looks in this order and returns the first match:
#' 1. For `"pkg::name"`, the object that package `pkg` exports. It looks
#'    nowhere else.
#' 2. The environments from `envir` up to, but not including, the first global
#'    environment or package namespace above it.
#' 3. The global environment, then the search path.
#' 4. The plnr namespace, then the packages that plnr imports.
#'
#' @param x Character string. The name of the object.
#' @param envir The environment where step 2 starts. The default is the
#' environment that calls `get_anything()`.
#' @param mode The type of object to find, as in [base::get()]. [Plan] uses
#' `"function"`.
#' @return The object that `x` names. `get_anything()` stops with an error when
#' no object matches.
#' @examples
#' # Get a namespace-qualified object
#' head(plnr::get_anything("plnr::nor_covid19_cases_by_time_location"))
#'
#' # Get an object from the calling environment
#' f <- function() {
#'   x <- 1
#'   get_anything("x")
#' }
#' f()
#' @family plan helpers
#' @seealso [Introduction to plnr](https://www.rwhite.no/plnr/articles/plnr.html), whose "Function names" section shows how a
#' [Plan] uses `fn_name`.
#' @export
get_anything <- function(x, envir = parent.frame(), mode = "any") {
  if (length(grep("::", x)) > 0) {
    parts <- strsplit(x, "::")[[1]]
    return(getExportedValue(parts[1], parts[2]))
  }

  # Step 2: the local environments, nearest first.
  env <- find_local_env(x, envir, mode)
  if (!is.null(env)) {
    return(get(x, envir = env, mode = mode, inherits = FALSE))
  }

  # Step 3: the global environment and the search path.
  if (exists(x, envir = globalenv(), mode = mode)) {
    return(get(x, envir = globalenv(), mode = mode))
  }

  # Step 4: the plnr namespace and its imports.
  return(get(x, envir = asNamespace("plnr"), mode = mode))
}

# Step 2 of get_anything(): the first environment, from `envir` upwards, that
# holds `x`. The walk stops before the global environment, a namespace or the
# empty environment. It passes through attached package environments, as R's
# own lookup does. NULL when no environment on the walk holds `x`.
find_local_env <- function(x, envir, mode) {
  env <- envir
  while (
    !identical(env, globalenv()) &&
      !identical(env, emptyenv()) &&
      !isNamespace(env)
  ) {
    if (exists(x, envir = env, mode = mode, inherits = FALSE)) {
      return(env)
    }
    env <- parent.env(env)
  }
  return(NULL)
}
