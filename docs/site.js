const html = document.documentElement;
const control = document.getElementById("theme");
const preference = matchMedia("(prefers-color-scheme: dark)");
let manual = false;
function apply(dark) {
  html.dataset.theme = dark ? "dark" : "light";
  control.setAttribute("aria-pressed", String(dark));
  control.textContent = dark ? "☀" : "◐";
}
apply(preference.matches);
preference.addEventListener("change", e => { if (!manual) apply(e.matches); });
control.onclick = () => { manual = true; apply(html.dataset.theme !== "dark"); };
const controls = document.querySelectorAll(".controls button");
for (const step of controls) {
  step.addEventListener("click", () => {
    for (const other of controls) {
      other.setAttribute("aria-pressed", String(step === other));
      document.getElementById(other.getAttribute("aria-controls")).hidden = step !== other;
    }
  });
}
