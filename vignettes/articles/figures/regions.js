(() => {
  const figure = d3.select("#regional-plan");
  const regions = ["North", "South", "East"];
  const monday = [8, 15, 6];
  const tuesday = [12, 18, 4];
  const buttons = figure.select(".controls").selectAll("button").data(regions)
    .join("button").attr("type", "button").text(d => d);
  const chart = figure.select("svg").attr("viewBox", "0 0 340 184")
    .style("max-width", "32rem").style("font-size", "14px");
  chart.selectAll("text").data(["Region", "Mon", "Tue", "Reported visits"]).join("text")
    .attr("y", 23).attr("x", (_, i) => [0, 73, 130, 200][i]).text(d => d);
  const focus = chart.append("rect").attr("class", "moving")
    .attr("width", 340).attr("height", 40).attr("fill", "#eadfd2");
  const rows = chart.selectAll("g").data(regions).join("g")
    .attr("transform", (_, i) => "translate(0," + (56 + 48 * i) + ")");
  const label = (x, value) => rows.append("text").attr("x", x).attr("y", 5).text(value);
  label(0, d => d);
  const first = label(81, "");
  const second = label(134, (_, i) => tuesday[i]);
  const bar = colour => rows.append("rect").attr("class", "moving")
    .attr("height", 17).attr("y", -9).attr("fill", colour);
  const mon = bar("#8a1c1c").attr("x", 200);
  const tue = bar("#b87451");
  const total = label(315, "").attr("font-weight", 600);
  let selected = "East";
  function draw() {
    const both = figure.select("[name=both]").property("checked");
    monday[1] = figure.select("[name=correct]").property("checked") ? 16 : 15;
    const index = regions.indexOf(selected);
    buttons.attr("aria-pressed", d => d === selected);
    focus.style("transform", "translateY(" + (36 + 48 * index) + "px)");
    first.text((_, i) => monday[i]);
    second.attr("text-decoration", both ? null : "line-through");
    mon.attr("width", (_, i) => monday[i] * 3);
    tue.attr("x", (_, i) => 200 + monday[i] * 3).attr("width", (_, i) => both ? tuesday[i] * 3 : 0);
    const counts = monday.map((n, i) => both ? n + tuesday[i] : n);
    total.text((_, i) => counts[i]);
    const action = both ? " adds both days" : " selects Monday";
    const sum = both ? monday[index] + " + " + tuesday[index] + " = " : "";
    figure.select("[role=status]").text("The argset selects " + selected + ". The function" +
      action + " (" + sum + counts[index] + " visits).");
  }
  buttons.on("click", (_, name) => { selected = name; draw(); });
  figure.selectAll("input").on("change", draw);
  draw();
  figure.property("hidden", false);
})();
