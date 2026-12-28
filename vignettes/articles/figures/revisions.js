diagram("revision", ["7 Jan", "Late reports", "21 Jan"], [
  "Week 1 appears to have 29.4% fewer admissions",
  "Most late reports belong to week 1",
  "Week 1 now has 21.6% more admissions"
], 203, svg => {
  const data = svg.node().parentNode.dataset.counts.split(",").map(Number);
  const series = ["Week 52", "Week 1"].map((name, i) => {
    const y = 28 + i * 90;
    label(svg, 9, y, name + (i ? ", 2024" : ", 2023")).attr("text-anchor", "start");
    const x = 9 + data[i] * 6.4;
    const delta = data[i + 2] - data[i];
    const bar = box(svg, 9, y + 11, data[i] * 6.4, 39, teal);
    const added = box(svg, x, y + 11, 0, 39, rust);
    const change = label(svg, x + delta * 3.2, y - 1, "+" + delta, rust, 17);
    const total = label(svg, 325, y + 37, data[i], ink, 20).attr("font-weight", 650);
    return {bar, added, change, total, delta};
  });
  return step => {
    series.forEach(({bar, added, change, total, delta}, i) => {
      bar.attr("width", data[i + (step === 2 ? 2 : 0)] * 6.4);
      added.attr("width", step === 1 ? delta * 6.4 : 0);
      change.attr("opacity", step === 1 ? 1 : 0);
      total.text(data[i + (step ? 2 : 0)]);
    });
    return [
      "By 7 January, the registry had received 34 reports for week 52 and 24 for week 1.",
      "The registry adds 3 admissions to week 52 and 21 to week 1. Week 1 had less time to accumulate reports.",
      "The same weeks now have 37 and 45 admissions. The comparison changed direction as more reports arrived."
    ][step];
  };
});
