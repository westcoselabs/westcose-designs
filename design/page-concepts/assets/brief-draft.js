/* Local concept only. Prepare a draft for the visitor's own email client. */
(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const form = $("#brief");
  const fields = form.elements;
  const query = new URLSearchParams(location.search);
  const email = $(".email").getAttribute("href");
  const hints = {
    "": "Share where the work will appear or any sizes you already know.",
    "brand-identity": "Which pieces do you need first? Mention any colors or marks you want to keep.",
    "logo-design": "Where will the mark appear? Mention embroidery, signage or small print.",
    illustration: "What should the artwork show? Add the final size and printing method if known.",
    "apparel-merchandise": "Include garment types, colors, quantities and print locations if you have them.",
    "packaging-labels": "Share dimensions, materials or a link to your vendor’s template if available.",
    "print-design": "Add finished sizes, stock and quantities, or a link to your printer’s specs.",
    "web-interface": "Mention key pages, your preferred platform or an existing website.",
    "game-artwork": "Share the engine, target resolution and any texture or sprite limits."
  };
  const examples = {
    "": "We’re opening a coffee shop this spring. We have a name and a few sketches, and we’d love a logo for our sign and cups.",
    "brand-identity": "We’re opening a record store in July. We need a logo, a color palette and graphics for the bags.",
    "logo-design": "Our coffee shop needs a logo for the front window, takeaway cups and staff aprons.",
    illustration: "I’d like a desert scene for a shirt, with a rattlesnake in front and Joshua trees in the distance.",
    "apparel-merchandise": "We’re printing 50 black tees for our golf club. We need a small chest mark and a larger graphic for the back.",
    "packaging-labels": "We’re launching three hot sauces and need a label for each flavor. We have a bottle template.",
    "print-design": "We’re running a summer night market and need a street poster and a smaller flyer.",
    "web-interface": "We need a three-page site for our bakery with a menu and a way to request custom cakes.",
    "game-artwork": "We need a set of storefront signs and stickers for a coastal town in our skateboarding game."
  };
  const slug = query.get("project");
  const projects = window.workProjects;
  let reference = slug && projects && Object.hasOwn(projects, slug) ? projects[slug] : null;
  const custom = { mnt: "illustration", "lafferty-daniels": "apparel-merchandise", greenfield: "brand-identity", "westcose-world": "game-artwork" };
  const requested = query.get("service") ?? (reference && (custom[slug] || reference.disc[0]));
  fields.service.value = Object.hasOwn(hints, requested) ? requested : "";

  const idea = $("#idea");
  const ready = $(".prepared");
  // Keep the same service when the compact phone picker replaces the desktop radio group.
  const radios = $(".types");
  const picker = document.createElement("select");
  if (radios) {
    picker.setAttribute("aria-label", "Project type");
    for (const radio of fields.service) {
      picker.add(new Option(radio.parentElement.textContent.trim(), radio.value));
    }
    picker.onchange = () => {
      fields.service.value = picker.value;
      prompt();
    };
    radios.append(picker);
  }
  function prompt() {
    const service = fields.service.value;
    if (radios) picker.value = service;
    $("#hint").textContent = hints[service];
    if (document.body.classList.contains("studio")) idea.placeholder = examples[service];
    else $("#example").lastChild.textContent = " “" + examples[service] + "”";
  }
  prompt();

  if (reference) {
    const row = $(".reference");
    row.hidden = false;
    const image = row.querySelector("img");
    image.src = reference.cover.src || "../../content/proof-media/" + reference.cover.f + "-small.webp";
    image.style.backgroundColor = reference.bg;
    row.querySelector("strong").textContent = reference.t;
    row.querySelector("button").onclick = () => {
      reference = null;
      row.hidden = ready.hidden = true;
      idea.focus();
    };
  }

  const required = [idea, $("#name"), $("#email")];
  function validate(input) {
    const value = input.value.trim();
    let error = "";
    if (input === idea && value.length < 20) error = "Describe your project in at least 20 characters.";
    if (input.name === "name" && value.length < 2) error = "Enter your name using at least two characters.";
    if (input.name === "email" && (!input.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)))
      error = "Enter a valid email address, like name@example.com.";
    const message = $("#" + input.id + "-error");
    message.hidden = !error;
    message.textContent = error;
    input.setAttribute("aria-invalid", String(!!error));
    return !error;
  }
  function meter() { $(".meter").textContent = idea.value.length + " / 4000"; }
  meter();
  form.addEventListener("input", event => {
    ready.hidden = true;
    if (event.target === idea) meter();
    if (event.target.getAttribute("aria-invalid") === "true") validate(event.target);
  });
  form.addEventListener("change", event => {
    if (event.target.name === "service") prompt();
  });

  const output = ready.querySelector("textarea");
  const copy = ready.querySelector("button");
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      copy.textContent = "Brief copied";
    } catch {
      output.hidden = false;
      output.select();
      copy.textContent = "Select and copy the text below";
    }
  };
  form.onsubmit = event => {
    event.preventDefault();
    const invalid = required.filter(input => !validate(input));
    if (invalid.length) return invalid[0].focus();
    const read = key => fields[key].value.trim();
    const type = form.querySelector("option:checked")?.textContent || form.querySelector("input:checked").parentElement.textContent.trim();
    const lines = ["Hi Brandon,", "", read("projectSummary"), "", "Project type: " + type];
    if (reference) lines.push("Reference: " + reference.t + " (https://westcosedesigns.com/portfolio/" + reference.s + "/)");
    for (const [key, label] of Object.entries({ company: "Company", timeline: "Timing", budget: "Budget", production: "Production" })) {
      if (read(key)) lines.push(label + ": " + read(key));
    }
    lines.push("", read("name"), read("email"));
    output.value = lines.join("\n");
    output.hidden = true;
    copy.textContent = "Copy brief";
    ready.hidden = false;
    ready.querySelector("[role=status]").focus();
    const subject = read("service") ? "New project — " + type : "New project inquiry";
    location.href = email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(output.value);
  };
  form.querySelector("[type=submit]").disabled = false;
  const mobile = $(".mobile");
  document.addEventListener("click", e => { if (!mobile.contains(e.target)) mobile.open = false; });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && mobile.open) {
      mobile.open = false;
      mobile.querySelector("summary").focus();
    }
  });
})();
