diagram("peak-requests", ["Daily peaks", "Weekly totals"], [
  "Monday 13 December was Norway’s busiest day",
  "Norway’s busiest week ended on 12 December"
], 342, svg => {
  const counts = svg.node().parentNode.dataset;
  const dates = ["6–12 Dec", "13–19 Dec"];
  const format = n => n.toLocaleString("en-GB");
  const panels = ["Norway", "Oslo"].map((place, i) => {
    const panel = svg.append("g").attr("transform", "translate(0," + i * 170 + ")");
    label(panel, 175, 17, place, ink, 17).attr("font-weight", 650);
    const values = counts[place.toLowerCase()].split(",").map(Number);
    const weeks = [values.slice(0, 7), values.slice(7)];
    const totals = weeks.map(days => days.reduce((a, b) => a + b));
    const maximum = Math.max(...values);
    const highest = Math.max(...totals);
    return weeks.map((days, j) => {
      const center = 89 + 172 * j;
      const color = j ? rust : teal;
      const peak = Math.max(...days);
      const group = panel.append("g");
      const bars = group.selectAll("rect").data(days).join("rect")
        .attr("stroke", paper).attr("stroke-width", 0.9).attr("rx", 1);
      const score = label(group, center, 41, "", color, 17);
      const ticks = group.selectAll(".weekday").data(Array.from("MTWTFSS")).join("text")
        .attr("class", "weekday").attr("x", (_, k) => center + (k - 3) * 21)
        .attr("y", 142).attr("font-size", 12).text(day => day);
      label(group, center, 162, dates[j]);
      return weekly => {
        const scale = 76 / (weekly ? highest : maximum);
        const winner = weekly ? totals[j] === highest : peak === maximum;
        let sum = 0;
        bars.attr("x", (_, k) => center + (weekly ? -35 : (k - 3) * 21 - 9))
          .attr("width", weekly ? 70 : 18)
          .attr("height", n => n * scale)
          .attr("y", n => {
            sum = weekly ? sum + n : n;
            return 124 - sum * scale;
          })
          .attr("fill", n => n === peak ? color : j ? "#d9a68d" : "#83b2ab");
        ticks.attr("opacity", weekly ? 0 : 1);
        score.text(format(weekly ? totals[j] : peak)).attr("font-weight", winner ? 750 : 400);
      };
    });
  });
  return step => {
    panels.flat().forEach(update => update(step === 1));
    return step
      ? "Norway recorded 34,160 cases in the first week and 31,125 in the second. Oslo’s busiest day fell in its busiest week, with 7,662 cases."
      : "The dark bars mark the busiest day of each week. Norway peaked at 6,646 cases on 13 December. Oslo peaked at 1,265 on 6 December.";
  };
});
