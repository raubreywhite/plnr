diagram("registry-work", ["Report", "Reader", "Method", "Plan"], [
  "Three registries supply the weekly report",
  "The hospital renames its admission date field",
  "The methods team changes the trend calculation",
  "The report now needs district results"
], 397, svg => {
  const routes = [];
  function connect(x, y, endX, endY, owner) {
    const path = link(svg, x, y, endX, endY, "#948573");
    const pulse = svg.append("circle").attr("r", 4.5).attr("fill", rust).attr("opacity", 0);
    routes.push({path, owner, pulse});
  }
  const nodes = [];
  function node(x, y, width, name, detail, owner) {
    const g = svg.append("g");
    const rect = box(g, x - width / 2, y, width, 55, paper);
    label(g, x, y + 21, name, ink, 14).attr("font-weight", 650);
    const value = label(g, x, y + 42, detail, teal, 14);
    nodes.push({rect, owner});
    return value;
  }
  const teams = ["GP", "Hospital", "Laboratory"];
  const fields = ["Consultations", "Admissions", "Test results"];
  teams.forEach((team, i) => {
    const x = 60 + 115 * i;
    connect(x, 45, x, 69, i === 1 ? 1 : 0);
    connect(x, 124, 93, 164, i === 1 ? 1 : 0);
    label(svg, x, 20, team, ink, 15).attr("font-weight", 650);
    label(svg, x, 39, fields[i], ink, 13);
    node(x, 69, 106, "Reader", team + " team", i === 1 ? 1 : 0);
  });
  connect(93, 219, 138, 260, 1);
  connect(257, 219, 212, 260, 2);
  connect(175, 315, 175, 351, 3);
  node(93, 164, 161, "Data contract", "Same columns", 0);
  const method = node(257, 164, 151, "Methods team", "Trend estimate", 2);
  const plan = node(175, 260, 242, "Surveillance team", "Plan for the report", 3);
  box(svg,54,351,242,37,paper);
  label(svg,175,374,"Weekly report").attr("font-weight",650);
  return step => {
    method.text(step === 2 ? "Revised trend" : "Trend estimate");
    plan.text(step === 3 ? "Add district analyses" : "Plan for the report");
    for (const {rect, owner} of nodes) {
      const active = step && step === owner;
      rect.attr("fill", active ? peach : paper)
        .attr("stroke", active ? rust : "#bcb2a3").attr("stroke-width", active ? 2 : 1);
    }
    for (const {path, owner, pulse} of routes) {
      const active = !step || step === owner;
      path.attr("stroke", active ? teal : "#cfc4b5");
      pulse.node().getAnimations().forEach(a => a.cancel());
      if (active && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const route = path.node();
        const length = route.getTotalLength();
        const points = Array.from({length: 21}, (_, i) => {
          const {x,y} = route.getPointAtLength(length * i / 20);
          return {transform: "translate(" + x + "px," + y + "px)", opacity: i === 20 ? 0 : 1};
        });
        const y = route.getPointAtLength(0).y;
        pulse.node().animate(points, {duration: 830, delay: (y-45)*10});
      }
    }
    return [
      "Each registry team reads its own files. The surveillance team combines the standardised tables with the trend method.",
      "The hospital team updates its reader. The same admission must still land in the same week. The other readers stay as they were.",
      "The methods team fits the new trend to the same tables. Compare the two estimates for the same series.",
      "The surveillance team adds district analyses to the plan. The readers and the trend method stay the same."
    ][step];
  };
});
d3.select("#registry-work-static").property("hidden", true);
