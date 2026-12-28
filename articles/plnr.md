# Introduction to plnr

**What you’ll learn** How a plan supplies the data and arguments for
each analysis, and when to use a different function.

For a single count of visits at one clinic, a short R script is enough.
A weekly report might need a separate count for each age group at every
clinic.

With plnr, you write the calculation once and specify the groups in a
**plan**. You can check the list before running any calculations, then
run one group or the whole report.

## The parts of a plan

A plan records where the data come from and lists the analyses to run.

An **analysis** specifies one calculation and the arguments for that
calculation. A plan can run the same calculation with different
arguments or perform different calculations on the same data.

### How the data reach each analysis

The clinic reports visits for children and adults separately. In [Figure
1](#figure-1), the left branch counts visits by children and the right
branch counts visits by adults.

**Figure 1.** Two age groups share one visits table

1. Plan

2. Analysis

3. Inputs

4. Run

Pause

![](data:image/svg+xml;base64,PHN2ZyB2aWV3Ym94PSIwIDAgNDQwIDQ3NiIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsbGVkYnk9InBsYW4tdGl0bGUgcGxhbi1kZXNjIj48dGl0bGUgaWQ9InBsYW4tdGl0bGUiPgpIb3cgYSBwbGFuIHJ1bnMgdHdvIGFuYWx5c2VzCjwvdGl0bGU+CjxkZXNjIGlkPSJwbGFuLWRlc2MiPlRoZSBwbGFuIGxvYWRzIGEgdGFibGUgaW50byBhIG5hbWVkIGxpc3QuIEVhY2gKYW5hbHlzaXMgcGFpcnMgaXRzIG93biBhcmd1bWVudCBzZXQgd2l0aCBhbiBhY3Rpb24gZnVuY3Rpb24uIFRoZQpmdW5jdGlvbiByZWNlaXZlcyB0aGUgc2hhcmVkIGRhdGEgYW5kIGl0cyBhcmd1bWVudCBzZXQuIFRoZSB0d28gY2FsbHMKcmV0dXJuIHNlcGFyYXRlIHJlc3VsdHMuPC9kZXNjPjxkZWZzPjxtYXJrZXIgaWQ9InBsYW4tYXJyb3ciIHZpZXdib3g9IjAgMCAxMCAxMCIgcmVmeD0iOSIgcmVmeT0iNSIgbWFya2Vyd2lkdGg9IjUiIG1hcmtlcmhlaWdodD0iNSIgb3JpZW50PSJhdXRvLXN0YXJ0LXJldmVyc2UiPjxwYXRoIGQ9Ik0wIDBMMTAgNUwwIDEwWiIgZmlsbD0iIzhhMWMxYyIgLz48L21hcmtlcj48L2RlZnM+PGcgY2xhc3M9InNvdXJjZSI+PHJlY3QgeD0iNjgiIHk9IjIiIHdpZHRoPSIzMDQiIGhlaWdodD0iNTAiIC8+PHRleHQgeD0iMjIwIiB5PSIyMyIgY2xhc3M9InRlcm0iPkRhdGEgc291cmNlPC90ZXh0Pjx0ZXh0IHg9IjIyMCIgeT0iNDMiIGNsYXNzPSJleGFtcGxlIiBkYXRhLXJvbGU9IkEgdGFibGUgb3IgYSBmdW5jdGlvbiB0aGF0IHJlYWRzIGl0Ij5DbGluaWMKdmlzaXRzIGJ5IGFnZSBhbmQgZGF5PC90ZXh0PjwvZz48cmVjdCBjbGFzcz0iYm91bmRhcnkiIHg9IjEiIHk9IjcwIiB3aWR0aD0iNDM4IiBoZWlnaHQ9IjMyMyIgcng9IjUiIC8+PHRleHQgeD0iMTIiIHk9IjkyIiB0ZXh0LWFuY2hvcj0ic3RhcnQiIGNsYXNzPSJ0ZXJtIj5QbGFuPC90ZXh0PjxwYXRoIGNsYXNzPSJsaW5rIiBkPSJNMjIwIDUyVjEwMSIgLz48dGV4dCB4PSIyMzUiIHk9IjkyIiB0ZXh0LWFuY2hvcj0ic3RhcnQiIGNsYXNzPSJub3RlIiBkYXRhLXJvbGU9IkxvYWQgZGF0YSI+TG9hZApvbmNlPC90ZXh0PjxyZWN0IGNsYXNzPSJkYXRhIiB4PSIxMiIgeT0iMTAzIiB3aWR0aD0iNDE2IiBoZWlnaHQ9IjU2IiByeD0iMyIgLz48dGV4dCBjbGFzcz0idGVybSIgeD0iMjIwIiB5PSIxMjUiPkRhdGE8L3RleHQ+PHRleHQgY2xhc3M9ImRhdGEtbGFiZWwiIHg9IjIyMCIgeT0iMTQ3IiB2aXNpYmlsaXR5PSJoaWRkZW4iPk5hbWVkIGxpc3QKb2YgZGF0YXNldHM8L3RleHQ+PGcgaWQ9ImNsaW5pYy1wbGFuIj48cmVjdCB4PSIxMyIgeT0iMTAzIiB3aWR0aD0iMTc5IiBoZWlnaHQ9IjU2IiBmaWxsPSJ0cmFuc3BhcmVudCIgLz48cmVjdCBjbGFzcz0iZWRpdCIgeD0iMjQiIHk9IjEyNyIgd2lkdGg9IjE3OCIgaGVpZ2h0PSIzMCIgcng9IjMiIHZpc2liaWxpdHk9ImhpZGRlbiIgLz48dGV4dCBjbGFzcz0iY291bnRzIiB4PSIxMTMiIHk9IjE0NyI+QWdlcyAw4oCTMTcgwrcgOCwgMTI8L3RleHQ+PC9nPjx0ZXh0IGNsYXNzPSJjb3VudHMiIHg9IjMyNyIgeT0iMTQ3Ij5BZ2VzIDE4KyDCtyAxNSwgMTg8L3RleHQ+PGcgY2xhc3M9ImxhbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDEyIDApIj48cmVjdCBjbGFzcz0iYW5hbHlzaXMiIHg9IjAiIHk9IjE4OSIgd2lkdGg9IjIwMiIgaGVpZ2h0PSIxOTIiIHJ4PSI0IiAvPjx0ZXh0IHg9IjEwMSIgeT0iMjEzIiBjbGFzcz0idGVybSI+QW5hbHlzaXMgMTwvdGV4dD48cGF0aCBjbGFzcz0ibGluayBzaGFyZWQiIGQ9Ik0yMCAxNTlWMzEzIiAvPjxnIGNsYXNzPSJpbnNpZGUiPjxyZWN0IGNsYXNzPSJhcmdzZXQiIHg9IjQwIiB5PSIyMjUiIHdpZHRoPSIxNTIiIGhlaWdodD0iNjAiIHJ4PSIzIiAvPjx0ZXh0IHg9IjExNiIgeT0iMjQ3IiBjbGFzcz0idGVybSI+QXJnc2V0PC90ZXh0Pjx0ZXh0IHg9IjExNiIgeT0iMjcxIiBkYXRhLXJvbGU9Ik5hbWVkIGFyZ3VtZW50cyI+QWdlIDDigJMxNzwvdGV4dD48cGF0aCBjbGFzcz0ibGluayBhcmd1bWVudCIgZD0iTTExNiAyODVWMzEzIiAvPjxyZWN0IGNsYXNzPSJhY3Rpb24iIHg9IjEwIiB5PSIzMTUiIHdpZHRoPSIxODIiIGhlaWdodD0iNTYiIHJ4PSIzIiAvPjx0ZXh0IHg9IjEwMSIgeT0iMzM3IiBjbGFzcz0idGVybSI+QWN0aW9uIGZ1bmN0aW9uPC90ZXh0Pjx0ZXh0IHg9IjEwMSIgeT0iMzU5IiBkYXRhLXJvbGU9IkNhbGN1bGF0aW9uIiBkYXRhLXRhc2s9IkFkZCB2aXNpdHMiPjggKwoxMjwvdGV4dD48L2c+PHBhdGggY2xhc3M9Imxpbmsgb3V0Z29pbmciIGQ9Ik0xMDEgMzcxVjQxNiIgLz48dGV4dCB4PSIxMDEiIHk9IjQzNyIgY2xhc3M9InRlcm0iPlJlc3VsdCAxPC90ZXh0Pjx0ZXh0IHg9IjEwMSIgeT0iNDU5IiBjbGFzcz0iYW5zd2VyIj4yMCB2aXNpdHM8L3RleHQ+PC9nPjxnIGNsYXNzPSJsYW5lIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyMjYgMCkiPjxyZWN0IGNsYXNzPSJhbmFseXNpcyIgeD0iMCIgeT0iMTg5IiB3aWR0aD0iMjAyIiBoZWlnaHQ9IjE5MiIgcng9IjQiIC8+PHRleHQgeD0iMTAxIiB5PSIyMTMiIGNsYXNzPSJ0ZXJtIj5BbmFseXNpcyAyPC90ZXh0PjxwYXRoIGNsYXNzPSJsaW5rIHNoYXJlZCIgZD0iTTIwIDE1OVYzMTMiIC8+PGcgY2xhc3M9Imluc2lkZSI+PHJlY3QgY2xhc3M9ImFyZ3NldCIgeD0iNDAiIHk9IjIyNSIgd2lkdGg9IjE1MiIgaGVpZ2h0PSI2MCIgcng9IjMiIC8+PHRleHQgeD0iMTE2IiB5PSIyNDciIGNsYXNzPSJ0ZXJtIj5BcmdzZXQ8L3RleHQ+PHRleHQgeD0iMTE2IiB5PSIyNzEiIGRhdGEtcm9sZT0iTmFtZWQgYXJndW1lbnRzIj5BZ2UgMTgrPC90ZXh0PjxwYXRoIGNsYXNzPSJsaW5rIGFyZ3VtZW50IiBkPSJNMTE2IDI4NVYzMTMiIC8+PHJlY3QgY2xhc3M9ImFjdGlvbiIgeD0iMTAiIHk9IjMxNSIgd2lkdGg9IjE4MiIgaGVpZ2h0PSI1NiIgcng9IjMiIC8+PHRleHQgeD0iMTAxIiB5PSIzMzciIGNsYXNzPSJ0ZXJtIj5BY3Rpb24gZnVuY3Rpb248L3RleHQ+PHRleHQgeD0iMTAxIiB5PSIzNTkiIGRhdGEtcm9sZT0iQ2FsY3VsYXRpb24iIGRhdGEtdGFzaz0iQWRkIHZpc2l0cyI+MTUKKyAxODwvdGV4dD48L2c+PHBhdGggY2xhc3M9Imxpbmsgb3V0Z29pbmciIGQ9Ik0xMDEgMzcxVjQxNiIgLz48dGV4dCB4PSIxMDEiIHk9IjQzNyIgY2xhc3M9InRlcm0iPlJlc3VsdCAyPC90ZXh0Pjx0ZXh0IHg9IjEwMSIgeT0iNDU5IiBjbGFzcz0iYW5zd2VyIj4zMyB2aXNpdHM8L3RleHQ+PC9nPjwvc3ZnPg==)

The function receives two named lists. The data contain the visits
table. The argset selects an age group. Adding the daily counts gives 20
visits for children and 33 for adults.

Both calls receive the whole visits table. The first selects the
children’s counts and adds 8 and 12. The second selects the adult counts
and adds 15 and 18. The plan returns 20 and 33 in that order.

[Table 1](#table-1) names each part of the plan for the children’s
count.

| Part | Purpose | Clinic example |
|----|----|----|
| Plan | Where to get the data and which analyses to run | Count visits for children and adults |
| Data | The named list of datasets available to the function | One visits table for both groups |
| Argument set (argset) | The named values for one analysis | Age is 0–17 |
| Action function | The calculation that uses the data and the argset | Select the age group and add its daily counts |
| Analysis | One action function paired with one argset | Count visits for ages 0–17 |
| Result | What that call returns | 8 + 12 = 20 visits |

**Table 1.** The parts of a clinic plan

The plan can hold a table or a function that reads it. Giving the table
a name lets the calculation find it even if you add a second table of
clinic addresses. To report each age group by clinic, add the clinic
name to each argset.

### One function or several

The clinic can use a single function for every age group. A second
report might need a table of visit counts and a graph of daily visits
for the same children.

| Output                   | Argset   | Action function    |
|--------------------------|----------|--------------------|
| Total for children       | Age 0–17 | Add visits         |
| Total for adults         | Age 18+  | Add visits         |
| Daily graph for children | Age 0–17 | Plot visits by day |

**Table 2.** Three analyses of the same visits table

The first two analyses in [Table 2](#table-2) form a **single-function
plan**. Adding the graph makes it a **multi-function plan**. The first
and third analyses use the same argset. They produce different results
because they do different things with the same records.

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

**Figure 2.** Regional reports before and after a change to Monday only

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

In [Figure 2](#figure-2), East recorded 6 visits on Monday. Its script
still includes the 4 visits on Tuesday, so the report gives 10. When
West joins, the analyst copies `east.R`. West’s report now includes 8
Tuesday visits too. All four scripts run successfully.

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

Compare the regional totals in Table 3

| Visits               | North | South | East | West |
|----------------------|------:|------:|-----:|-----:|
| Monday               |     8 |    15 |    6 |   11 |
| Monday, corrected    |     8 |    16 |    6 |   11 |
| Both days            |    20 |    33 |   10 |   19 |
| Both days, corrected |    20 |    34 |   10 |   19 |

**Table 3.** Regional totals before and after South’s correction

## One table, two age groups

In the [clinic plan in Figure 1](#plan-flow), the records for both age
groups come from the same table. The clinic corrects Monday’s count for
children from 8 to 9. Both calls receive the corrected table.

The children’s argset selects the corrected record, so their total rises
from 20 to 21. The adult total stays at 33. If the report also included
a total for all ages, that result would rise from 53 to 54.

[Build this clinic plan in
R](https://www.rwhite.no/plnr/articles/tutorials.md).
