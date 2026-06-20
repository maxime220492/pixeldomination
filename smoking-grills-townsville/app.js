// Mobile nav toggle
const navToggle = document.getElementById("navToggle");
const nav = document.getElementById("nav");
if (navToggle && nav) {
  navToggle.addEventListener("click", () => nav.classList.toggle("open"));
  nav.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => nav.classList.remove("open"))
  );
}

// Current year in footer
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// "Open now" live status — trading Tue–Sat, 5:00pm–8:30pm
(function openStatus() {
  const pill = document.getElementById("status-pill");
  if (!pill) return;
  const now = new Date();
  const day = now.getDay(); // 0 = Sun ... 6 = Sat
  const minutes = now.getHours() * 60 + now.getMinutes();
  const open = 17 * 60; // 5:00pm
  const close = 20 * 60 + 30; // 8:30pm
  const tradingDay = day >= 2 && day <= 6; // Tue–Sat
  const isOpen = tradingDay && minutes >= open && minutes < close;

  if (isOpen) {
    pill.textContent = "🟢 Open now · Closes 8:30pm";
  } else {
    pill.textContent = "Low & Slow · Smoked Daily in Townsville";
  }
})();
