diagram("clinic-filter", ["Under 18", "0-17", "18+"], [
  "“Under 18” matches no records",
  "“0-17” selects the two counts for children",
  "“18+” selects the two counts for adults"
], 226, svg => {
  const days = ["Monday", "Tuesday"];
  const ages = ["0-17", "18+"];
  const counts = [8, 15, 12, 18];
  const records = counts.map((value, i) => {
    const x = 49 + 84 * i;
    const color = i % 2 ? rust : teal;
    const route = link(svg, x, 99, 175, 151, color);
    const card = svg.append("g");
    box(card, x - 36, 32, 72, 68, i % 2 ? peach : mint);
    label(card, x, 55, ages[i % 2], color);
    label(card, x, 85, value, color, 23).attr("font-weight", 650);
    return {route, card};
  });
  days.forEach((day, i) => label(svg, 91 + i * 168, 21, day));
  const total = box(svg, 73, 151, 204, 65, paper);
  const empty = label(svg, 175, 175, "No matching ages");
  const plus = label(svg, 175, 175, "+");
  const numbers = svg.selectAll(".count").data(counts).join("text")
    .attr("class", "count").attr("font-weight", 650).text(d => d);
  const result = label(svg, 175, 202, "", teal, 21).attr("font-weight", 650);
  return step => {
    records.forEach(({route, card}, i) => {
      const keep = i % 2 === step - 1;
      card.attr("opacity", keep || !step ? 1 : 0.45);
      route.attr("opacity", keep ? 1 : 0);
    });
    const selected = counts.filter((_, i) => i % 2 === step - 1);
    total.attr("fill", [paper, mint, peach][step]);
    empty.attr("opacity", step ? 0 : 1);
    plus.attr("opacity", step ? 1 : 0);
    numbers.attr("opacity", (_, i) => i % 2 === step - 1 ? 1 : 0)
      .style("transform", (_, i) => i % 2 === step - 1
        ? "translate(" + (i < 2 ? 147 : 203) + "px,175px)"
        : "translate(" + (49 + 84 * i) + "px,85px)");
    result.text(selected.reduce((a, b) => a + b, 0) + " visits").attr("fill", step === 1 ? teal : rust);
    return [
      "The file uses 0-17 for children. The sum of an empty selection is zero, even though children visited on both days.",
      "The children’s label selects 8 visits on Monday and 12 on Tuesday. The total is 20.",
      "The same function now adds 15 and 18. Only the age in the argset changed. The adult total is 33."
    ][step];
  };
});
