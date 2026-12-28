# Introduction to plnr

**What you’ll learn** How to specify which analyses belong in a regional
report.

A short R script can count clinic visits for a single region. A regional
comparison needs the same calculation for North, South and East.

With plnr, you write the calculation once and list the regions in a
**plan**. You can run the full list or just one analysis.

## A change in the reporting period

The original script, `north.R`, counted visits on Monday and Tuesday.
The analyst copied it for South and East. When the report changed to
Monday only, the analyst updated `north.R` and `south.R`.

| Script    | Monday | Tuesday | Reported |
|-----------|-------:|--------:|---------:|
| `north.R` |      8 |      12 |        8 |
| `south.R` |     15 |      18 |       15 |
| `east.R`  |      6 |       4 |       10 |

East recorded 6 visits on Monday. Its script still includes the 4 visits
on Tuesday, so the report gives 10. A shared function would let the
analyst change the reporting period in one place.

## The list of analyses

Even with a shared function, running only `north.R` and `south.R` would
leave East out of the report.

The plan records the data sources and the analyses to run. Before
running the plan, the analyst can check the list against the regions in
the report. The full run includes every region on the list.

## Inputs to the calculation

The function needs the clinic records and the name of the region. If it
takes the region from the R workspace, it can pick up a value left over
from a previous analysis. The report for North could then give South’s
count of 15.

In plnr, the function receives both inputs directly.

| Input | Contents in this report |
|----|----|
| **Data** | The three regional tables, each with daily visit counts |
| **Argument set** (argset) | The name of the region to include, for example North |

The **action function** selects the region’s table and counts Monday’s
visits. An **analysis** pairs that function with one argset. Running the
full plan gives 8, 15 and 6 visits in the order of the analyses.

### Changing the region or the data

To run the analysis for South, use the South argset with the same data.
If South corrects its count from 15 to 16, update the South table. The
list of analyses stays the same.

Include Tuesday in every region

Correct Monday in South from 15 to 16
![](data:image/svg+xml;base64,PHN2ZyBhcmlhLWhpZGRlbj0idHJ1ZSI+PC9zdmc+)

The correction adds one visit to either report for South. The figures
for North and East stay the same.

Compare the reports before and after the correction

| Visits               | North | South | East |
|----------------------|------:|------:|-----:|
| Monday               |     8 |    15 |    6 |
| Monday, corrected    |     8 |    16 |    6 |
| Both days            |    20 |    33 |   10 |
| Both days, corrected |    20 |    34 |   10 |

## One table, two age groups

The same approach works within a single clinic. Both age groups appear
in the same table, and the report covers both days.

| Age         | Monday | Tuesday | Total visits |
|-------------|-------:|--------:|-------------:|
| 0-17        |      8 |      12 |           20 |
| 18 and over |     15 |      18 |           33 |

Here the argset specifies an age group. The action function selects the
records for that group and adds the counts. A correction to Monday’s
count for children affects just the first total, even though both
analyses use the same table.

[Build the clinic plan in
R](https://www.rwhite.no/plnr/articles/tutorials.md) and check the
effect of changing 8 visits to 9.
