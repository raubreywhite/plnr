draw_figure <- function(script, diagram = FALSE) {
  return(paste(c("<style>", readLines("figures/lesson.css"), "</style>",
      "<script>", "/*", readLines("figures/d3-selection.LICENSE"), "*/",
      readLines("figures/d3-selection.min.js"), "(() => {",
      readLines("figures/playback.js"),
      if (diagram) readLines("figures/diagrams.js"),
      unlist(lapply(script, readLines)), "})();",
      "</script>"), collapse = "\n"))
}
