(() => {
  "use strict";
  const viewer = document.querySelector(".viewer");
  if (viewer && typeof viewer.showModal === "function") {
    const trigger = document.querySelector(".view-screens");
    const options = [...viewer.querySelectorAll(".view-options button")];
    const views = viewer.querySelectorAll(".views img");
    function select(index) {
      options.forEach((button, i) => {
        button.setAttribute("aria-pressed", String(i === index));
        views[i].hidden = i !== index;
      });
    }
    options.forEach((button, index) => {
      button.addEventListener("click", () => select(index));
    });
    viewer.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        const index = views[0].hidden ? 0 : 1;
        select(index);
        options[index].focus();
      }
    });
    viewer.addEventListener("click", event => {
      if (event.target !== viewer) return;
      const box = viewer.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) viewer.close();
    });
    viewer.querySelector(".dismiss").addEventListener("click", () => viewer.close());
    trigger.addEventListener("click", () => {
      select(0);
      viewer.showModal();
    });
    trigger.hidden = false;
  }

  const chart = document.querySelector(".compare");
  if (chart) {
    const play = chart.querySelector(".replay");
    const label = play.querySelector("span");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    function stop() {
      clearTimeout(timer);
      chart.classList.remove("playing");
      label.textContent = "Compare in real time";
      play.hidden = motion.matches;
    }
    play.addEventListener("click", () => {
      if (chart.classList.contains("playing")) return stop();
      chart.classList.add("playing");
      label.textContent = "Stop comparison";
      timer = setTimeout(stop, 5800);
    });
    motion.addEventListener("change", stop);
    stop();
  }
})();
