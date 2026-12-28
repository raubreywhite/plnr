function countdown(figure, before, advance, progress) {
  const clock = figure.insert("div", before).attr("class", "timing")
    .attr("role", "timer").attr("aria-label", "Time to the next step");
  const bar = clock.append("span").append("i");
  const label = clock.append("span");
  let duration = 0, remaining = 0, previous, frame;
  let visible = false, running = false;

  function paint() {
    bar.style("transform", "scaleX(" + (1 - remaining / duration) + ")");
    if (progress) progress(duration - remaining);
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

function playSteps(figure, buttons, titles, render) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const title = figure.classed("guided", true).insert("div", ":first-child")
    .attr("class", "scene-title");
  const play = figure.select(".controls").append("button").attr("type", "button")
    .attr("class", "play");
  let animate;
  const timer = countdown(figure, ":scope > svg", () => show(step + 1), elapsed => {
    if (animate) animate(elapsed);
  });
  let step = 0, playing = !reduced.matches;

  function update(ms) {
    const finished = step === titles.length - 1;
    if (finished) playing = false;
    play.text(finished ? "Replay" : playing ? "Pause" : "Play");
    timer(playing, finished ? 0 : ms);
  }
  function show(index) {
    step = index;
    title.text(titles[step]);
    buttons.attr("aria-pressed", (_, i) => i === step);
    const frame = render(step);
    animate = playing && !reduced.matches && index < titles.length - 1 ? frame : null;
    if (frame && !animate) frame(Infinity);
    update(6000);
  }
  function pause() {
    playing = false;
    update();
  }
  buttons.on("click", function() {
    playing = false;
    show(buttons.nodes().indexOf(this));
  });
  play.on("click", () => {
    playing = !playing;
    if (step === titles.length - 1) show(0);
    else update();
  });
  figure.on("focusin", event => {
    if (event.target !== play.node()) pause();
  });
  figure.select("select").on("change", () => {
    playing = false;
    show(step);
  });
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      playing = false;
      show(step);
    }
  });
  show(0);
  figure.property("hidden", false);
}
