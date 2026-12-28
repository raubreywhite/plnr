# ---- question | Your first plan in R

# ---- visits | Start with the visits
# install.packages("plnr")
library(plnr)
visits <- data.frame(
  age = c("0-17", "18+", "0-17", "18+"),
  visits_n = c(8, 15, 12, 18)
)
visits

# ---- plan | Give the data a name
p <- Plan$new()
p$add_data("visits", direct = visits)

# ---- children | Define the first group
p$add_argset("children", age = "0-17")
p$get_argset("children")

# ---- adults | Check both groups
p$add_argset("adults", age = "18+")
p$get_argsets_as_dt()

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

# ---- assign | Connect the function
p$apply_action_fn_to_all_argsets(
  fn = count_visits
)

# ---- one | Run one analysis
p$run_one("children")

# ---- all | Run the whole plan
results <- p$run_all()
results

# ---- table | Put names beside results
totals <- p$get_argsets_as_dt()
totals$visits_n <- unlist(results)
totals

# ---- exercise | Your turn
updated <- p$get_data()
updated$visits$visits_n[1] <- 9
revised <- p$run_all_with_data(updated)
totals$visits_n <- unlist(revised)
totals
