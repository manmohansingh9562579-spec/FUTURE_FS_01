// 1. Theme toggle: saves the choice in the browser
const root = document.documentElement;
document.getElementById("theme").addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) {}
});

// 2. Mobile menu
const menu = document.getElementById("menu");
const nav = document.getElementById("nav");
menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", (e) => {
  if (e.target.tagName === "A") { nav.classList.remove("open"); menu.setAttribute("aria-expanded", false); }
});

// 3. Skill tabs
const tabs = [...document.querySelectorAll('[role="tab"]')];
function showTab(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  tab.focus();
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => showTab(t));
  t.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") showTab(tabs[(i + 1) % tabs.length]);
    if (e.key === "ArrowLeft") showTab(tabs[(i - 1 + tabs.length) % tabs.length]);
  });
});

// 4. Contact form: sends to FormSubmit, which emails the message to you
const form = document.getElementById("form");
const status = document.getElementById("status");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  status.className = "";
  if (!form.checkValidity()) {
    status.textContent = "Please fill in your name, a valid email and a message.";
    status.className = "err";
    return;
  }
  status.textContent = "Sending...";
  try {
    const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    const data = await res.json().catch(() => ({}));
    if (res.ok && String(data.success) === "true") {
      form.reset(); status.textContent = "Message sent. I will reply by email."; status.className = "ok";
    } else { console.warn("Form not accepted:", data); throw new Error("failed"); }
  } catch (err) {
    const f = new FormData(form);
    const body = encodeURIComponent((f.get("message") || "") + "\n\nFrom: " + (f.get("name") || "") + " (" + (f.get("email") || "") + ")");
    status.className = "err";
    status.innerHTML = 'Could not send right now. <a class="fallback" href="mailto:manmohansingh9562579@gmail.com?subject=Portfolio%20message&body=' + body + '">Send it with your email app instead</a>';
  }
});

// 5. Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// 6. Motion (skipped when the visitor prefers reduced motion)
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const bar = document.getElementById("bar");
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
}, { passive: true });

if (!calm) {
  // Typing effect for the role line
  const roles = ["Full Stack Web Developer", "Next.js and TypeScript builder", "CSE student at Medi-Caps", "Future Interns intern"];
  const out = document.getElementById("typed");
  let r = 0, c = 0, del = false;
  (function tick() {
    const word = roles[r];
    out.textContent = word.slice(0, c);
    if (!del && c === word.length) { del = true; return setTimeout(tick, 1600); }
    if (del && c === 0) { del = false; r = (r + 1) % roles.length; }
    c += del ? -1 : 1;
    setTimeout(tick, del ? 35 : 70);
  })();

  // Reveal sections and cards when they scroll into view
  const items = document.querySelectorAll(".sec h2, .two > *, .tabs, .chips:not([hidden]), .card, .timeline li, .stat, .mini");
  items.forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  items.forEach((el) => io.observe(el));

  // Soft 3D tilt on project cards (mouse only)
  if (matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const b = card.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
        card.style.transform = "perspective(800px) rotateY(" + x * 6 + "deg) rotateX(" + -y * 6 + "deg) translateY(-4px)";
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }
}
