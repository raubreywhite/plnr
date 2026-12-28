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
    meta
  })
}

article_links <- function(articles) {
  format_calls <- function(x) paste(sprintf("`%s()`", x), collapse = ", ")
  groups <- lapply(names(articles), function(id) {
    meta <- articles[[id]]
    if (!length(meta$teaches)) return(NULL)
    variants <- vapply(meta$teaches, function(fn) format_calls(meta$variants[[fn]]), character(1))
    data.frame(
      Function = sprintf("`%s()`", meta$teaches),
      Variants = unname(variants),
      Article = sprintf("[%s](%s.html)", meta$title, id)
    )
  })
  links <- do.call(rbind, groups)
  links[order(links$Function), ]
}
