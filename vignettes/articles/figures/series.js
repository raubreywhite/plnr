diagram("registry-series", ["All pairs", "Available", "Run"], [
  "Four indicators across four locations give 16 pairs",
  "The laboratory only reports national results",
  "Ten series go through the same trend function"
], 331, svg => {
  const colors = [teal, rust, "#455c8a", "#765576"];
  const names = ["GP", "Hospital", "Flu tests", "RSV tests"];
  const positions = [46, 132, 218, 304];
  const streams = svg.append("g");
  const markers = [];
  names.forEach((name, i) => {
    const x = positions[i];
    label(svg, x, 19, name, colors[i], 15).attr("font-weight", 650);
    const end = i < 2 ? 4 : 1;
    ["National", "North", "South", "West"].forEach((place, j) => {
      const y = 47 + 37 * j;
      const g = svg.append("g").style("transform-origin",x+"px "+y+"px");
      const available = j < end;
      box(g, x-38, y-14, 76, 28, available ? colors[i] : "#766451");
      label(g, x, y+5, place, paper, 14);
      const target = (i < 2 ? 4*i+j : 6+i);
      if (available) {
        const lane = 31 + 32*target;
        link(streams, x, 28, lane, 91, colors[i]);
        link(streams, lane, 167, lane, 228, colors[i]);
      }
      markers.push({g, available, x, y, target, color:colors[i]});
    });
  });
  const missing = svg.append("g");
  label(missing,261,105,"No district",rust);
  label(missing,261,126,"test results",rust);
  const action = box(svg, 10, 228, 330, 42, paper);
  const count = label(svg,175,255,"",ink,17).attr("font-weight",650);
  const outputs = svg.append("g");
  markers.filter(m=>m.available).forEach(({color,target}) => {
    const x=31+32*target;
    outputs.append("circle").attr("cx",x).attr("cy",291).attr("r",8).attr("fill",color);
  });
  label(outputs,175,322,"10 results in the report");
  return step => {
    const run = step === 2;
    for (const {g, available, x, y, target} of markers) {
      if (available) {
        const lane = 31 + 32*target;
        g.style("transform", run ? "translate("+(lane-x)+"px,"+(129-y)+"px) rotate(-90deg)" : "none");
      } else {
        g.attr("opacity",step ? 0 : 1).style("transform",step ? "translateY(-28px)" : "none");
      }
    }
    missing.attr("opacity",step === 1 ? 1 : 0);
    streams.attr("opacity",step === 2 ? 1 : 0);
    action.attr("fill",step === 2 ? mint : paper);
    count.text(["16 possible requests","4 + 4 + 1 + 1 = 10 series","Estimate each trend"][step]);
    outputs.attr("opacity",step === 2 ? 1 : 0)
      .style("transform",step === 2 ? "translateY(0)" : "translateY(-30px)");
    return [
      "North, South and West are districts. Pairing every indicator with every location would request six district estimates from the laboratory.",
      "The six district test series are absent. A missing series tells us nothing about how many tests were positive.",
      "The same function runs for each series. The four GP and four hospital estimates join two national laboratory estimates."
    ][step];
  };
});
d3.select("#registry-series-static").property("hidden", true);
