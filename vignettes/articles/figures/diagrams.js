const ink = "#231c16", teal = "#23615e", rust = "#984121";
const mint = "#d1e7e4", peach = "#f5decd", paper = "#fffcf5";
function diagram(id, labels, titles, height, build) {
  const figure = d3.select("#" + id);
  const controls = figure.append("div").attr("class", "controls").attr("role", "group")
    .attr("aria-label", "Figure steps");
  const buttons = controls.selectAll("button").data(labels).join("button")
    .attr("type", "button").text(d => d);
  const svg = figure.append("svg").attr("class", "diagram").attr("aria-hidden", true)
    .attr("viewBox", "0 0 350 " + height);
  const status = figure.append("div").attr("role", "status");
  const draw = build(svg);
  playSteps(figure, buttons, titles, step => { status.text(draw(step)); });
}

function label(root, x, y, text, color = ink, size = 15) {
  return root.append("text").attr("x", x).attr("y", y).attr("fill", color)
    .attr("font-size", size).text(text);
}
function box(root, x, y, width, height, fill) {
  return root.append("rect").attr("x", x).attr("y", y).attr("width", width)
    .attr("height", height).attr("fill", fill).attr("rx", 5).attr("class", "node");
}
function link(root, x1, y1, x2, y2, color) {
  const middle = (y1 + y2) / 2;
  return root.append("path").attr("fill", "none").attr("stroke", color).attr("stroke-width", 2)
    .attr("d", "M" + x1 + "," + y1 + " C" + [x1, middle, x2, middle, x2, y2].join(" "));
}
