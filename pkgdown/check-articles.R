# Run from the package root after installing this checkout and building the articles.
source("pkgdown/articles.R")

public_functions <- function() {
  methods <- plnr::Plan$public_methods
  names(methods) <- paste0("Plan$", sub("^initialize$", "new", names(methods)))
  exports <- getNamespaceExports("plnr")
  helpers <- Filter(is.function, mget(exports, envir = asNamespace("plnr"), inherits = FALSE))
  c(methods, helpers)
}

example_helpers <- function() {
  tags <- function(page, tag) {
    unlist(Filter(function(x) identical(attr(x, "Rd_tag"), tag), page))
  }
  pages <- Filter(function(page) {
    "example and test functions" %in% tags(page, "\\concept")
  }, tools::Rd_db("plnr"))
  unname(unlist(lapply(pages, tags, tag = "\\alias")))
}

# Follow direct assignments from Plan$new() and clones in the displayed R code.
calls <- function(blocks) {
  plans <- character()
  method <- function(fn) {
    if (!is.call(fn) || !identical(fn[[1]], quote(`$`))) return(NULL)
    target <- fn[[2]]
    if (identical(target, quote(Plan)) || identical(target, quote(plnr::Plan))) {
      if (identical(fn[[3]], quote(new))) return("Plan$new")
    } else if (is.symbol(target) && as.character(target) %in% plans) {
      return(paste0("Plan$", fn[[3]]))
    }
    NULL
  }
  visit <- function(x) {
    if (!is.call(x)) return(NULL)
    fn <- x[[1]]
    if (is.symbol(fn) && as.character(fn) %in% c("quote", "substitute", "expression")) return(NULL)
    if (is.symbol(fn) && as.character(fn) %in% c("<-", "=") && is.symbol(x[[2]])) {
      lhs <- as.character(x[[2]])
      rhs <- x[[3]]
      found <- visit(rhs)
      is_plan <- is.call(rhs) && any(method(rhs[[1]]) %in% c("Plan$new", "Plan$clone"))
      plans <<- setdiff(plans, lhs)
      if (is_plan) {
        plans <<- c(plans, lhs)
      }
      return(found)
    }
    name <- method(fn)
    if (is.symbol(fn)) name <- as.character(fn)
    if (is.call(fn) && identical(fn[[1]], quote(`::`)) && identical(fn[[2]], quote(plnr))) {
      name <- as.character(fn[[3]])
    }
    c(name, unlist(lapply(as.list(x)[-1], visit)))
  }
  # Track plan names across chunks, but keep the calls in their original sections.
  lapply(xml2::xml_text(blocks), function(code) {
    return(unique(unlist(lapply(as.list(parse(text = code)), visit))))
  })
}

check_articles <- function(site) {
  api <- public_functions()
  old <- names(Filter(function(fn) ".Deprecated" %in% all.names(body(fn)), api))
  helpers <- intersect(names(api), example_helpers())
  supported <- setdiff(names(api), c(helpers, old))
  articles <- article_metadata("vignettes")
  taught <- character()
  errors <- character()
  for (id in names(articles)) {
    meta <- articles[[id]]
    declared <- c(unlist(meta$teaches), unlist(meta$variants))
    page <- xml2::read_html(file.path(site, "articles", paste0(id, ".html")))
    blocks <- xml2::xml_find_all(page, "//main//pre[contains(@class, 'sourceCode') and contains(@class, ' r')]")
    by_block <- calls(blocks)
    found <- unique(unlist(by_block))
    for (key in names(meta$sections)) {
      heading <- xml2::xml_find_first(page, sprintf("//main//*[self::h2 or self::h3 or self::h4][@id='%s']", key))
      if (inherits(heading, "xml_missing")) {
        errors <- c(errors, paste(id, "missing section", key))
        next
      }
      section <- xml2::xml_parent(heading)
      inside <- xml2::xml_path(blocks) %in% xml2::xml_path(xml2::xml_find_all(section, ".//pre"))
      main <- meta$sections[[key]]
      required <- c(main, unlist(meta$variants[main]))
      missing_here <- setdiff(required, unlist(by_block[inside]))
      if (length(missing_here)) {
        errors <- c(errors, paste0(id, "#", key, " lacks calls to ", toString(missing_here)))
      }
    }
    goal <- xml2::xml_text(xml2::xml_find_first(page, "//main//p[normalize-space(strong)='What you’ll learn']"))
    if (!isTRUE(grepl(meta$learn, gsub("[[:space:]]+", " ", goal), fixed = TRUE))) {
      errors <- c(errors, paste(id, "learning goal missing from the page"))
    }
    labels <- xml2::xml_find_all(page, "//main//p[normalize-space(strong)='Functions' or normalize-space(strong)='Deprecated method']/code")
    variants <- xml2::xml_find_all(page, "//main//p[normalize-space(strong)='Related variants']/code")
    if (!setequal(xml2::xml_text(labels), sprintf("%s()", unlist(meta$teaches))) ||
        !setequal(xml2::xml_text(variants), sprintf("%s()", unlist(meta$variants)))) {
      errors <- c(errors, paste(id, "function summary differs from metadata"))
    }
    allowed <- if (id == "deprecated") old else supported
    bad <- setdiff(declared, intersect(found, allowed))
    if (length(bad)) errors <- c(errors, paste(id, "invalid or missing calls", toString(bad)))
    if (id != "deprecated") taught <- union(taught, intersect(declared, found))
  }
  missing <- setdiff(supported, taught)
  cat("Supported functions with article examples", length(intersect(taught, supported)), "of", length(supported), "\n")
  cat("Reference only", toString(helpers), "\nDeprecated", toString(old), "\n")
  if (length(missing)) errors <- c(errors, paste("Missing article examples", toString(missing)))
  if (!setequal(old, unlist(articles$deprecated$teaches))) errors <- c(errors, "Update the deprecated article")
  if (length(errors)) stop(paste(errors, collapse = "\n"), call. = FALSE)
}

check_articles("docs")
