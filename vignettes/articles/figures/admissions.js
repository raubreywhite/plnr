(() => {
  const figure = d3.select("#admissions");
  const chart = figure.select("svg").attr("viewBox", "0 0 330 157")
    .style("max-width", "30rem").style("font-size", "14px");
  const counts = chart.attr("data-counts").split(",").map(Number);
  const weeks = [0, 1, 2];
  const buttons = figure.select(".controls").selectAll("button").data(weeks)
    .join("button").attr("type", "button").text(i => "By " + (i + 1) * 7 + " Jan");
  const bars = chart.selectAll("g").data(weeks).join("g")
    .attr("transform", i => "translate(0," + (29 + 46 * i) + ")");
  bars.append("text").attr("y", 5).text(i => "Week " + (i + 1));
  const scale = 213 / Math.max(...counts);
  for (const i of weeks) {
    bars.append("rect").attr("class", "moving").attr("y", -12).attr("height", 24)
      .attr("x", j => 62 + (i ? counts[(i - 1) * 3 + j] : 0) * scale)
      .attr("fill", ["#8a1c1c", "#bc7760", "#cfb284"][i]);
  }
  const labels = bars.append("text").attr("x", 283).attr("y", 5);
  function draw(_, day) {
    buttons.attr("aria-pressed", i => i === day);
    bars.each(function(j) {
      d3.select(this).selectAll("rect").attr("width", (_, i) => {
        const previous = i ? counts[(i - 1) * 3 + j] : 0;
        return i <= day ? (counts[i * 3 + j] - previous) * scale : 0;
      });
    });
    labels.text(j => j <= day ? counts[day * 3 + j] : "");
    figure.select("[role=status]").text("Admissions reported by " + (day + 1) * 7 +
      " January 2024. " + weeks.slice(0, day + 1).map(j =>
        "Week " + (j + 1) + ": " + counts[day * 3 + j]).join(". ") + ".");
  }
  buttons.on("click", draw);
  draw(null, 0);
  figure.property("hidden", false);
})();
