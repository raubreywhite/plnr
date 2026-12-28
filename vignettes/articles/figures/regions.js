(() => {
  function report(id, groups, initial, editable, clinic) {
    const figure = d3.select(id);
    const table = figure.append("table").attr("aria-label", clinic ? "Visits by age" : "Visits by region");
    const header = table.append("thead").append("tr");
    header.append("th").text(clinic ? "Age" : "Region");
    const days = header.selectAll("th.day").data(["Monday", "Tuesday"]).join("th");
    let both = clinic;
    let current = initial;
    if (clinic) {
      days.text(d => d);
    } else {
      days.append("button").attr("type", "button").text(d => d)
        .on("click", (_, day) => { both = day === "Tuesday"; draw(); });
    }
    header.append("th").text("Total");
    const rows = table.append("tbody").selectAll("tr").data(groups).join("tr");
    const names = rows.append("th").attr("scope", "row").append("button")
      .attr("type", "button").text(d => d.name)
      .on("click", (_, d) => { current = d; draw(); });
    const mon = rows.append("td");
    mon.filter(d => d !== editable).text(d => d.mon);
    const input = mon.filter(d => d === editable).append("input").attr("type", "number")
      .attr("inputmode", "numeric").attr("min", 0).attr("max", 99).attr("required", "")
      .attr("aria-label", "Monday visits for " + editable.name + ", 0 to 99")
      .property("value", editable.mon);
    const tue = rows.append("td").text(d => d.tue);
    const totals = rows.append("td").attr("class", "total");
    const chart = figure.append("svg").attr("viewBox", "0 0 320 128").attr("aria-hidden", "true");
    const status = figure.append("div").attr("role", "status").attr("class", "visually-hidden");
    const count = d => d.mon + (both ? d.tue : 0);
    const result = chart.append("text").attr("x", 160).attr("y", 118)
      .attr("text-anchor", "middle").attr("font-weight", 600);
    const path = "M120,4 C120,40 160,32 160,65";
    chart.append("path").attr("d", path).attr("stroke", "#8a1c1c").attr("fill", "none");
    const branch = chart.append("path").attr("d", path).attr("stroke", "#376865")
      .attr("transform", "translate(320 0) scale(-1 1)").attr("fill", "none");
    function draw() {
      rows.classed("selected", d => d === current);
      names.attr("aria-pressed", d => d === current);
      days.select("button").attr("aria-pressed", day => (day === "Tuesday") === both);
      tue.classed("excluded", !both);
      totals.text(count);
      branch.attr("visibility", both ? "visible" : "hidden");
      const n = count(current);
      const columns = Math.min(n, 24);
      const rowCount = Math.ceil(n / 24);
      const start = 76 - (rowCount - 1) * 5;
      const dots = chart.selectAll("circle").data(Array.from({length: n}, (_, i) => i))
        .join("circle").attr("r", 4).attr("class", i => i < current.mon ? "dot" : "dot tuesday")
        .attr("cx", i => 160 + (i % 24 - (columns - 1) / 2) * 11)
        .attr("cy", i => start + Math.floor(i / 24) * 10);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        dots.each(function(i) {
          const dx = (i < current.mon ? 120 : 200) - Number(this.getAttribute("cx"));
          const dy = 5 - Number(this.getAttribute("cy"));
          this.getAnimations().forEach(a => a.cancel());
          this.animate([{transform: "translate(" + dx + "px," + dy + "px)"}, {transform: "none"}],
            {duration: 480, delay: i * 4, easing: "ease-out", fill: "backwards"});
        });
      }
      result.text(current.name + (clinic ? " years" : "") + " · " + (both ?
        current.mon + " + " + current.tue + " = " : "Monday only · ") + n + " visits");
      status.text("Argset: " + (clinic ? "age " : "region ") + current.name + ". " +
        groups.map(d => d.name + ": " + count(d)).join(", ") + " visits.");
    }
    input.on("input", function() {
      if (!this.validity.valid) {
        status.text("Enter a whole number of visits from 0 to 99.");
        return;
      }
      editable.mon = this.valueAsNumber;
      draw();
    }).on("change", function() { this.value = editable.mon; draw(); });
    draw();
    figure.property("hidden", false);
  }
  const regions = [{name: "North", mon: 8, tue: 12}, {name: "South", mon: 15, tue: 18},
    {name: "East", mon: 6, tue: 4}];
  report("#regional-plan", regions, regions[2], regions[1], false);
  const ages = [{name: "0-17", mon: 8, tue: 12}, {name: "18+", mon: 15, tue: 18}];
  report("#clinic-plan", ages, ages[0], ages[0], true);
  d3.select("#clinic-source").property("hidden", true);
})();
