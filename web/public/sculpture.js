(() => {
  "use strict";
  const button = document.querySelector(".sculpture");
  const canvas = button.querySelector("canvas");
  const image = button.querySelector(".pose");
  const label = button.querySelector(".interact span");
  const slider = document.querySelector(".assembly");
  const exhibit = button.closest(".exhibit");
  const context = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const open = image.src;
  const closed = new Image();
  const strip = new Image();
  const frameCount = Number(slider.max);
  let ready = false;
  let loading;
  let current = frameCount;
  let goal = frameCount;
  let animation;
  let request = 0;

  // Full resolution at rest. Only decode the intermediate frames on intent.
  function prepare() {
    if (!closed.src) closed.src = "assets/cube/closed.webp";
    if (!context || reduced.matches || loading) return;
    const width = button.offsetWidth < 450 ? 380 : 560;
    canvas.width = width;
    canvas.height = width * .9;
    strip.src = "assets/cube/sequence-" + width + ".webp";
    loading = strip.decode().then(() => { ready = true; }).catch(() => {
      // Both poses remain accessible when an optional animation cannot load.
      loading = null;
      slider.hidden = true;
    });
  }

  function draw(frame) {
    slider.value = frameCount - Math.round(frame);
    const index = Math.min(34, Math.max(0, Math.round(frame) - 1));
    const w = canvas.width;
    const h = canvas.height;
    context.clearRect(0, 0, w, h);
    context.drawImage(strip, (index % 5) * w, Math.floor(index / 5) * h, w, h, 0, 0, w, h);
    canvas.hidden = false;
    image.hidden = true;
  }

  function finish() {
    current = goal;
    slider.value = frameCount - goal;
    const closedState = !goal;
    image.src = closedState ? closed.src : open;
    image.alt = closedState ? "Assembled cube with Pixel Perfect Media mark" : "Exploded cube of silver, graphite, white and orange blocks";
    image.hidden = false;
    canvas.hidden = true;
    button.classList.toggle("is-closed", closedState);
  }

  function transition() {
    if (!ready || reduced.matches || current === goal) return finish();
    const from = current;
    const duration = 765 * Math.sqrt(Math.abs(goal - from) / frameCount);
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      if (t >= 1 || reduced.matches) return finish();
      current = from + (goal - from) * (.5 - Math.cos(t * Math.PI) / 2);
      draw(current);
      animation = requestAnimationFrame(tick);
    }
    animation = requestAnimationFrame(tick);
  }

  function updateAction() {
    label.textContent = goal ? "Assemble" : "Disassemble";
    button.setAttribute("aria-label", label.textContent + " the cube");
  }
  // The slider and button share the sequence so either can interrupt the other.
  slider.addEventListener("input", async () => {
    const id = ++request;
    cancelAnimationFrame(animation);
    prepare();
    if (!ready) await loading;
    if (id !== request) return;
    if (!ready || reduced.matches) return finish();
    current = frameCount - slider.valueAsNumber;
    goal = current < frameCount / 2 ? 0 : frameCount;
    updateAction();
    if (current === 0 || current === frameCount) return finish();
    draw(current);
  });
  slider.addEventListener("focus", prepare);
  slider.addEventListener("pointerdown", prepare);
  slider.hidden = !context || reduced.matches;
  reduced.addEventListener("change", () => {
    slider.hidden = !context || reduced.matches;
    if (reduced.matches && current !== goal) {
      cancelAnimationFrame(animation);
      finish();
    }
  });
  button.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    const x = event.offsetX / button.clientWidth;
    const side = x < .4 ? "left" : x > .6 ? "right" : "centre";
    if (exhibit.dataset.side !== side) exhibit.dataset.side = side;
  });
  button.addEventListener("pointerleave", () => delete exhibit.dataset.side);
  button.addEventListener("pointerenter", prepare);
  button.addEventListener("focus", prepare);
  button.addEventListener("pointerdown", prepare);
  button.addEventListener("click", async () => {
    prepare();
    const id = ++request;
    cancelAnimationFrame(animation);
    goal = !goal ? frameCount : 0;
    updateAction();
    if (!goal && (!closed.complete || !closed.naturalWidth)) {
      try { await closed.decode(); }
      catch {
        if (id === request) {
          goal = frameCount;
          label.textContent = "Assemble";
          button.setAttribute("aria-label", "Assemble the cube");
          finish();
        }
        return;
      }
    }
    if (loading && !ready && !reduced.matches) {
      // Allow the first tap to animate, even without a preceding hover.
      await Promise.race([loading, new Promise(done => setTimeout(done, 360))]);
    }
    if (id === request) transition();
  });
  button.disabled = false;
})();
