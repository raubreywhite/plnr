# Case study: weekly surveillance over many registries

**What you’ll learn** Separate changes to registry files from changes to
the methods used in a weekly surveillance report.

The report published on 7 January counted 24 hospital admissions in the
first week of the year. On 21 January the count for that same week was
45. Both reports used the same definition of an admission.

These figures come from the synthetic hospital registry used throughout
this case study. The hospital records two dates. One tells us when the
patient arrived. The other tells us when the registry learned about the
admission.

| Report date | New reports for week 1 | Week 1 total known by then |
|-------------|-----------------------:|---------------------------:|
| 7 January   |                     24 |                         24 |
| 14 January  |                     18 |                         42 |
| 21 January  |                      3 |                         45 |

The extra 21 admissions belong to the first week. Assigning them to the
week when the report arrived would move admissions into later weeks and
distort the trend. Overwriting 24 with 45 would lose the information
needed to reproduce the first report.

## What each registry can tell us

The weekly report also covers consultations and laboratory tests. A
laboratory can report more positive tests simply because it performed
more tests. The hospital file contains admissions alone. A common
reporting system has to preserve that difference.

The Norwegian Institute of Public Health (NIPH/FHI) combines several
registries in its [weekly respiratory surveillance
reports](https://www.fhi.no/publ/statusrapporter/luftveisinfeksjoner/).
Each registry has its own reader. In this example, the registry team
maintains that reader in an R package.

A **reader** converts a registry’s own records to an agreed table. This
agreement is the **data contract**. It specifies what one record means,
which columns identify it and how to combine counts. The plan can then
use the same action function for every series.

| Registry | What arrives | What the report follows |
|----|----|----|
| General practice | Weekly counts by district | Consultations for influenza-like illness as a share of all consultations |
| Hospital | Individual admissions with registration dates | Number of severe respiratory admissions |
| Laboratory | Individual test results with reporting dates | Positive results as a share of tests for each virus |

For example, 10 positives among 100 tests and 20 among 200 both give 10%
positivity. A report of positive counts alone would suggest that the
measured quantity doubled. The denominator decides which interpretation
the data support.

## From one clinic to many series

In the [clinic
plan](https://www.rwhite.no/plnr/articles/plnr.html#what-a-plan-does),
an argset selected an age group. Here an argset selects a **series**,
such as national hospital admissions. It identifies the registry,
indicator, location, age group and sex.

The **data** contain the registry tables. The **action function**
selects the records for one series and estimates its trend. Each
analysis returns an estimate for one series. A new reporting date
updates the observations in a series. It does not create another
analysis.

Suppose a hospital starts sending district results alongside a national
total. Each district now needs an analysis of its own. Adding those
district counts to the national count would include the same admissions
twice. The series overlap even though their names differ.

## Responsibility for changes

1.  Hospital admissions
2.  Registry team reads the file
3.  Common format for all registries
4.  Surveillance team runs the plan with shared methods
5.  Tables, figures and weekly report

![](data:image/svg+xml;base64,PHN2ZyB2aWV3Ym94PSIwIDAgNjgwIDMyMCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsbGVkYnk9ImZsb3ctdGl0bGUiIHN0eWxlPSJ3aWR0aDogMTAwJTsgbWF4LXdpZHRoOiA2ODBweDsgaGVpZ2h0OiBhdXRvOyBkaXNwbGF5OiBibG9jazsgbWFyZ2luOiAwIGF1dG87IGZvbnQtZmFtaWx5OiBpbmhlcml0OyI+PHRpdGxlIGlkPSJmbG93LXRpdGxlIj4KRWFjaCByZWdpc3RyeSBoYXMgYSByZWdpc3RyeSBwYWNrYWdlLiBFdmVyeSByZWdpc3RyeSBwYWNrYWdlIHJldHVybnMgYQp0YWJsZSB0aGF0IGZvbGxvd3Mgb25lIGRhdGEgY29udHJhY3QuIFRoZSBwaXBlbGluZSByZWFkcyB0aGVzZSB0YWJsZXMKYW5kIHJ1bnMgdGhlIG1ldGhvZHMgcGFja2FnZXMgb24gZXZlcnkgaW5kaWNhdG9yLiBJdCBtYWtlcyB0aGUgdGFibGVzLAp0aGUgZmlndXJlcyBhbmQgdGhlIHdlZWtseSByZXBvcnQuCjwvdGl0bGU+CjxkZWZzPjxtYXJrZXIgaWQ9ImZhIiB2aWV3Ym94PSIwIDAgMTAgMTAiIHJlZng9IjkiIHJlZnk9IjUiIG1hcmtlcndpZHRoPSI2IiBtYXJrZXJoZWlnaHQ9IjYiIG9yaWVudD0iYXV0by1zdGFydC1yZXZlcnNlIj48cGF0aCBkPSJNMCwwIEwxMCw1IEwwLDEwIHoiIGZpbGw9ImN1cnJlbnRDb2xvciIgLz48L21hcmtlcj48L2RlZnM+PGcgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMSI+PGcgZmlsbD0iIzk5OTk5OSIgZmlsbC1vcGFjaXR5PSIwLjEyIj48cmVjdCB4PSIxMCIgeT0iMjAiIHdpZHRoPSIxMjUiIGhlaWdodD0iNDQiIHJ4PSI1IiAvPjxyZWN0IHg9IjEwIiB5PSI3NiIgd2lkdGg9IjEyNSIgaGVpZ2h0PSI0NCIgcng9IjUiIC8+PHJlY3QgeD0iMTAiIHk9IjEzMiIgd2lkdGg9IjEyNSIgaGVpZ2h0PSI0NCIgcng9IjUiIC8+PHJlY3QgeD0iMTAiIHk9IjE4OCIgd2lkdGg9IjEyNSIgaGVpZ2h0PSI0NCIgcng9IjUiIC8+PHJlY3QgeD0iNTc1IiB5PSIxMjUiIHdpZHRoPSI5NSIgaGVpZ2h0PSIxMDciIHJ4PSI1IiAvPjwvZz48ZyBmaWxsPSIjMjE2NmFjIiBmaWxsLW9wYWNpdHk9IjAuMiI+PHJlY3QgeD0iMTYwIiB5PSIyMCIgd2lkdGg9IjExMCIgaGVpZ2h0PSI0NCIgcng9IjUiIC8+PHJlY3QgeD0iMTYwIiB5PSI3NiIgd2lkdGg9IjExMCIgaGVpZ2h0PSI0NCIgcng9IjUiIC8+PHJlY3QgeD0iMTYwIiB5PSIxMzIiIHdpZHRoPSIxMTAiIGhlaWdodD0iNDQiIHJ4PSI1IiAvPjxyZWN0IHg9IjE2MCIgeT0iMTg4IiB3aWR0aD0iMTEwIiBoZWlnaHQ9IjQ0IiByeD0iNSIgLz48L2c+PHJlY3QgeD0iMjk1IiB5PSIyMCIgd2lkdGg9IjEwMCIgaGVpZ2h0PSIyMTIiIHJ4PSI1IiBmaWxsPSIjMjE2NmFjIiBmaWxsLW9wYWNpdHk9IjAuMDgiIHN0cm9rZS1kYXNoYXJyYXk9IjUgMyIgLz48cmVjdCB4PSI0MjAiIHk9IjIwIiB3aWR0aD0iMTMwIiBoZWlnaHQ9IjcwIiByeD0iNSIgZmlsbD0iI2UwODIxNCIgZmlsbC1vcGFjaXR5PSIwLjIiIC8+PHJlY3QgeD0iNDIwIiB5PSIxMjUiIHdpZHRoPSIxMzAiIGhlaWdodD0iMTA3IiByeD0iNSIgZmlsbD0iIzRkOTIyMSIgZmlsbC1vcGFjaXR5PSIwLjIiIC8+PC9nPjxnIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjEuNCIgZmlsbD0ibm9uZSIgbWFya2VyLWVuZD0idXJsKCNmYSkiPjxsaW5lIHgxPSIxMzUiIHkxPSI0MiIgeDI9IjE1OCIgeTI9IjQyIj48L2xpbmU+PGxpbmUgeDE9IjEzNSIgeTE9Ijk4IiB4Mj0iMTU4IiB5Mj0iOTgiPjwvbGluZT48bGluZSB4MT0iMTM1IiB5MT0iMTU0IiB4Mj0iMTU4IiB5Mj0iMTU0Ij48L2xpbmU+PGxpbmUgeDE9IjEzNSIgeTE9IjIxMCIgeDI9IjE1OCIgeTI9IjIxMCI+PC9saW5lPjxsaW5lIHgxPSIyNzAiIHkxPSI0MiIgeDI9IjI5MyIgeTI9IjQyIj48L2xpbmU+PGxpbmUgeDE9IjI3MCIgeTE9Ijk4IiB4Mj0iMjkzIiB5Mj0iOTgiPjwvbGluZT48bGluZSB4MT0iMjcwIiB5MT0iMTU0IiB4Mj0iMjkzIiB5Mj0iMTU0Ij48L2xpbmU+PGxpbmUgeDE9IjI3MCIgeTE9IjIxMCIgeDI9IjI5MyIgeTI9IjIxMCI+PC9saW5lPjxsaW5lIHgxPSIzOTUiIHkxPSIxNzgiIHgyPSI0MTgiIHkyPSIxNzgiPjwvbGluZT48bGluZSB4MT0iNDg1IiB5MT0iOTAiIHgyPSI0ODUiIHkyPSIxMjMiPjwvbGluZT48bGluZSB4MT0iNTUwIiB5MT0iMTc4IiB4Mj0iNTczIiB5Mj0iMTc4Ij48L2xpbmU+PC9nPjxnIGZpbGw9ImN1cnJlbnRDb2xvciIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIxMiI+PHRleHQgeD0iNzIiIHk9IjQ2Ij5HUMKgY29uc3VsdGF0aW9uczwvdGV4dD48dGV4dCB4PSI3MiIgeT0iMTAyIj5Ib3NwaXRhbMKgYWRtaXNzaW9uczwvdGV4dD48dGV4dCB4PSI3MiIgeT0iMTU4Ij5MYWJvcmF0b3J5wqB0ZXN0czwvdGV4dD48dGV4dCB4PSI3MiIgeT0iMjE0Ij5EZWF0aHM8L3RleHQ+PHRleHQgeD0iNzIiIHk9IjI1NiIgZm9udC1zaXplPSIxNCI+4oCmPC90ZXh0Pjx0ZXh0IHg9IjIxNSIgeT0iNDYiPnJlZ2lzdHJ5wqBwYWNrYWdlPC90ZXh0Pjx0ZXh0IHg9IjIxNSIgeT0iMTAyIj5yZWdpc3RyecKgcGFja2FnZTwvdGV4dD48dGV4dCB4PSIyMTUiIHk9IjE1OCI+cmVnaXN0cnnCoHBhY2thZ2U8L3RleHQ+PHRleHQgeD0iMjE1IiB5PSIyMTQiPnJlZ2lzdHJ5wqBwYWNrYWdlPC90ZXh0Pjx0ZXh0IHg9IjM0NSIgeT0iMTEyIiBmb250LXdlaWdodD0iYm9sZCIgZm9udC1zaXplPSIxMyI+T25lwqBkYXRhPC90ZXh0Pjx0ZXh0IHg9IjM0NSIgeT0iMTI4IiBmb250LXdlaWdodD0iYm9sZCIgZm9udC1zaXplPSIxMyI+Y29udHJhY3Q8L3RleHQ+PHRleHQgeD0iMzQ1IiB5PSIxNTAiIGZvbnQtc2l6ZT0iMTEiPmNoZWNrZWTCoG9uPC90ZXh0Pjx0ZXh0IHg9IjM0NSIgeT0iMTY0IiBmb250LXNpemU9IjExIj5ldmVyecKgbG9hZDwvdGV4dD48dGV4dCB4PSI0ODUiIHk9IjQ1IiBmb250LXdlaWdodD0iYm9sZCIgZm9udC1zaXplPSIxMyI+TWV0aG9kc8KgcGFja2FnZXM8L3RleHQ+PHRleHQgeD0iNDg1IiB5PSI2MyIgZm9udC1zaXplPSIxMSI+bm93Y2FzdGluZyzCoHRyZW5kcyw8L3RleHQ+PHRleHQgeD0iNDg1IiB5PSI3NyIgZm9udC1zaXplPSIxMSI+aW50ZW5zaXR5wqBsZXZlbHM8L3RleHQ+PHRleHQgeD0iNDg1IiB5PSIxNjUiIGZvbnQtd2VpZ2h0PSJib2xkIiBmb250LXNpemU9IjEzIj5UaGXCoHBpcGVsaW5lPC90ZXh0Pjx0ZXh0IHg9IjQ4NSIgeT0iMTgzIiBmb250LXNpemU9IjExIj5ldmVyecKgaW5kaWNhdG9yLDwvdGV4dD48dGV4dCB4PSI0ODUiIHk9IjE5NyIgZm9udC1zaXplPSIxMSI+ZXZlcnnCoGxvY2F0aW9uPC90ZXh0Pjx0ZXh0IHg9IjYyMiIgeT0iMTY1Ij5UYWJsZXMsPC90ZXh0Pjx0ZXh0IHg9IjYyMiIgeT0iMTgxIj5maWd1cmVzLDwvdGV4dD48dGV4dCB4PSI2MjIiIHk9IjE5NyI+d2Vla2x5wqByZXBvcnQ8L3RleHQ+PC9nPjxnIGZvbnQtc2l6ZT0iMTIiIGZpbGw9ImN1cnJlbnRDb2xvciI+PHJlY3QgeD0iMTAiIHk9IjI3MiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEyIiBmaWxsPSIjMjE2NmFjIiBmaWxsLW9wYWNpdHk9IjAuMzUiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAuNSIgLz48dGV4dCB4PSIyOCIgeT0iMjgyIj5MYXllcsKgMTrCoHJlZ2lzdHJ5wqBwYWNrYWdlcyzCoG93bmVkwqBiecKgZWFjaMKgcmVnaXN0cnnCoHRlYW08L3RleHQ+PHJlY3QgeD0iMTAiIHk9IjI5NCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjEyIiBmaWxsPSIjZTA4MjE0IiBmaWxsLW9wYWNpdHk9IjAuMzUiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAuNSIgLz48dGV4dCB4PSIyOCIgeT0iMzA0Ij5MYXllcsKgMjrCoG1ldGhvZHPCoHBhY2thZ2VzLMKgb3duZWTCoGJ5wqB0aGXCoG1ldGhvZHPCoHRlYW08L3RleHQ+PHJlY3QgeD0iMzgwIiB5PSIyNzIiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMiIgZmlsbD0iIzRkOTIyMSIgZmlsbC1vcGFjaXR5PSIwLjM1IiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIwLjUiIC8+PHRleHQgeD0iMzk4IiB5PSIyODIiPkxheWVywqAzOsKgdGhlwqBwaXBlbGluZSzCoG93bmVkwqBieTwvdGV4dD48dGV4dCB4PSIzOTgiIHk9IjI5OCI+dGhlwqBzdXJ2ZWlsbGFuY2XCoHRlYW08L3RleHQ+PC9nPjwvc3ZnPg==)

Each registry team supplies a table that follows the same data contract.

A hospital renames its admission date column. The hospital team changes
the reader and runs it on the same records under both column names. The
two converted tables should agree. Replacing the missing admission date
with the registration date would produce a valid date but assign some
admissions to the wrong week.

A useful test is an admission on Sunday 7 January that the registry
received on Monday 8 January. The reader should put it in week 1. A
report cut off on 7 January should exclude it. A later report should add
it to week 1.

The same division of work applies to other changes.

- The registry team adds a new source field to its reader and checks the
  [common
  format](https://www.rwhite.no/plnr/articles/case-study-contract.md).
- The methods team updates the trend calculation in
  [csalert](https://niphr.github.io/csalert/). The change applies to the
  series that use it.
- The surveillance team specifies which series to include in the plan
  and how to present the results.

### Investigate a revised result

A changed estimate can come from new records, a change to the method or
a change to the list of analyses. Keep the original extract, the
requests and the version of the calculation. Otherwise, rerunning
everything against the latest registry cannot distinguish these causes.

| Comparison | Hold fixed | What a difference tells you |
|----|----|----|
| Old and new extracts | Requests, method and random seed | A change in the records affects this estimate |
| Old and new methods | Extract, requests and random seed | The calculation changed the estimate on the same records |
| Old and new requests | Extract and method | The report includes a different set of series |

For the week 1 revision, compare the admission dates and registration
dates before changing the trend model. The 18 late reports in the second
batch and the three in the third account for the entire difference.

## In production at NIPH/FHI

The production system also uses outbreak notifications, sentinel
testing, laboratory-confirmed cases and deaths. Its inputs include
delimited text files, Excel workbooks and R data files.

Separate plans check data quality, estimate trends, produce tables and
save figures. A Quarto document renders the weekly report from the saved
tables.

Start with the [registry
contract](https://www.rwhite.no/plnr/articles/case-study-contract.md).
If you already know the format, [run the
pipeline](https://www.rwhite.no/plnr/articles/case-study-pipeline.md) on
the synthetic registries.
