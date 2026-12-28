diagram("saved-counts", ["Save list", "Copy table", "Edit source"], [
  "The plan and the saved list share a table",
  "A copy keeps the original counts",
  "Monday’s correction changes two totals"
], 221, svg => {
  const original = svg.append("g");
  const copy = svg.append("g");
  const totals = [];
  ["Plan", "Saved list", "Copy"].forEach((name, i) => {
    const x = 59 + i * 116;
    const group = i === 2 ? copy : original;
    const color = i === 2 ? rust : teal;
    link(group, i === 2 ? 291 : 117, 75, x, 137, color);
    box(group, x - 52, 137, 104, 72, paper);
    label(group, x, 161, name);
    totals.push(label(group, x, 191, "20 visits", color, 18).attr("font-weight", 650));
  });
  box(original, 9, 10, 216, 65, mint);
  box(copy, 239, 10, 104, 65, peach);
  label(original, 117, 33, "Monday + Tuesday");
  const sum = label(original, 117, 61, "", teal, 20);
  label(copy, 291, 33, "Separate");
  label(copy, 291, 61, "8 + 12", rust, 20);
  return step => {
    original.style("transform", step ? "translateX(0)" : "translateX(58px)");
    copy.style("transform", step ? "translateX(0)" : "translateX(-116px)")
      .attr("opacity", step ? 1 : 0);
    sum.text(step === 2 ? "9 + 12" : "8 + 12");
    totals.slice(0, 2).forEach(t => t.text(step === 2 ? "21 visits" : "20 visits"));
    return [
      "The plan holds a data.table. Saving its list gives you another way to reach that same table.",
      "Copy the data before editing. The two tables now contain the same counts for children.",
      "Change Monday’s count from 8 to 9 by reference. The plan and saved list give 21. The separate copy still gives 20."
    ][step];
  };
});
