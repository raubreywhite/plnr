# The lookup and the CI check read the same declarations.
article_metadata <- function(root) {
  files <- list.files(root, pattern = "[.]Rmd$", recursive = TRUE, full.names = TRUE)
  names(files) <- tools::file_path_sans_ext(basename(files))
  files <- files[names(files) != "functions"]
  lapply(files, function(path) {
    meta <- rmarkdown::yaml_front_matter(path)
    if (!isTRUE(nzchar(trimws(meta$learn))) || !"teaches" %in% names(meta) || anyDuplicated(c(meta$teaches, unlist(meta$variants)))) {
      stop(path, " needs a learning goal and a list of distinct functions")
    }
    if (length(meta$variants) && (is.null(names(meta$variants)) || !all(names(meta$variants) %in% meta$teaches))) {
      stop(path, " must group each variant under a function taught in the same article")
    }
    topics <- unlist(meta$sections, use.names = FALSE)
    if (length(topics) && (anyDuplicated(topics) || !setequal(topics, meta$teaches))) {
      stop(path, " needs one section per function in teaches")
    }
    meta
  })
}

article_links <- function(articles) {
  format_calls <- function(x) paste(sprintf("`%s()`", x), collapse = ", ")
  groups <- lapply(names(articles), function(id) {
    meta <- articles[[id]]
    if (!length(meta$teaches)) return(NULL)
    variants <- vapply(meta$teaches, function(fn) format_calls(meta$variants[[fn]]), character(1))
    target <- rep(paste0(id, ".html"), length(meta$teaches))
    for (section in names(meta$sections)) {
      at <- meta$teaches %in% meta$sections[[section]]
      target[at] <- paste0(target[at], "#", section)
    }
    data.frame(
      Function = sprintf("`%s()`", meta$teaches),
      Variants = unname(variants),
      Article = sprintf("[%s](%s)", meta$title, target)
    )
  })
  links <- do.call(rbind, groups)
  links[order(links$Function), ]
}
