// ==========================================================================
// Config
// ==========================================================================
// Relative path — works both locally (node server.js on :5000, serving this
// same file) and once deployed, since one server now serves the frontend
// AND the /api routes from the same origin. No URL to change on deploy.
const CONTACT_API_URL = "/api/contact";

document.getElementById("year").textContent = new Date().getFullYear();

// ==========================================================================
// Navbar: scroll shadow, active link, mobile toggle
// ==========================================================================
const navbar = document.getElementById("navbar");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
const progressBar = document.getElementById("progressBar");

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 10);

  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = docHeight > 0 ? `${(scrollTop / docHeight) * 100}%` : "0%";
}, { passive: true });

navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  navToggle.classList.toggle("open", isOpen);
  navToggle.setAttribute("aria-expanded", isOpen);
});

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

// active link highlight via IntersectionObserver
const sections = document.querySelectorAll("main section[id]");
const navMap = {};
document.querySelectorAll(".nav-link").forEach(link => {
  navMap[link.getAttribute("href").replace("#", "")] = link;
});
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      Object.values(navMap).forEach(l => l.classList.remove("active-link"));
      const link = navMap[entry.target.id];
      if (link) link.classList.add("active-link");
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach(s => navObserver.observe(s));

// ==========================================================================
// Hero typewriter
// ==========================================================================
const roles = [
  "MERN Stack Developer",
  "Full-Stack Developer",
  "React & Node.js Enthusiast",
  "Final-Year CS Student"
];
const typeTarget = document.querySelector(".type-target");
let roleIndex = 0, charIndex = 0, deleting = false;

function typeLoop() {
  const current = roles[roleIndex];
  if (!deleting) {
    charIndex++;
    typeTarget.textContent = current.slice(0, charIndex);
    if (charIndex === current.length) {
      deleting = true;
      setTimeout(typeLoop, 1600);
      return;
    }
  } else {
    charIndex--;
    typeTarget.textContent = current.slice(0, charIndex);
    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }
  setTimeout(typeLoop, deleting ? 35 : 65);
}
typeLoop();

// ==========================================================================
// Scroll reveal
// ==========================================================================
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in-view");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

// ==========================================================================
// Skills tabs
// ==========================================================================
const skillTabs = document.querySelectorAll(".skill-tab");
const skillPanels = document.querySelectorAll(".skill-panel");
skillTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    skillTabs.forEach(t => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
    skillPanels.forEach(p => p.classList.remove("active"));
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    document.getElementById(tab.dataset.target).classList.add("active");
  });
});

// ==========================================================================
// Project carousel
// ==========================================================================
const track = document.getElementById("carouselTrack");
const slides = Array.from(track.children);
const dotsWrap = document.getElementById("carouselDots");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
let current = 0;
let autoplayTimer;

slides.forEach((_, i) => {
  const dot = document.createElement("button");
  dot.className = "carousel-dot" + (i === 0 ? " active" : "");
  dot.setAttribute("aria-label", `Go to project ${i + 1}`);
  dot.addEventListener("click", () => goTo(i));
  dotsWrap.appendChild(dot);
});
const dots = Array.from(dotsWrap.children);

function goTo(index) {
  current = (index + slides.length) % slides.length;
  track.style.transform = `translateX(-${current * 100}%)`;
  dots.forEach((d, i) => d.classList.toggle("active", i === current));
}
function next() { goTo(current + 1); }
function prev() { goTo(current - 1); }

nextBtn.addEventListener("click", () => { next(); restartAutoplay(); });
prevBtn.addEventListener("click", () => { prev(); restartAutoplay(); });

function startAutoplay() { autoplayTimer = setInterval(next, 6000); }
function restartAutoplay() { clearInterval(autoplayTimer); startAutoplay(); }
startAutoplay();

const carouselEl = document.getElementById("carousel");
carouselEl.addEventListener("mouseenter", () => clearInterval(autoplayTimer));
carouselEl.addEventListener("mouseleave", startAutoplay);

// simple swipe support
let touchStartX = 0;
track.addEventListener("touchstart", e => { touchStartX = e.touches[0].clientX; }, { passive: true });
track.addEventListener("touchend", e => {
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(diff) > 50) { diff > 0 ? prev() : next(); restartAutoplay(); }
}, { passive: true });

// ==========================================================================
// Contact form
// ==========================================================================
const form = document.getElementById("contactForm");
const submitBtn = document.getElementById("submitBtn");
const formStatus = document.getElementById("formStatus");

function setFieldError(field, message) {
  const input = document.getElementById(field);
  const errEl = document.getElementById(`err-${field}`);
  input.classList.toggle("invalid", Boolean(message));
  errEl.textContent = message || "";
}

function validate(data) {
  let valid = true;
  if (!data.name.trim()) { setFieldError("name", "Please enter your name."); valid = false; }
  else setFieldError("name", "");

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(data.email.trim())) { setFieldError("email", "Enter a valid email address."); valid = false; }
  else setFieldError("email", "");

  if (!data.subject.trim()) { setFieldError("subject", "Please add a subject."); valid = false; }
  else setFieldError("subject", "");

  if (data.message.trim().length < 10) { setFieldError("message", "Message should be at least 10 characters."); valid = false; }
  else setFieldError("message", "");

  return valid;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    name: form.name.value,
    email: form.email.value,
    subject: form.subject.value,
    message: form.message.value,
    company: form.company.value // honeypot — should stay empty
  };

  if (!validate(data)) return;

  if (data.company) {
    // honeypot tripped — silently pretend success, don't hit the API
    formStatus.textContent = "Thanks! Your message has been sent.";
    formStatus.className = "form-status success";
    form.reset();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.querySelector(".btn-label").textContent = "Sending...";
  submitBtn.querySelector(".btn-spinner").hidden = false;
  formStatus.textContent = "";
  formStatus.className = "form-status";

  try {
    const res = await fetch(CONTACT_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await res.json().catch(() => ({}));

    if (!res.ok) throw new Error(result.message || "Something went wrong. Please try again.");

    formStatus.textContent = "Thanks! Your message has been sent — I'll get back to you soon.";
    formStatus.className = "form-status success";
    form.reset();
  } catch (err) {
    formStatus.textContent = err.message.includes("fetch") || err.message.includes("Failed")
      ? "Couldn't reach the server. Please email me directly at arihaupadhyay@gmail.com."
      : err.message;
    formStatus.className = "form-status error";
  } finally {
    submitBtn.disabled = false;
    submitBtn.querySelector(".btn-label").textContent = "Send Message";
    submitBtn.querySelector(".btn-spinner").hidden = true;
  }
});
