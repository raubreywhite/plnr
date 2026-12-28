# Introduction to plnr

**What you’ll learn** Decide when a report needs a plan and predict
which results will change when you correct a count.

You prepare regional reports. North asks how many visits its clinics
recorded over two days. You write a short script, `north.R`. It adds
Monday’s 8 visits to Tuesday’s 12 and reports 20. For that one question,
the script is enough.

## When the request changes

South wants the same report. You copy the script to `south.R` and change
the file it reads. Then East asks, so you make `east.R`.

All three now want **Monday only**. You edit the scripts and run them.
Which reported total still includes Tuesday?

| Script    | Monday | Tuesday | Reported |
|-----------|-------:|--------:|---------:|
| `north.R` |      8 |      12 |        8 |
| `south.R` |     15 |      18 |       15 |
| `east.R`  |      6 |       4 |       10 |

East still includes Tuesday’s four visits. You can prevent that mistake
by putting the calculation in one function. Each script gives it a
different table. The same rule now gives 8, 15 and 6.

Next time the report contains North and South. Both numbers are correct.
What went wrong?

You forgot to run East. A shared calculation still leaves you
responsible for remembering every run.

## What a plan does

A **plan** in plnr holds the data sources and the list of analyses to
run. Compare that list with the request before you run it. If East is on
the list, the full run includes East. If you left East off the list,
plnr has no way to know.

The same problem arises when you need estimates for several age groups
or outcomes. You write the calculation once, list the groups and choose
whether to run one analysis or the whole plan.

## Which input changed?

Suppose the script takes the region from a setting in your R session.
You want North, but yesterday’s setting still says South. The answer is
15. Nothing about that number tells you it belongs to the wrong region.

Give the calculation both inputs explicitly. The **data** contain the
tables under their names. An **argument set**, or **argset**, lists the
choices for one analysis. Each choice has a name and a value. Here the
only choice is the region.

**Data**North, South and East tables**Argset**Region is North

**Action function**Select the region’s table and count Monday’s visits
**Result**8 visits

The **action function** does the calculation. One **analysis** pairs the
function with one argset. You can inspect both inputs to see which
records and choices produced a result.

What changes when you want South? Keep the tables and change the region
in the argset. The result is 15.

Now South corrects its Monday count to 16. Keep the argset and update
the South table in the data. The full plan returns the results in the
order you listed the analyses.

| Analysis | Region in the argset | Monday visits |
|----------|----------------------|--------------:|
| First    | North                |             8 |
| Second   | South                |            16 |
| Third    | East                 |             6 |

## One table, two age groups

A clinic records both age groups in one table. It wants a total for each
group over both days. This time the choice determines which records to
keep within the table.

| Age         | Monday | Tuesday |
|-------------|-------:|--------:|
| 0–17        |      8 |      12 |
| 18 and over |     15 |      18 |

**Data**One visits table**Argset**Age is 0–17

**Action function**Select the age group and add both days **Result**20
visits

The second analysis uses the same table and function. Its argset selects
adults, giving 33 visits.

The clinic corrects the first count from 8 to 9. Which result changes?

The children’s total rises to 21. The adult total stays at 33. Both
analyses can run again without changing the instructions.

[Build this clinic plan in
R](https://www.rwhite.no/plnr/articles/tutorials.md) and check the
correction yourself.
