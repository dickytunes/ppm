(() => {
  "use strict";
  const plans = document.querySelector(".plan-demo");
  if (plans) {
    const rows = Array.from(plans.querySelectorAll(".plans > div"));
    const currency = new Intl.NumberFormat("en-GB", {style:"currency",currency:"GBP",maximumFractionDigits:0});
    function price() {
      const term = Number(plans.querySelector("input:checked").value);
      const totals = rows.map(row => Number(row.dataset.upfront) + term*Number(row.dataset.monthly));
      const cheapest = Math.min(...totals);
      rows.forEach((row,index) => {
        row.querySelector("dd").textContent = currency.format(totals[index]);
        row.classList.toggle("best",totals[index] === cheapest);
      });
      const difference = Math.abs(totals[0]-totals[1]);
      const upfront = rows[totals.indexOf(cheapest)].dataset.upfront;
      plans.querySelector("output").textContent = "Over "+term+" months, paying £"+upfront+" up front saves "+currency.format(difference)+".";
    }
    plans.addEventListener("change", price);
    window.addEventListener("pageshow",price);
    price();
    plans.hidden = false;
  }
  const stock = document.querySelector(".stock-demo");
  if (stock) {
    const colours = Array.from(stock.querySelectorAll('[name="colour"]'));
    const sizes = Array.from(stock.querySelectorAll('[name="size"]'));
    const available = (colour,size) => colour.dataset.sizes.split(" ").includes(size.value);
    function select() {
      const size = sizes.find(input => input.checked);
      const colour = colours.find(input => input.checked);
      for(const choice of sizes) {
        const inStock = available(colour, choice);
        choice.closest("label").classList.toggle("sold-out", !inStock);
        choice.setAttribute("aria-label","UK "+choice.value+(inStock?", in stock":", sold out"));
      }
      const matches = colours.filter(c => available(c,size)).map(c => c.value);
      const list = new Intl.ListFormat("en-GB", {type:"conjunction"}).format(matches);
      stock.querySelector("output").textContent = (available(colour,size) ? "In stock. " : "Sold out in "+colour.value+". ")+"UK "+size.value+" is available in "+list+".";
    }
    stock.addEventListener("change",select);
    window.addEventListener("pageshow",select);
    select();
    stock.hidden = false;
  }
  const courses = document.querySelector(".course-demo");
  if (courses) {
    const field = courses.querySelector("input");
    const clear = courses.querySelector("button");
    const items = Array.from(courses.querySelectorAll("li"));
    function filter() {
      const words = field.value.trim().toLowerCase().split(/\s+/);
      let count = 0;
      for (const item of items) {
        const terms = [item.querySelector("span").textContent,item.lastChild.textContent,item.dataset.aliases].join(" ").toLowerCase();
        item.hidden = !words.every(word => terms.includes(word));
        if (!item.hidden) count++;
      }
      courses.querySelector("output").textContent = count ? count+(count===1?" course":" courses") : "No matches. Try another subject or clear your search.";
      clear.hidden = !field.value;
    }
    field.addEventListener("input",filter);
    clear.addEventListener("click", () => { field.value = ""; filter(); field.focus(); });
    window.addEventListener("pageshow",filter);
    filter();
    courses.querySelector(".course-controls").hidden = false;
  }
})();
