(() => {
  const flow = d3.select("#plan-flow");
  const stages = flow.select(".stages");
  const buttons = stages.selectAll("[role=group] button");
  const play = stages.select(".play");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function countdown(figure, before, advance) {
    const clock = figure.insert("div", before).attr("class", "timing")
      .attr("role", "timer").attr("aria-label", "Time to the next step");
    const bar = clock.append("span").append("i");
    const label = clock.append("span");
    let duration = 0, remaining = 0, previous, frame;
    let visible = false, running = false;

    function paint() {
      bar.style("transform", "scaleX(" + (1 - remaining / duration) + ")");
      const text = Math.ceil(remaining / 1000) + "s";
      if (label.text() !== text) label.text(text);
    }
    function tick() {
      const now = performance.now();
      remaining -= now - previous;
      previous = now;
      if (remaining <= 0) return advance();
      paint();
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      clock.style("visibility", duration ? "visible" : "hidden");
      if (!duration) return;
      paint();
      if (running && visible && !document.hidden) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      const height = Math.min(entry.rootBounds.height, entry.boundingClientRect.height);
      const inView = entry.isIntersecting && entry.intersectionRect.height >= 0.8 * height;
      if (visible === inView) return;
      visible = inView;
      sync();
    }, {rootMargin: "-56px 0px -8px", threshold: Array.from({length: 101}, (_, i) => i / 100)});
    observer.observe(figure.node());
    document.addEventListener("visibilitychange", sync);
    return (on, ms) => {
      running = on;
      if (ms !== undefined) remaining = duration = ms;
      sync();
    };
  }

  const planTitle = flow.insert("div", ".stages").attr("class", "scene-title");
  const titles = [
    "Two analyses of the same data",
    "Inputs to each function call",
    "An argset for each age group",
    "Total visits by age group"
  ];
  const captions = [
    "A plan specifies the data sources and the analyses to run. Here both analyses use the same data. Each returns its own result.",
    "Each analysis pairs an argument set (argset) with an action function. The function takes two inputs, the shared data and its own argset.",
    "The table contains Monday’s and Tuesday’s visits for both groups. Each argset tells the function which age group to select.",
    "The function selects the records for the age in each argset. The first call returns 20 visits for children. The second returns 33 for adults."
  ];
  const labels = flow.selectAll("[data-role]").each(function() {
    this.dataset.value = this.textContent;
  });
  const clinic = flow.select("#clinic-plan");
  const child = flow.select(".lane");
  const original = captions[3];
  let corrected = false;
  flow.select("svg").attr("role", "group");
  function correction() {
    const monday = corrected ? 9 : 8;
    planTitle.text(corrected ? "One more visit in the 0–17 group" : titles[3]);
    clinic.select("text").text("Ages 0–17 · " + monday + ", 12");
    child.select("[data-task]").attr("data-value", monday + " + 12").text(monday + " + 12");
    child.select(".answer").text((monday + 12) + " visits");
    child.select(".action").classed("changed", corrected);
    clinic.attr("aria-label", corrected ? "Restore Monday’s count from 9 to 8" : "Correct Monday’s count from 8 to 9");
    captions[3] = corrected ?
      "Monday’s extra visit belongs to a child. Both calls receive the new table. Only the children’s total changes, from 20 to 21. Select the counts again to undo." :
      original + " Select the children’s counts to correct Monday from 8 to 9.";
    flow.select("figcaption").attr("role", "status").text(captions[3]);
    flow.select("#plan-desc").text(captions[3]);
  }
  function toggleCount() {
    corrected = !corrected;
    correction();
    if (reduced.matches) return;
    flow.node().getAnimations({subtree: true}).forEach(a => a.cancel());
    flow.selectAll(".shared").each(function() {
      this.animate([{strokeDasharray: 154, strokeDashoffset: 154}, {strokeDasharray: 154, strokeDashoffset: 0}],
        {duration: 550});
    });
    child.selectAll("[data-task], .answer").each(function(_, i) {
      this.animate([{opacity: 0}, {opacity: 1}], {duration: 350, delay: 550 + 350 * i, fill: "backwards"});
    });
  }
  clinic.on("click", () => { if (step === 3) toggleCount(); })
    .on("keydown", event => {
      if (step === 3 && ["Enter", " "].includes(event.key)) {
        event.preventDefault();
        toggleCount();
      }
    });
  let step = 0;
  let playing = false;
  const planClock = countdown(flow, "svg", () => {
    show(step + 1);
    playback(step !== 3, true);
  });

  function show(next) {
    step = next;
    planTitle.text(titles[step]);
    const simple = step === 0;
    clinic.attr("role", step === 3 ? "button" : null).attr("tabindex", step === 3 ? 0 : null);
    if (step !== 3) clinic.attr("aria-label", null);
    clinic.select(".edit").attr("visibility", step === 3 ? null : "hidden");
    if (step === 3) correction();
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
        this.animate([{opacity: 0, transform: "translateY(5px)"}, {opacity: 1, transform: "translateY(0)"}],
          {duration: 480, delay, fill: "backwards", easing: "ease-out"});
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

  function playback(on, reset = false) {
    playing = on;
    play.text(on ? "Pause" : step === 3 ? "Replay" : "Play");
    planClock(on, step === 3 ? 0 : reset ? 6500 : undefined);
  }
  buttons.each(function(_, i) {
    d3.select(this).on("click", () => { show(i); playback(false, true); });
  });
  play.on("click", () => {
    const replay = step === 3;
    if (replay) { corrected = false; correction(); show(0); }
    playback(!playing, replay);
  });
  stages.property("hidden", false);
  show(reduced.matches ? 3 : 0);
  playback(!reduced.matches, true);
  d3.select('main a[href="#plan-flow"]').on("click", () => {
    show(3);
    playback(false);
  });

  reduced.addEventListener("change", () => {
    if (reduced.matches) { show(3); playback(false); }
  });

  const report = d3.select("#regional-plan");
  const reportTitle = report.insert("div", ".modes").attr("class", "scene-title");
  const svg = report.select("svg");
  const rules = report.select(".rules");
  const regions = [
    {name: "North", mon: 8, tue: 12},
    {name: "South", mon: 15, tue: 18},
    {name: "East", mon: 6, tue: 4},
    {name: "West", mon: 11, tue: 8}
  ];
  const scenes = [
    {title: "North’s visits over two days", size: 1, both: true,
      caption: "Each mark represents one visit. North recorded 8 visits on Monday and 12 on Tuesday."},
    {title: "Copying north.R for South", size: 2, both: true,
      caption: "The analyst changes the file the script reads. South’s 15 visits on Monday and 18 on Tuesday give 33."},
    {title: "A third script for East", size: 3, both: true,
      caption: "All three scripts add the counts for Monday and Tuesday. East recorded 6 visits on Monday and 4 on Tuesday."},
    {title: "Only East includes Tuesday", size: 3,
      caption: "The report changes to Monday only. The analyst edits north.R and south.R but misses east.R."},
    {title: "East and West include Tuesday", size: 4,
      caption: "The analyst copies east.R for West. West’s report includes 8 Tuesday visits, giving 19 instead of 11."},
    {title: "Monday only in all four regions", size: 4, shared: true,
      caption: "The plan calls the same function for each region. It counts Monday’s visits, so East reports 6 and West reports 11."},
    {title: "South’s Monday count rises from 15 to 16", size: 4, shared: true, corrected: true,
      caption: "The clinic corrects its file. Running the same plan again changes only the total for South."}
  ];
  let scene, shared, commonPeriod, active;
  let running = false;
  const reportClock = countdown(report, ".network", () => present(scene + 1));

  function correctSouth() {
    stopReport();
    const south = regions[1];
    south.mon = south.mon === 15 ? 16 : 15;
    drawReport("South’s Monday count",
      "South now has " + south.mon + " visits on Monday. The reporting period and the other totals stay the same.");
  }

  function drawReport(title, explanation) {
    reportTitle.text(title);
    const n = active.length;
    const x = i => 440 * (i + 0.5) / n;
    const both = d => shared ? commonPeriod : d.both;
    const total = d => d.mon + (both(d) ? d.tue : 0);
    const files = svg.selectAll(".file").data(active, d => d.name).join(enter => {
      const file = enter.append("g").attr("class", "file");
      file.append("path").attr("class", "route");
      const source = file.append("g").attr("class", "input");
      const south = source.filter(d => d.name === "South")
        .attr("role", "button").attr("tabindex", 0).on("click", correctSouth)
        .on("keydown", event => {
          if (["Enter", " "].includes(event.key)) { event.preventDefault(); correctSouth(); }
        });
      south.append("rect").attr("x", -51).attr("y", 1).attr("width", 102).attr("height", 62).attr("rx", 3);
      source.append("text").attr("class", "name").attr("y", 24);
      source.append("text").attr("class", "mon").attr("x", -23).attr("y", 52);
      source.append("text").attr("class", "tue").attr("x", 23).attr("y", 52);
      file.append("text").attr("class", "visit-total").attr("y", 377);
      file.append("text").attr("y", 399).text("visits");
      return file;
    });
    files.each(function(d, i) {
      const file = d3.select(this);
      const center = x(i);
      const bend = shared ? 220 - center : 0;
      const path = "M0,65 C0,91 " + bend + ",81 " + bend + ",111 V183 C" +
        bend + ",212 0,202 0,232";
      const previous = this.center;
      const changed = previous !== center || this.bend !== bend || this.count !== total(d) || this.shared !== shared;
      file.attr("transform", "translate(" + center + ",0)");
      const route = file.select(".route");
      const oldPath = route.attr("d");
      route.attr("d", path);
      file.select(".input[role=button]").attr("aria-label", d.mon === 15 ?
        "Correct South on Monday from 15 to 16 visits" : "Restore South on Monday to 15 visits");
      file.select(".name").text(d.name);
      file.select(".mon").text("● " + d.mon);
      file.select(".tue").text("■ " + d.tue);
      file.select(".visit-total").text(total(d));
      if (!changed) return;
      this.center = center;
      this.bend = bend;
      this.count = total(d);
      this.shared = shared;
      this.getAnimations({subtree: true}).forEach(a => a.cancel());
      const visits = file.selectAll(".visit").data(
        Array.from({length: total(d)}, (_, j) => j)).join("rect")
        .attr("class", j => j < d.mon ? "visit mon" : "visit tue")
        .attr("width", 10).attr("height", 10).attr("rx", j => j < d.mon ? 5 : 1);
      visits.each(function(j) {
        const dx = (j % 5 - 2) * 15;
        const dy = 340 - Math.floor(j / 5) * 15;
        const mark = d3.select(this).attr("x", dx - 5).attr("y", dy - 5);
        if (reduced.matches) return;
        const start = j < d.mon ? -23 : 23;
        const points = [[start, 64], [0, 82], [bend, 119], [bend, 178], [0, 223], [dx, dy]];
        mark.node().animate(points.map(([a,b]) => ({
          transform: "translate(" + (a - dx) + "px," + (b - dy) + "px)"
        })), {duration: 1000, delay: 330 + j * 24, fill: "backwards", easing: "ease-in-out"});
      });
      if (reduced.matches) return;
      if (oldPath && oldPath !== path) {
        route.node().animate([{d: 'path("' + oldPath + '")'}, {d: 'path("' + path + '")'}],
          {duration: 330, easing: "ease-in-out"});
      }
      this.animate(previous == null ? [{opacity: 0}, {opacity: 1}] :
        [{transform: "translateX(" + previous + "px)"}, {transform: "translateX(" + center + "px)"}],
        {duration: 330, easing: "ease-out"});
      file.select(".visit-total").node().animate(
        [{opacity: 0, transform: "translateY(6px)"}, {opacity: 1, transform: "translateY(0)"}],
        {duration: 350, delay: 1300, fill: "backwards", easing: "ease-out"});
    });

    rules.selectAll(".departing").remove();
    const split = !rules.select(".shared").empty() && !shared;
    const choices = rules.selectAll("button").data(shared ? [regions[0]] : active).join(enter => {
      const button = enter.append("button").attr("type", "button");
      button.append("b");
      button.append("span");
      if (split && !reduced.matches) button.each(function(_, i) {
        this.animate([{left: "50%", opacity: 0}, {left: x(i) / 4.4 + "%", opacity: 1}],
          {duration: 420, easing: "ease-in-out"});
      });
      return button;
    }, update => update, exit => {
      if (reduced.matches || !shared) return exit.remove();
      exit.classed("departing", true).attr("inert", "").each(function() {
        const merge = this.animate([{left: this.style.left, opacity: 1}, {left: "50%", opacity: 0}],
          {duration: 420, easing: "ease-in-out", fill: "forwards"});
        merge.onfinish = () => this.remove();
      });
    });
    choices.style("left", (_, i) => (shared ? 50 : x(i) / 4.4) + "%")
      .style("width", (shared ? 54 : Math.min(32, 94 / n)) + "%")
      .classed("shared", shared)
      .on("click", (_, d) => {
        stopReport();
        if (shared) commonPeriod = !commonPeriod;
        else d.both = !d.both;
        drawReport((both(d) ? "Both days in " : "Monday only in ") + (shared ? "all regions" : d.name),
          shared ? "One edit changes the period for every region." :
            "Only " + d.name + " changed. Each other script still uses its own reporting period.");
      });
    choices.select("b").text(d => shared ? "Action function" : d.name.toLowerCase() + ".R");
    choices.select("span").text(d => both(d) ? "Both days" : "Monday");
    report.select(".scripts").text(["", "One script", "Two scripts", "Three scripts", "Four scripts"][n]).attr("aria-pressed", !shared);
    report.select(".common").attr("aria-pressed", shared);
    report.select("figcaption span").text(explanation);
    report.select(".visually-hidden").text(" " + active.map(d => d.name + " " + total(d) + " visits").join(", "));
  }

  function stopReport() {
    running = false;
    reportClock(false, 0);
    report.select(".play").text("Replay");
  }
  function present(i) {
    scene = i;
    const current = scenes[i];
    shared = Boolean(current.shared);
    commonPeriod = false;
    regions[1].mon = current.corrected ? 16 : 15;
    active = regions.slice(0, current.size);
    active.forEach(d => { d.both = current.both || d.name === "East" || d.name === "West"; });
    if (i === scenes.length - 1) stopReport();
    drawReport(current.title, current.caption);
    if (running) reportClock(true, current.both ? 4800 : 6500);
  }
  report.selectAll(".scripts, .common").on("click", function() {
    stopReport();
    shared = this.classList.contains("common");
    drawReport(shared ? "A shared reporting period" : "Reporting periods by script",
      shared ? "The plan calls one function with each region’s argset. Select its period to change every report." :
      "Each script controls its own reporting period. Select a period to edit one script.");
  });
  function pauseReport() {
    running = false;
    reportClock(false);
    report.select(".play").text("Play");
  }
  report.on("focusin", event => {
    if (running && !event.target.matches(".play")) pauseReport();
  });
  report.select(".play").on("click", () => {
    if (running) return pauseReport();
    running = true;
    if (report.select(".play").text() === "Replay") present(0);
    else reportClock(true);
    report.select(".play").text("Pause");
  });
  report.property("hidden", false);
  d3.select("#script-example").property("hidden", true);
  if (reduced.matches) present(scenes.length - 1);
  else {
    running = true;
    report.select(".play").text("Pause");
    present(0);
  }
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      report.node().getAnimations({subtree: true}).forEach(a => a.cancel());
      present(scenes.length - 1);
    }
  });
})();
