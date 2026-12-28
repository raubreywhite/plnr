(() => {
  const figure = d3.select("#sample-tasks");
  const chart = figure.select("svg").attr("viewBox", "0 0 340 295")
    .style("max-width", "32rem").style("font-size", "14px");
  const samples = [1, 2, 3, 4];
  const ink = "#8a1c1c";
  const muted = "#cfc4b5";
  const text = (root, x, y, label) => root.append("text")
    .attr("x", x).attr("y", y).text(label);
  text(chart, 0, 19, "Worker");
  text(chart, 84, 19, "Processing order →");
  const lanes = chart.selectAll("g.lane").data(samples).join("g")
    .attr("transform", d => "translate(0," + (10 + 33 * d) + ")");
  lanes.append("line").attr("x1", 78).attr("x2", 334).attr("stroke", muted);
  const names = text(lanes, 0, 5, d => d);
  const idle = text(lanes, 96, 5, "Idle").attr("fill", ink);
  const blocks = chart.append("g").selectAll("g").data(samples).join("g").attr("class", "moving");
  blocks.append("rect").attr("width", 58).attr("height", 28).attr("y", -14)
    .attr("fill", "#eee2d8").attr("stroke", ink);
  const fills = blocks.append("rect").attr("height", 28).attr("y", -14).attr("fill", ink);
  const ids = text(blocks, 29, 5, d => "S" + d).attr("text-anchor", "middle");
  ["Sample", "Mean", "Median", "Task"].forEach((label, i) =>
    text(chart, [0, 85, 175, 282][i], 183, label));
  const results = chart.append("g").selectAll("g").data(samples).join("g")
    .attr("transform", d => "translate(0," + (170 + 26 * d) + ")");
  text(results, 0, 12, d => "S" + d);
  for (const key of ["mean", "median"]) {
    const estimates = chart.attr("data-" + key).split(",");
    text(results, key === "mean" ? 125 : 228, 12, d => estimates[d - 1])
      .attr("text-anchor", "end").attr("class", "estimate");
  }
  const tasks = text(results, 297, 12, "").attr("fill", ink);
  const choices = figure.select(".grouping").selectAll("button").data(["Sample", "Keyed labels", "Fixed labels"])
    .join("button").attr("type", "button");
  choices.append("span").text(d => d);
  const diagrams = choices.append("svg").attr("viewBox", "0 0 136 60").attr("aria-hidden", "true");
  const x = d => 17 + (d - 1) * 34;
  const joined = diagrams.filter((_, i) => i === 1);
  for (const y of [14, 46]) {
    joined.append("line").attr("x1", 17).attr("x2", 119).attr("y1", y).attr("y2", y)
      .attr("stroke", "currentColor").attr("stroke-width", 2).attr("stroke-dasharray", "4 2");
  }
  const pairs = diagrams.selectAll("g").data(samples).join("g")
    .attr("transform", d => "translate(" + x(d) + ",0)");
  pairs.append("line").attr("y1", 14).attr("y2", 46).attr("stroke", "currentColor").attr("stroke-width", 2);
  for (const y of [14, 46]) pairs.append("circle").attr("cy", y).attr("r", 6);
  choices.append("span").text((_, i) => i === 1 ? "1 task" : "4 tasks");
  playSteps(figure, choices, [
    "Each sample gets its own task",
    "Shared labels join the samples into one task",
    "A fixed lookup table restores four tasks"
  ], index => {
    const shared = index === 1;
    const available = Number(figure.select("select").property("value"));
    const used = shared ? 1 : available;
    const worker = d => (d - 1) % used;
    const slot = d => Math.floor((d - 1) / used);
    names.text(d => d <= available ? d : "Off");
    idle.attr("visibility", d => d > used && d <= available ? "visible" : "hidden");
    tasks.text(d => shared ? 1 : d);
    blocks.style("transform", d => "translate(" + (82 + 64 * slot(d)) + "px," +
      (43 + 33 * worker(d)) + "px)");
    const summary = (shared ? "One task" : "Four tasks") + " on " + used +
      (used === 1 ? " worker. " : " workers. ") + samples.slice(0, used).map(i =>
        "Worker " + i + " runs " + samples.filter(d => worker(d) === i - 1)
          .map(d => "S" + d).join(", ")).join(". ") + ".";
    figure.select("[role=status]").text(summary);
    return ms => {
      const elapsed = (ms - 400) / 950;
      fills.attr("width", d => 58 * Math.min(1, Math.max(0, elapsed - slot(d))));
      ids.attr("fill", d => elapsed - slot(d) > 0.5 ? "white" : "currentColor");
      results.selectAll(".estimate").attr("visibility",
        function() { return slot(this.parentNode.__data__) + 1 <= elapsed ? "visible" : "hidden"; });
    };
  });
})();
