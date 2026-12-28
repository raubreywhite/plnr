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

**Table 1.** Week 1 admissions by reporting date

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

| Term | Meaning | Hospital example |
|----|----|----|
| Reader | Converts the source records into counts | Groups admissions by district, admission week and reporting date |
| Data contract | Defines the fields and what each count represents | Each batch contains only newly reported admissions |
| Series | Observations of one indicator for a particular population over time | National admissions for severe respiratory infection |

**Table 2.** How registry records become a series

| Registry | What arrives | What the report follows |
|----|----|----|
| General practice | Weekly counts by district | Consultations for influenza-like illness as a share of all consultations |
| Hospital | Individual admissions with registration dates | Number of severe respiratory admissions |
| Laboratory | Individual test results with reporting dates | Positive results as a share of tests for each virus |

**Table 3.** What each registry measures

The laboratory reported twice as many positive tests in the second week.
Did the share of positive tests rise?

**Figure 1.** Positive results as a share of all tests

![](data:image/svg+xml;base64,PHN2ZyB2aWV3Ym94PSIwIDAgMzQ2IDE5MyIgd2lkdGg9IjEwMCUiIHJvbGU9ImltZyIgYXJpYS1sYWJlbGxlZGJ5PSJ0ZXN0cy10aXRsZSB0ZXN0cy1kZXNjIiBzdHlsZT0iZm9udDoxNXB4IHZhcigtLWJzLWJvZHktZm9udC1mYW1pbHkpO2ZpbGw6Y3VycmVudENvbG9yO3RleHQtYW5jaG9yOm1pZGRsZSI+PHRpdGxlIGlkPSJ0ZXN0cy10aXRsZSI+ClRoZSBzaGFyZSBvZiBwb3NpdGl2ZSB0ZXN0cyBzdGF5ZWQgYXQgMTAlCjwvdGl0bGU+CjxkZXNjIGlkPSJ0ZXN0cy1kZXNjIj5XZWVrIDEgaGFkIDEwIHBvc2l0aXZlIHRlc3RzIG91dCBvZiAxMDAuIFdlZWsgMgpoYWQgMjAgb3V0IG9mIDIwMC4gRWFjaCBjb2x1bW4gcmVwcmVzZW50cyB0ZW4gdGVzdHMsIG9uZSBvZiB0aGVtCnBvc2l0aXZlLjwvZGVzYz48ZGVmcz48cGF0dGVybiBpZD0idGVzdHMtbmVnYXRpdmUiIHBhdHRlcm51bml0cz0idXNlclNwYWNlT25Vc2UiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCI+PGNpcmNsZSBjeD0iNSIgY3k9IjUiIHI9IjMuMyIgZmlsbD0iI2FkYzZjMSI+PC9jaXJjbGU+PC9wYXR0ZXJuPjxwYXR0ZXJuIGlkPSJ0ZXN0cy1wb3NpdGl2ZSIgcGF0dGVybnVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIj48cmVjdCB4PSIxIiB5PSIxIiB3aWR0aD0iOCIgaGVpZ2h0PSI4IiByeD0iMSIgZmlsbD0iIzk4NDEyMSIgLz48L3BhdHRlcm4+PGcgaWQ9Imh1bmRyZWQtdGVzdHMiPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAiIGZpbGw9InVybCgjdGVzdHMtcG9zaXRpdmUpIiAvPjxyZWN0IHk9IjEwIiB3aWR0aD0iMTAwIiBoZWlnaHQ9IjkwIiBmaWxsPSJ1cmwoI3Rlc3RzLW5lZ2F0aXZlKSIgLz48L2c+PC9kZWZzPjx0ZXh0IHg9IjU4IiB5PSIxOCI+V2VlayAxPC90ZXh0Pjx0ZXh0IHg9IjIzOCIgeT0iMTgiPldlZWsKMjwvdGV4dD48dXNlIGhyZWY9IiNodW5kcmVkLXRlc3RzIiB4PSI4IiB5PSIzMiIgLz48dXNlIGhyZWY9IiNodW5kcmVkLXRlc3RzIiB4PSIxMzgiIHk9IjMyIiAvPjx1c2UgaHJlZj0iI2h1bmRyZWQtdGVzdHMiIHg9IjIzOCIgeT0iMzIiIC8+PHRleHQgeD0iNTgiIHk9IjE1NSI+MTAgb2YgMTAwPC90ZXh0Pjx0ZXh0IHg9IjIzOCIgeT0iMTU1Ij4yMCBvZgoyMDA8L3RleHQ+PGcgZmlsbD0iIzIzNjE1ZSIgZm9udC13ZWlnaHQ9ImJvbGQiIGZvbnQtc2l6ZT0iMjEiPjx0ZXh0IHg9IjU4IiB5PSIxODMiPjEwJTwvdGV4dD48dGV4dCB4PSIyMzgiIHk9IjE4MyI+MTAlPC90ZXh0PjwvZz48L3N2Zz4=)

Each square represents a positive result. Each circle represents a
negative result.

The laboratory also ran twice as many tests. A plan that kept only
positive results would lose the denominator needed to calculate the
share.

## From one clinic to many series

In the [clinic
plan](https://www.rwhite.no/plnr/articles/plnr.html#what-a-plan-does),
an argset selected an age group. Here it selects a series by registry,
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

The admissions estimate changed between reports. Did the hospital send
different data, did the method change, or did the report include
different districts?

**Figure 2.** Who changes the reader, method or plan

![](data:image/svg+xml;base64,PHN2ZyB2aWV3Ym94PSIwIDAgNjgwIDMyMCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsbGVkYnk9ImZsb3ctdGl0bGUiIHN0eWxlPSJ3aWR0aDogMTAwJTsgbWF4LXdpZHRoOiA2ODBweDsgaGVpZ2h0OiBhdXRvOyBkaXNwbGF5OiBibG9jazsgbWFyZ2luOiAwIGF1dG87IGZvbnQtZmFtaWx5OiBpbmhlcml0OyI+PHRpdGxlIGlkPSJmbG93LXRpdGxlIj4KRWFjaCByZWdpc3RyeSBoYXMgYSByZWdpc3RyeSBwYWNrYWdlLiBFdmVyeSByZWdpc3RyeSBwYWNrYWdlIHJldHVybnMgYQp0YWJsZSB0aGF0IGZvbGxvd3Mgb25lIGRhdGEgY29udHJhY3QuIFRoZSBwaXBlbGluZSByZWFkcyB0aGVzZSB0YWJsZXMKYW5kIHJ1bnMgdGhlIG1ldGhvZHMgcGFja2FnZXMgb24gZWFjaCBhdmFpbGFibGUgc2VyaWVzLiBJdCBtYWtlcyB0aGUKdGFibGVzLCB0aGUgZmlndXJlcyBhbmQgdGhlIHdlZWtseSByZXBvcnQuCjwvdGl0bGU+CjxkZWZzPjxtYXJrZXIgaWQ9ImZhIiB2aWV3Ym94PSIwIDAgMTAgMTAiIHJlZng9IjkiIHJlZnk9IjUiIG1hcmtlcndpZHRoPSI2IiBtYXJrZXJoZWlnaHQ9IjYiIG9yaWVudD0iYXV0by1zdGFydC1yZXZlcnNlIj48cGF0aCBkPSJNMCwwIEwxMCw1IEwwLDEwIHoiIGZpbGw9ImN1cnJlbnRDb2xvciIgLz48L21hcmtlcj48L2RlZnM+PGcgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMSI+PGcgZmlsbD0iIzk5OTk5OSIgZmlsbC1vcGFjaXR5PSIwLjEyIj48cmVjdCB4PSIxMCIgeT0iMjAiIHdpZHRoPSIxMjUiIGhlaWdodD0iNDQiIHJ4PSI1IiAvPjxyZWN0IHg9IjEwIiB5PSI3NiIgd2lkdGg9IjEyNSIgaGVpZ2h0PSI0NCIgcng9IjUiIC8+PHJlY3QgeD0iMTAiIHk9IjEzMiIgd2lkdGg9IjEyNSIgaGVpZ2h0PSI0NCIgcng9IjUiIC8+PHJlY3QgeD0iMTAiIHk9IjE4OCIgd2lkdGg9IjEyNSIgaGVpZ2h0PSI0NCIgcng9IjUiIC8+PHJlY3QgeD0iNTc1IiB5PSIxMjUiIHdpZHRoPSI5NSIgaGVpZ2h0PSIxMDciIHJ4PSI1IiAvPjwvZz48ZyBmaWxsPSIjMjE2NmFjIiBmaWxsLW9wYWNpdHk9IjAuMiI+PHJlY3QgeD0iMTYwIiB5PSIyMCIgd2lkdGg9IjExMCIgaGVpZ2h0PSI0NCIgcng9IjUiIC8+PHJlY3QgeD0iMTYwIiB5PSI3NiIgd2lkdGg9IjExMCIgaGVpZ2h0PSI0NCIgcng9IjUiIC8+PHJlY3QgeD0iMTYwIiB5PSIxMzIiIHdpZHRoPSIxMTAiIGhlaWdodD0iNDQiIHJ4PSI1IiAvPjxyZWN0IHg9IjE2MCIgeT0iMTg4IiB3aWR0aD0iMTEwIiBoZWlnaHQ9IjQ0IiByeD0iNSIgLz48L2c+PHJlY3QgeD0iMjk1IiB5PSIyMCIgd2lkdGg9IjEwMCIgaGVpZ2h0PSIyMTIiIHJ4PSI1IiBmaWxsPSIjMjE2NmFjIiBmaWxsLW9wYWNpdHk9IjAuMDgiIHN0cm9rZS1kYXNoYXJyYXk9IjUgMyIgLz48cmVjdCB4PSI0MjAiIHk9IjIwIiB3aWR0aD0iMTMwIiBoZWlnaHQ9IjcwIiByeD0iNSIgZmlsbD0iI2UwODIxNCIgZmlsbC1vcGFjaXR5PSIwLjIiIC8+PHJlY3QgeD0iNDIwIiB5PSIxMjUiIHdpZHRoPSIxMzAiIGhlaWdodD0iMTA3IiByeD0iNSIgZmlsbD0iIzRkOTIyMSIgZmlsbC1vcGFjaXR5PSIwLjIiIC8+PC9nPjxnIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjEuNCIgZmlsbD0ibm9uZSIgbWFya2VyLWVuZD0idXJsKCNmYSkiPjxsaW5lIHgxPSIxMzUiIHkxPSI0MiIgeDI9IjE1OCIgeTI9IjQyIj48L2xpbmU+PGxpbmUgeDE9IjEzNSIgeTE9Ijk4IiB4Mj0iMTU4IiB5Mj0iOTgiPjwvbGluZT48bGluZSB4MT0iMTM1IiB5MT0iMTU0IiB4Mj0iMTU4IiB5Mj0iMTU0Ij48L2xpbmU+PGxpbmUgeDE9IjEzNSIgeTE9IjIxMCIgeDI9IjE1OCIgeTI9IjIxMCI+PC9saW5lPjxsaW5lIHgxPSIyNzAiIHkxPSI0MiIgeDI9IjI5MyIgeTI9IjQyIj48L2xpbmU+PGxpbmUgeDE9IjI3MCIgeTE9Ijk4IiB4Mj0iMjkzIiB5Mj0iOTgiPjwvbGluZT48bGluZSB4MT0iMjcwIiB5MT0iMTU0IiB4Mj0iMjkzIiB5Mj0iMTU0Ij48L2xpbmU+PGxpbmUgeDE9IjI3MCIgeTE9IjIxMCIgeDI9IjI5MyIgeTI9IjIxMCI+PC9saW5lPjxsaW5lIHgxPSIzOTUiIHkxPSIxNzgiIHgyPSI0MTgiIHkyPSIxNzgiPjwvbGluZT48bGluZSB4MT0iNDg1IiB5MT0iOTAiIHgyPSI0ODUiIHkyPSIxMjMiPjwvbGluZT48bGluZSB4MT0iNTUwIiB5MT0iMTc4IiB4Mj0iNTczIiB5Mj0iMTc4Ij48L2xpbmU+PC9nPjxnIGZpbGw9ImN1cnJlbnRDb2xvciIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIxMiI+PHRleHQgeD0iNzIiIHk9IjQ2Ij5HUMKgY29uc3VsdGF0aW9uczwvdGV4dD48dGV4dCB4PSI3MiIgeT0iMTAyIj5Ib3NwaXRhbMKgYWRtaXNzaW9uczwvdGV4dD48dGV4dCB4PSI3MiIgeT0iMTU4Ij5MYWJvcmF0b3J5wqB0ZXN0czwvdGV4dD48dGV4dCB4PSI3MiIgeT0iMjE0Ij5EZWF0aHM8L3RleHQ+PHRleHQgeD0iNzIiIHk9IjI1NiIgZm9udC1zaXplPSIxNCI+4oCmPC90ZXh0Pjx0ZXh0IHg9IjIxNSIgeT0iNDYiPnJlZ2lzdHJ5wqBwYWNrYWdlPC90ZXh0Pjx0ZXh0IHg9IjIxNSIgeT0iMTAyIj5yZWdpc3RyecKgcGFja2FnZTwvdGV4dD48dGV4dCB4PSIyMTUiIHk9IjE1OCI+cmVnaXN0cnnCoHBhY2thZ2U8L3RleHQ+PHRleHQgeD0iMjE1IiB5PSIyMTQiPnJlZ2lzdHJ5wqBwYWNrYWdlPC90ZXh0Pjx0ZXh0IHg9IjM0NSIgeT0iMTEyIiBmb250LXdlaWdodD0iYm9sZCIgZm9udC1zaXplPSIxMyI+T25lwqBkYXRhPC90ZXh0Pjx0ZXh0IHg9IjM0NSIgeT0iMTI4IiBmb250LXdlaWdodD0iYm9sZCIgZm9udC1zaXplPSIxMyI+Y29udHJhY3Q8L3RleHQ+PHRleHQgeD0iMzQ1IiB5PSIxNTAiIGZvbnQtc2l6ZT0iMTEiPmNoZWNrZWTCoG9uPC90ZXh0Pjx0ZXh0IHg9IjM0NSIgeT0iMTY0IiBmb250LXNpemU9IjExIj5ldmVyecKgbG9hZDwvdGV4dD48dGV4dCB4PSI0ODUiIHk9IjQ1IiBmb250LXdlaWdodD0iYm9sZCIgZm9udC1zaXplPSIxMyI+TWV0aG9kc8KgcGFja2FnZXM8L3RleHQ+PHRleHQgeD0iNDg1IiB5PSI2MyIgZm9udC1zaXplPSIxMSI+bm93Y2FzdGluZyzCoHRyZW5kcyw8L3RleHQ+PHRleHQgeD0iNDg1IiB5PSI3NyIgZm9udC1zaXplPSIxMSI+aW50ZW5zaXR5wqBsZXZlbHM8L3RleHQ+PHRleHQgeD0iNDg1IiB5PSIxNjUiIGZvbnQtd2VpZ2h0PSJib2xkIiBmb250LXNpemU9IjEzIj5UaGXCoHBpcGVsaW5lPC90ZXh0Pjx0ZXh0IHg9IjQ4NSIgeT0iMTgzIiBmb250LXNpemU9IjExIj5lYWNowqBhdmFpbGFibGU8L3RleHQ+PHRleHQgeD0iNDg1IiB5PSIxOTciIGZvbnQtc2l6ZT0iMTEiPnNlcmllczwvdGV4dD48dGV4dCB4PSI2MjIiIHk9IjE2NSI+VGFibGVzLDwvdGV4dD48dGV4dCB4PSI2MjIiIHk9IjE4MSI+ZmlndXJlcyw8L3RleHQ+PHRleHQgeD0iNjIyIiB5PSIxOTciPndlZWtsecKgcmVwb3J0PC90ZXh0PjwvZz48ZyBmb250LXNpemU9IjEyIiBmaWxsPSJjdXJyZW50Q29sb3IiPjxyZWN0IHg9IjEwIiB5PSIyNzIiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMiIgZmlsbD0iIzIxNjZhYyIgZmlsbC1vcGFjaXR5PSIwLjM1IiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIwLjUiIC8+PHRleHQgeD0iMjgiIHk9IjI4MiI+TGF5ZXLCoDE6wqByZWdpc3RyecKgcGFja2FnZXMswqBvd25lZMKgYnnCoGVhY2jCoHJlZ2lzdHJ5wqB0ZWFtPC90ZXh0PjxyZWN0IHg9IjEwIiB5PSIyOTQiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMiIgZmlsbD0iI2UwODIxNCIgZmlsbC1vcGFjaXR5PSIwLjM1IiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIwLjUiIC8+PHRleHQgeD0iMjgiIHk9IjMwNCI+TGF5ZXLCoDI6wqBtZXRob2RzwqBwYWNrYWdlcyzCoG93bmVkwqBiecKgdGhlwqBtZXRob2RzwqB0ZWFtPC90ZXh0PjxyZWN0IHg9IjM4MCIgeT0iMjcyIiB3aWR0aD0iMTIiIGhlaWdodD0iMTIiIGZpbGw9IiM0ZDkyMjEiIGZpbGwtb3BhY2l0eT0iMC4zNSIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMC41IiAvPjx0ZXh0IHg9IjM5OCIgeT0iMjgyIj5MYXllcsKgMzrCoHRoZcKgcGlwZWxpbmUswqBvd25lZMKgYnk8L3RleHQ+PHRleHQgeD0iMzk4IiB5PSIyOTgiPnRoZcKgc3VydmVpbGxhbmNlwqB0ZWFtPC90ZXh0PjwvZz48L3N2Zz4=)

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

Use the change to decide who should investigate first.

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

**Table 4.** Checks for a revised estimate

Compare the names of the requested series first. In a simulation,
earlier calls consume random draws. Changing the order can change an
estimate even with the same initial seed.

To investigate a revision, run the affected series alone. Reset the seed
before each run and change just the extract or the method.

For the week 1 revision, compare the admission dates and registration
dates before changing the trend model. Another 18 reports arrived the
following week and three more the week after.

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
