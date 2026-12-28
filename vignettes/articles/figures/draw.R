draw_figure <- function(script) {
  return(paste(c("<style>", readLines("figures/lesson.css"), "</style>",
      "<script>", "/*", readLines("figures/d3-selection.LICENSE"), "*/",
      readLines("figures/d3-selection.min.js"), readLines(script),
      "</script>"), collapse = "\n"))
}
