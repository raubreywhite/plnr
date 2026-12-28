# Introduction to plnr

**What you’ll learn** How a plan supplies the data and arguments for
each analysis, and when to use a different function.

A short R script can count visits at a clinic. A weekly report might
need a separate count for each age group at every clinic.

With plnr, you write the calculation once and specify the groups in a
**plan**. You can check the list before running any calculations, then
run one group or the whole report.

## The parts of a plan

A plan records where the data come from and lists the analyses to run.

An **analysis** specifies one calculation and the arguments for that
calculation. A plan can run the same calculation with different
arguments or perform different calculations on the same data.

1. Plan

2. Analysis

3. Inputs

4. Run

Pause

![](data:image/svg+xml;base64,PHN2ZyB2aWV3Ym94PSIwIDAgNDQwIDQ3NiIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsbGVkYnk9InBsYW4tdGl0bGUgcGxhbi1kZXNjIj48dGl0bGUgaWQ9InBsYW4tdGl0bGUiPgpIb3cgYSBwbGFuIHJ1bnMgdHdvIGFuYWx5c2VzCjwvdGl0bGU+CjxkZXNjIGlkPSJwbGFuLWRlc2MiPlRoZSBwbGFuIGxvYWRzIGEgdGFibGUgaW50byBhIG5hbWVkIGxpc3QuIEVhY2gKYW5hbHlzaXMgcGFpcnMgaXRzIG93biBhcmd1bWVudCBzZXQgd2l0aCBhbiBhY3Rpb24gZnVuY3Rpb24uIFRoZQpmdW5jdGlvbiByZWNlaXZlcyB0aGUgc2hhcmVkIGRhdGEgYW5kIGl0cyBhcmd1bWVudCBzZXQuIFRoZSB0d28gY2FsbHMKcmV0dXJuIHNlcGFyYXRlIHJlc3VsdHMuPC9kZXNjPjxkZWZzPjxtYXJrZXIgaWQ9InBsYW4tYXJyb3ciIHZpZXdib3g9IjAgMCAxMCAxMCIgcmVmeD0iOSIgcmVmeT0iNSIgbWFya2Vyd2lkdGg9IjUiIG1hcmtlcmhlaWdodD0iNSIgb3JpZW50PSJhdXRvLXN0YXJ0LXJldmVyc2UiPjxwYXRoIGQ9Ik0wIDBMMTAgNUwwIDEwWiIgZmlsbD0iIzhhMWMxYyIgLz48L21hcmtlcj48L2RlZnM+PGcgY2xhc3M9InNvdXJjZSI+PHJlY3QgeD0iNjgiIHk9IjIiIHdpZHRoPSIzMDQiIGhlaWdodD0iNTAiIC8+PHRleHQgeD0iMjIwIiB5PSIyMyIgY2xhc3M9InRlcm0iPkRhdGEgc291cmNlPC90ZXh0Pjx0ZXh0IHg9IjIyMCIgeT0iNDMiIGNsYXNzPSJleGFtcGxlIiBkYXRhLXJvbGU9IkEgdGFibGUgb3IgYSBmdW5jdGlvbiB0aGF0IHJlYWRzIGl0Ij5DbGluaWMKdmlzaXRzIGJ5IGFnZSBhbmQgZGF5PC90ZXh0PjwvZz48cmVjdCBjbGFzcz0iYm91bmRhcnkiIHg9IjEiIHk9IjcwIiB3aWR0aD0iNDM4IiBoZWlnaHQ9IjMyMyIgcng9IjUiIC8+PHRleHQgeD0iMTIiIHk9IjkyIiB0ZXh0LWFuY2hvcj0ic3RhcnQiIGNsYXNzPSJ0ZXJtIj5QbGFuPC90ZXh0PjxwYXRoIGNsYXNzPSJsaW5rIiBkPSJNMjIwIDUyVjEwMSIgLz48dGV4dCB4PSIyMzUiIHk9IjkyIiB0ZXh0LWFuY2hvcj0ic3RhcnQiIGNsYXNzPSJub3RlIiBkYXRhLXJvbGU9IkxvYWQgZGF0YSI+TG9hZApvbmNlPC90ZXh0PjxyZWN0IGNsYXNzPSJkYXRhIiB4PSIxMiIgeT0iMTAzIiB3aWR0aD0iNDE2IiBoZWlnaHQ9IjU2IiByeD0iMyIgLz48dGV4dCBjbGFzcz0idGVybSIgeD0iMjIwIiB5PSIxMjUiPkRhdGE8L3RleHQ+PHRleHQgY2xhc3M9ImRhdGEtbGFiZWwiIHg9IjIyMCIgeT0iMTQ3IiB2aXNpYmlsaXR5PSJoaWRkZW4iPk5hbWVkIGxpc3QKb2YgZGF0YXNldHM8L3RleHQ+PGcgaWQ9ImNsaW5pYy1wbGFuIj48cmVjdCB4PSIxMyIgeT0iMTAzIiB3aWR0aD0iMTc5IiBoZWlnaHQ9IjU2IiBmaWxsPSJ0cmFuc3BhcmVudCIgLz48cmVjdCBjbGFzcz0iZWRpdCIgeD0iMjQiIHk9IjEyNyIgd2lkdGg9IjE3OCIgaGVpZ2h0PSIzMCIgcng9IjMiIHZpc2liaWxpdHk9ImhpZGRlbiIgLz48dGV4dCBjbGFzcz0iY291bnRzIiB4PSIxMTMiIHk9IjE0NyI+QWdlcyAw4oCTMTcgwrcgOCwgMTI8L3RleHQ+PC9nPjx0ZXh0IGNsYXNzPSJjb3VudHMiIHg9IjMyNyIgeT0iMTQ3Ij5BZ2VzIDE4KyDCtyAxNSwgMTg8L3RleHQ+PGcgY2xhc3M9ImxhbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDEyIDApIj48cmVjdCBjbGFzcz0iYW5hbHlzaXMiIHg9IjAiIHk9IjE4OSIgd2lkdGg9IjIwMiIgaGVpZ2h0PSIxOTIiIHJ4PSI0IiAvPjx0ZXh0IHg9IjEwMSIgeT0iMjEzIiBjbGFzcz0idGVybSI+QW5hbHlzaXMgMTwvdGV4dD48cGF0aCBjbGFzcz0ibGluayBzaGFyZWQiIGQ9Ik0yMCAxNTlWMzEzIiAvPjxnIGNsYXNzPSJpbnNpZGUiPjxyZWN0IGNsYXNzPSJhcmdzZXQiIHg9IjQwIiB5PSIyMjUiIHdpZHRoPSIxNTIiIGhlaWdodD0iNjAiIHJ4PSIzIiAvPjx0ZXh0IHg9IjExNiIgeT0iMjQ3IiBjbGFzcz0idGVybSI+QXJnc2V0PC90ZXh0Pjx0ZXh0IHg9IjExNiIgeT0iMjcxIiBkYXRhLXJvbGU9Ik5hbWVkIGFyZ3VtZW50cyI+QWdlIDDigJMxNzwvdGV4dD48cGF0aCBjbGFzcz0ibGluayBhcmd1bWVudCIgZD0iTTExNiAyODVWMzEzIiAvPjxyZWN0IGNsYXNzPSJhY3Rpb24iIHg9IjEwIiB5PSIzMTUiIHdpZHRoPSIxODIiIGhlaWdodD0iNTYiIHJ4PSIzIiAvPjx0ZXh0IHg9IjEwMSIgeT0iMzM3IiBjbGFzcz0idGVybSI+QWN0aW9uIGZ1bmN0aW9uPC90ZXh0Pjx0ZXh0IHg9IjEwMSIgeT0iMzU5IiBkYXRhLXJvbGU9IkNhbGN1bGF0aW9uIiBkYXRhLXRhc2s9IkFkZCB2aXNpdHMiPjggKwoxMjwvdGV4dD48L2c+PHBhdGggY2xhc3M9Imxpbmsgb3V0Z29pbmciIGQ9Ik0xMDEgMzcxVjQxNiIgLz48dGV4dCB4PSIxMDEiIHk9IjQzNyIgY2xhc3M9InRlcm0iPlJlc3VsdCAxPC90ZXh0Pjx0ZXh0IHg9IjEwMSIgeT0iNDU5IiBjbGFzcz0iYW5zd2VyIj4yMCB2aXNpdHM8L3RleHQ+PC9nPjxnIGNsYXNzPSJsYW5lIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyMjYgMCkiPjxyZWN0IGNsYXNzPSJhbmFseXNpcyIgeD0iMCIgeT0iMTg5IiB3aWR0aD0iMjAyIiBoZWlnaHQ9IjE5MiIgcng9IjQiIC8+PHRleHQgeD0iMTAxIiB5PSIyMTMiIGNsYXNzPSJ0ZXJtIj5BbmFseXNpcyAyPC90ZXh0PjxwYXRoIGNsYXNzPSJsaW5rIHNoYXJlZCIgZD0iTTIwIDE1OVYzMTMiIC8+PGcgY2xhc3M9Imluc2lkZSI+PHJlY3QgY2xhc3M9ImFyZ3NldCIgeD0iNDAiIHk9IjIyNSIgd2lkdGg9IjE1MiIgaGVpZ2h0PSI2MCIgcng9IjMiIC8+PHRleHQgeD0iMTE2IiB5PSIyNDciIGNsYXNzPSJ0ZXJtIj5BcmdzZXQ8L3RleHQ+PHRleHQgeD0iMTE2IiB5PSIyNzEiIGRhdGEtcm9sZT0iTmFtZWQgYXJndW1lbnRzIj5BZ2UgMTgrPC90ZXh0PjxwYXRoIGNsYXNzPSJsaW5rIGFyZ3VtZW50IiBkPSJNMTE2IDI4NVYzMTMiIC8+PHJlY3QgY2xhc3M9ImFjdGlvbiIgeD0iMTAiIHk9IjMxNSIgd2lkdGg9IjE4MiIgaGVpZ2h0PSI1NiIgcng9IjMiIC8+PHRleHQgeD0iMTAxIiB5PSIzMzciIGNsYXNzPSJ0ZXJtIj5BY3Rpb24gZnVuY3Rpb248L3RleHQ+PHRleHQgeD0iMTAxIiB5PSIzNTkiIGRhdGEtcm9sZT0iQ2FsY3VsYXRpb24iIGRhdGEtdGFzaz0iQWRkIHZpc2l0cyI+MTUKKyAxODwvdGV4dD48L2c+PHBhdGggY2xhc3M9Imxpbmsgb3V0Z29pbmciIGQ9Ik0xMDEgMzcxVjQxNiIgLz48dGV4dCB4PSIxMDEiIHk9IjQzNyIgY2xhc3M9InRlcm0iPlJlc3VsdCAyPC90ZXh0Pjx0ZXh0IHg9IjEwMSIgeT0iNDU5IiBjbGFzcz0iYW5zd2VyIj4zMyB2aXNpdHM8L3RleHQ+PC9nPjwvc3ZnPg==)

The function receives two named lists. The data contain the visits
table. The argset selects an age group. Adding the daily counts gives 20
visits for children and 33 for adults.

### How the data reach each analysis

The clinic wants separate totals for children and adults. Counting
visits for children is one analysis. Counting visits for adults is
another. Both use the same visits table.

The plan records where to find the data. It can hold a table already in
memory or a function that reads a file. When the plan runs, it collects
the datasets in a named list called **data**. A name such as **visits**
lets the calculation find the right table even if the plan also loads a
table of clinic addresses.

An **argument set**, or **argset**, is another named list. It contains
the choices for one analysis. For children the argument is called
**age** and its value is **0–17**. A breakdown by clinic as well as age
would need a second argument, the clinic name.

An **action function** does the work. Its first input is data and its
second is the argset. In this example it selects the records for the
requested age group and adds the counts. The long arrow carries all the
records to both calls. The short arrow supplies the age label for that
call.

An analysis pairs one action function with one argset. The plan stores
these pairs in order. Running the first analysis alone returns the
children’s total. Running the plan returns a list of results in the
order of the analyses.

### One function or several

The clinic can use a single function for every age group. A second
report might need a table of visit counts and a graph of daily visits
for the same children.

| Output                   | Argset   | Action function    |
|--------------------------|----------|--------------------|
| Total for children       | Age 0–17 | Add visits         |
| Total for adults         | Age 18+  | Add visits         |
| Daily graph for children | Age 0–17 | Plot visits by day |

The first two analyses form a **single-function plan**. Adding the graph
makes it a **multi-function plan**. The first and third analyses use the
same argset. They produce different results because they do different
things with the same records.

This example loads one table for the whole run. In a simulation,
different replicates need different samples. The [data reuse
guide](https://www.rwhite.no/plnr/articles/inputs.html#when-the-sample-must-change)
shows how the plan uses arguments to decide when to load another
dataset.

## A change in the reporting period

A regional report began with a single script. `north.R` counted visits
on Monday and Tuesday. The analyst copied it for South and East. When
the report changed to Monday only, the analyst updated `north.R` and
`south.R`.

Three scripts

One function

Replay

![](data:image/svg+xml;base64,PHN2ZyB2aWV3Ym94PSIwIDAgNDQwIDQwOCIgcm9sZT0iZ3JvdXAiIGFyaWEtbGFiZWw9IlJlZ2lvbmFsIGZpbGVzIGFuZCB2aXNpdCBjb3VudHMiPjwvc3ZnPg==)

MondayTuesday

| Script    | Monday | Tuesday | Reported |
|-----------|-------:|--------:|---------:|
| `north.R` |      8 |      12 |        8 |
| `south.R` |     15 |      18 |       15 |
| `east.R`  |      6 |       4 |       10 |
| `west.R`  |     11 |       8 |       19 |

East recorded 6 visits on Monday. Its script still includes the 4 visits
on Tuesday, so the report gives 10. When West joins, the analyst copies
`east.R`. West’s report now includes 8 Tuesday visits too. All four
scripts run successfully.

### One rule for the reporting period

The plan records a data source for each regional file. An argset
identifies the region for each analysis. All four analyses call the same
action function. It selects the regional table by name and adds visits
for the days in the report.

The reporting period belongs in the shared calculation here because
every region uses the same dates. If regions reported over different
periods, the dates could go in each region’s argset.

With the function set to Monday, East reports 6 visits and West reports
11. North and South keep their original Monday totals. A new region
needs a data source and another argset. It uses the same rule from the
start.

### A correction to the source

Changing a count has a different effect. If South corrects Monday’s
count from 15 to 16, update its table and rerun the plan. The function
and the argsets stay the same. Only South’s result changes.

Compare the reports before and after the correction

| Visits               | North | South | East | West |
|----------------------|------:|------:|-----:|-----:|
| Monday               |     8 |    15 |    6 |   11 |
| Monday, corrected    |     8 |    16 |    6 |   11 |
| Both days            |    20 |    33 |   10 |   19 |
| Both days, corrected |    20 |    34 |   10 |   19 |

## One table, two age groups

In the [clinic plan](#plan-flow), the records for both age groups come
from the same table. The clinic corrects Monday’s count for children
from 8 to 9. Both calls receive the corrected table.

The children’s argset selects the corrected record, so their total rises
from 20 to 21. The adult total stays at 33. If the report also included
a total for all ages, that result would rise from 53 to 54.

[Build this clinic plan in
R](https://www.rwhite.no/plnr/articles/tutorials.md).
