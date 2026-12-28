(() => {
  const figure = d3.select("#sample-tasks");
  const chart = figure.select("svg");
  const samples = [1, 2, 3, 4];
  const columns = [{ x: 147, label: "Mean" }, { x: 261, label: "Median" }];
  const y = i => 55 + i * 57;
  chart.selectAll("text.measure").data(columns).join("text")
    .attr("x", d => d.x).attr("y", 20).text(d => d.label);
  const links = chart.append("g").attr("stroke", "#8a1c1c")
    .attr("stroke-width", 2.5).attr("stroke-dasharray", "5 3");
  const pairs = chart.selectAll("g.pair").data(samples).join("g")
    .attr("transform", (d, i) => "translate(0," + y(i) + ")");
  pairs.append("line").attr("x1", columns[0].x).attr("x2", columns[1].x)
    .attr("stroke", "#231c16").attr("stroke-width", 2);
  pairs.append("text").attr("x", 2).attr("text-anchor", "start")
    .attr("y", -3).text(d => "Sample " + d);
  const labels = pairs.append("text").attr("x", 2).attr("text-anchor", "start")
    .attr("y", 14).attr("fill", "#8a1c1c");
  for (const col of columns) {
    pairs.append("rect").attr("x", col.x - 39).attr("y", -16)
      .attr("width", 78).attr("height", 32).attr("rx", 4)
      .attr("stroke", "#726457").attr("fill", "#f5f0e7");
    pairs.append("text").attr("x", col.x).attr("y", 5)
      .text((d, i) => chart.attr("data-" + col.label.toLowerCase()).split(",")[i]);
  }
  function update() {
    const shared = figure.select("input").property("checked");
    links.selectAll("line").data(shared ? columns : []).join("line")
      .attr("x1", d => d.x).attr("x2", d => d.x)
      .attr("y1", y(0)).attr("y2", y(samples.length - 1));
    labels.text(d => "Task " + (shared ? 1 : d));
    figure.select("[role=status]").text(shared
      ? "1 task. The second input links all the means and all the medians."
      : "4 tasks. Each pair shares a sample. The pairs can run independently.");
  }
  figure.select("input").on("change", update);
  update();
  figure.property("hidden", false);
})();
