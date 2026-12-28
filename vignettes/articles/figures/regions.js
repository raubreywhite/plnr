(() => {
  const flow = d3.select("#plan-flow");
  const stages = flow.select(".stages");
  const buttons = stages.selectAll("[role=group] button");
  const play = stages.select(".play");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const captions = [
    "A plan specifies the data sources and the analyses to run. Here both analyses use the same data. Each returns its own result.",
    "Each analysis pairs an argument set (argset) with an action function. The function takes two inputs, the shared data and its own argset.",
    "The table contains Monday’s and Tuesday’s visits for both groups. Each argset tells the function which age group to select.",
    "The function selects the records for the age in each argset. The first call returns 20 visits for children. The second returns 33 for adults."
  ];
  const labels = flow.selectAll("[data-role]").each(function() {
    this.dataset.value = this.textContent;
  });
  let step = 0;
  let timer;
  let playing = false;
  let visible = false;

  function show(next) {
    step = next;
    const simple = step === 0;
    buttons.attr("aria-pressed", (_, i) => i === step);
    flow.select("figcaption").text(captions[step]);
    flow.select("#plan-desc").text(captions[step]);
    flow.select(".data-label").attr("visibility", step < 2 ? null : "hidden");
    flow.selectAll(".counts").attr("visibility", step < 2 ? "hidden" : null);
    flow.selectAll(".inside").attr("visibility", simple ? "hidden" : null);
    flow.selectAll(".analysis").attr("y", simple ? 231 : 189).attr("height", simple ? 108 : 192);
    flow.selectAll(".lane > .term:first-of-type").attr("y", simple ? 291 : 213);
    flow.selectAll(".shared").attr("d", simple ? "M101 159V229" : "M20 159V313");
    flow.selectAll(".outgoing").attr("d", simple ? "M101 339V416" : "M101 371V416");
    flow.selectAll(".answer").attr("visibility", step === 3 ? null : "hidden");
    labels.text(function() {
      const {role, task, value} = this.dataset;
      return step < 2 ? role : step === 2 && task ? task : value;
    });
    flow.node().getAnimations({subtree: true}).forEach(a => a.cancel());
    if (reduced.matches) return;
    function reveal(selector, delay) {
      flow.selectAll(selector).each(function() {
        this.animate([{opacity: 0}, {opacity: 1}], {duration: 480, delay, fill: "backwards"});
      });
    }
    function trace(selector, delay) {
      flow.selectAll(selector).each(function() {
        const length = this.getTotalLength();
        this.animate([{strokeDasharray: length, strokeDashoffset: length},
          {strokeDasharray: length, strokeDashoffset: 0}], {duration: 650, delay, fill: "backwards"});
      });
    }
    if (step === 1) reveal(".inside", 0);
    if (step === 2) reveal("[data-role], .counts", 0);
    if (step === 3) {
      trace(".shared, .argument", 0);
      reveal("[data-task]", 650);
      trace(".outgoing", 1100);
      reveal(".answer", 1750);
    }
  }

  function playback(on) {
    clearInterval(timer);
    playing = on;
    play.text(on ? "Pause" : step === 3 ? "Replay" : "Play");
    if (on && visible) {
      timer = setInterval(() => {
        show(step + 1);
        if (step === 3) playback(false);
      }, 6500);
    }
  }
  buttons.each(function(_, i) {
    d3.select(this).on("click", () => { show(i); playback(false); });
  });
  play.on("click", () => {
    if (step === 3) show(0);
    playback(!playing);
  });
  stages.property("hidden", false);
  show(reduced.matches ? 3 : 0);
  playback(!reduced.matches);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.55;
    playback(playing);
  }, {threshold: 0.55});
  observer.observe(flow.select("svg").node());

  reduced.addEventListener("change", () => {
    if (reduced.matches) { show(3); playback(false); }
  });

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
    const status = figure.append("div").attr("role", "status");
    const count = d => d.mon + (both ? d.tue : 0);
    function draw() {
      rows.classed("selected", d => d === current);
      names.attr("aria-pressed", d => d === current);
      days.select("button").attr("aria-pressed", day => (day === "Tuesday") === both);
      tue.classed("excluded", !both);
      totals.text(count);
      status.text(current.name + (clinic ? " years" : "") + " · " + (both ?
        current.mon + " + " + current.tue + " = " : "Monday only · ") + count(current) + " visits");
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
