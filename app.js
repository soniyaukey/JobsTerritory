"use strict";

const STORAGE_KEY = "jt-candidate-portal-v1";
const jobs = [
  { id: "jt-101", title: "Product Designer", company: "Northstar Labs", location: "Bengaluru, India", workplace: "Hybrid", type: "Full-time", salary: "₹18–24 LPA", posted: "2 days ago", initials: "N", color: "#eaf1e8", ink: "#477452", tags: ["Product design", "Figma", "B2B SaaS"], description: "Shape clear, thoughtful experiences for teams building the next generation of collaborative tools." },
  { id: "jt-102", title: "Frontend Engineer", company: "Morrow Health", location: "Remote · India", workplace: "Remote", type: "Full-time", salary: "₹16–22 LPA", posted: "1 day ago", initials: "M", color: "#e9eef8", ink: "#4b628b", tags: ["React", "TypeScript", "Accessibility"], description: "Build warm, accessible digital experiences that help people feel more in control of their health." },
  { id: "jt-103", title: "People Operations Associate", company: "Common Ground", location: "Mumbai, India", workplace: "Hybrid", type: "Full-time", salary: "₹8–12 LPA", posted: "3 days ago", initials: "C", color: "#f7ede4", ink: "#a16d3e", tags: ["People ops", "Onboarding", "Culture"], description: "Create a welcoming employee experience from the first hello through every career milestone." },
  { id: "jt-104", title: "Content Strategist", company: "Goodkind Studio", location: "Remote · India", workplace: "Remote", type: "Contract", salary: "₹70k–95k / month", posted: "4 days ago", initials: "G", color: "#f2eaf5", ink: "#805a8c", tags: ["Content", "Brand voice", "Research"], description: "Turn complex ideas into useful stories for a design-led studio working with ambitious teams." },
  { id: "jt-105", title: "Data Analyst", company: "Orbit Finance", location: "Pune, India", workplace: "On-site", type: "Full-time", salary: "₹12–17 LPA", posted: "5 days ago", initials: "O", color: "#e6f1f0", ink: "#407b77", tags: ["SQL", "Analytics", "Looker"], description: "Bring clarity to product and business decisions with analysis that people can actually use." },
  { id: "jt-106", title: "Customer Success Partner", company: "Fieldnotes", location: "Delhi, India", workplace: "Hybrid", type: "Part-time", salary: "₹5–8 LPA", posted: "1 week ago", initials: "F", color: "#f7e9e8", ink: "#a05d55", tags: ["Customer success", "Communication", "SaaS"], description: "Help customers find lasting value in tools that make their everyday work a little better." },
  { id: "jt-107", title: "Junior UX Researcher", company: "Northstar Labs", location: "Bengaluru, India", workplace: "Hybrid", type: "Full-time", salary: "₹9–13 LPA", posted: "1 week ago", initials: "N", color: "#eaf1e8", ink: "#477452", tags: ["User research", "Interviews", "UX"], description: "Listen closely, ask better questions, and bring user perspectives into the product process." },
  { id: "jt-108", title: "Visual Design Associate", company: "Goodkind Studio", location: "Remote · India", workplace: "Remote", type: "Contract", salary: "₹55k–75k / month", posted: "2 weeks ago", initials: "G", color: "#f2eaf5", ink: "#805a8c", tags: ["Visual design", "Illustration", "Figma"], description: "Make helpful, memorable visual work for a small studio with a big-hearted approach." }
];
const validStatuses = ["Application received", "In review", "Interviewing", "Not selected"];
let state = loadState();
let authMode = "login";
let currentView = "jobs";
let toastTimer;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      users: Array.isArray(saved.users) ? saved.users : [],
      sessionEmail: typeof saved.sessionEmail === "string" ? saved.sessionEmail : "",
      profiles: saved.profiles && typeof saved.profiles === "object" ? saved.profiles : {},
      applications: saved.applications && typeof saved.applications === "object" ? saved.applications : {},
      savedJobs: saved.savedJobs && typeof saved.savedJobs === "object" ? saved.savedJobs : {}
    };
  } catch (error) {
    console.error("Could not read the saved portal data.", error);
    return { users: [], sessionEmail: "", profiles: {}, applications: {}, savedJobs: {} };
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error("Could not save portal data.", error);
    showToast("Your browser could not save this change. Check available storage and try again.");
    return false;
  }
}

function currentProfile() {
  return state.profiles[state.sessionEmail] || {};
}

function initialsFor(name) {
  return (name || "Your name").trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
}

function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function setSession(email) {
  state.sessionEmail = email;
  if (!persist()) return;
  showPortal();
}

function showPortal() {
  document.getElementById("auth-screen").classList.add("hidden");
  document.getElementById("portal").classList.remove("hidden");
  const profile = currentProfile();
  const name = profile.name || "Candidate";
  const initials = initialsFor(name);
  document.getElementById("sidebar-name").textContent = name;
  document.getElementById("sidebar-avatar").textContent = initials;
  document.getElementById("top-avatar").textContent = initials;
  document.getElementById("welcome-heading").textContent = `Welcome${profile.name ? `, ${profile.name.split(/\s+/)[0]}` : ""}. Find your next role.`;
  updateApplicationCount();
  renderJobs();
  renderApplications();
  renderSavedJobs();
  updateProfileForm();
  showView(currentView);
}

function showAuth() {
  document.getElementById("portal").classList.add("hidden");
  document.getElementById("auth-screen").classList.remove("hidden");
}

function setAuthMode(mode) {
  authMode = mode;
  const isRegister = mode === "register";
  document.querySelectorAll(".auth-tab").forEach((tab) => {
    const active = tab.dataset.authMode === mode;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  document.getElementById("name-field").classList.toggle("hidden", !isRegister);
  document.getElementById("auth-name").required = isRegister;
  document.getElementById("auth-password").autocomplete = isRegister ? "new-password" : "current-password";
  document.getElementById("auth-eyebrow").textContent = isRegister ? "YOUR NEXT CHAPTER" : "WELCOME BACK";
  document.getElementById("auth-title").textContent = isRegister ? "Let’s get started." : "Good to see you.";
  document.getElementById("auth-subtitle").textContent = isRegister ? "Create your candidate account in a few seconds." : "Sign in to pick up where you left off.";
  document.getElementById("auth-submit").innerHTML = isRegister ? "Create account <span aria-hidden=\"true\">→</span>" : "Sign in <span aria-hidden=\"true\">→</span>";
  document.getElementById("auth-error").textContent = "";
}

function bytesToHex(bytes) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function passwordDigest(password, saltHex) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("Secure password hashing is unavailable. Open this demo from localhost in a modern browser.");
  }
  const salt = Uint8Array.from(saltHex.match(/.{2}/g), (byte) => parseInt(byte, 16));
  const key = await window.crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await window.crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" }, key, 256);
  return bytesToHex(bits);
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  const errorNode = document.getElementById("auth-error");
  errorNode.textContent = "";
  const email = document.getElementById("auth-email").value.trim().toLowerCase();
  const password = document.getElementById("auth-password").value;
  const name = document.getElementById("auth-name").value.trim();
  const submit = document.getElementById("auth-submit");
  submit.disabled = true;
  submit.textContent = authMode === "register" ? "Creating account…" : "Signing in…";

  try {
    const user = state.users.find((item) => item.email === email);
    if (authMode === "register") {
      if (user) {
        errorNode.textContent = "An account with this email already exists. Sign in instead.";
        return;
      }
      const salt = bytesToHex(window.crypto.getRandomValues(new Uint8Array(16)));
      const hash = await passwordDigest(password, salt);
      state.users.push({ email, salt, hash });
      state.profiles[email] = { name, email };
      setSession(email);
    } else {
      if (!user || await passwordDigest(password, user.salt) !== user.hash) {
        errorNode.textContent = "Those sign-in details don’t match an account. Try again or create an account.";
        return;
      }
      setSession(email);
    }
  } catch (error) {
    console.error("Unable to complete sign-in.", error);
    errorNode.textContent = error.message || "We couldn’t complete that request. Please try again.";
  } finally {
    submit.disabled = false;
    submit.innerHTML = authMode === "register" ? "Create account <span aria-hidden=\"true\">→</span>" : "Sign in <span aria-hidden=\"true\">→</span>";
  }
}

function enterDemo() {
  const email = "demo@jobsterritory.example";
  if (!state.profiles[email]) {
    state.profiles[email] = {
      name: "Avery Morgan",
      email,
      headline: "Product-minded designer who loves making things clearer",
      location: "Bengaluru, India",
      experience: "4–7 years",
      bio: "I enjoy working with curious, kind teams to solve real problems through thoughtful design and close collaboration.",
      skills: "Product design, Figma, User research, Prototyping"
    };
    state.applications[email] = [
      { jobId: "jt-102", appliedAt: "2026-12-09", status: "In review", note: "I’m excited by Morrow Health’s thoughtful approach to accessible care." },
      { jobId: "jt-105", appliedAt: "2026-12-06", status: "Interviewing", note: "Looking forward to sharing how I use data to tell a useful story." }
    ];
    state.savedJobs[email] = ["jt-101", "jt-104"];
  }
  setSession(email);
  showToast("Welcome to the demo — your example applications are ready.");
}

function signedApplications() {
  return Array.isArray(state.applications[state.sessionEmail]) ? state.applications[state.sessionEmail] : [];
}

function signedSavedJobs() {
  return Array.isArray(state.savedJobs[state.sessionEmail]) ? state.savedJobs[state.sessionEmail] : [];
}

function updateApplicationCount() {
  document.getElementById("application-count").textContent = String(signedApplications().length);
}

function jobCard(job) {
  const saved = signedSavedJobs().includes(job.id);
  const applied = signedApplications().some((application) => application.jobId === job.id);
  return `<article class="job-card">
    <div class="job-card-top"><div class="company-logo" style="--logo-bg:${job.color};--logo-color:${job.ink}" aria-label="${escapeHtml(job.company)} logo">${escapeHtml(job.initials)}</div>
      <button type="button" class="bookmark-button${saved ? " saved" : ""}" data-action="save" data-job-id="${escapeHtml(job.id)}" aria-label="${saved ? "Remove saved" : "Save"} ${escapeHtml(job.title)}" aria-pressed="${saved}">${saved ? "♥" : "♡"}</button></div>
    <h3 class="job-title">${escapeHtml(job.title)}</h3><div class="company-name">${escapeHtml(job.company)}</div>
    <div class="job-meta"><span><span class="meta-icon" aria-hidden="true">⌖</span>${escapeHtml(job.location)}</span><span><span class="meta-icon" aria-hidden="true">◷</span>${escapeHtml(job.salary)}</span></div>
    <div class="job-tags">${[job.type, job.workplace, ...job.tags.slice(0, 1)].map((tag) => `<span class="job-tag">${escapeHtml(tag)}</span>`).join("")}</div>
    <div class="job-card-footer"><span class="posted-date">Posted ${escapeHtml(job.posted)}</span><button type="button" class="button ${applied ? "button-outline" : "button-primary"}" data-action="apply" data-job-id="${escapeHtml(job.id)}" ${applied ? "disabled" : ""}>${applied ? "Applied ✓" : "View & apply"}</button></div>
  </article>`;
}

function filteredJobs() {
  const keyword = document.getElementById("search-keyword").value.trim().toLowerCase();
  const location = document.getElementById("search-location").value.trim().toLowerCase();
  const type = document.getElementById("filter-type").value;
  const workplace = document.getElementById("filter-work").value;
  return jobs.filter((job) => {
    const searchable = `${job.title} ${job.company} ${job.location} ${job.tags.join(" ")}`.toLowerCase();
    return (!keyword || searchable.includes(keyword)) &&
      (!location || job.location.toLowerCase().includes(location) || (location.includes("remote") && job.workplace === "Remote")) &&
      (!type || job.type === type) &&
      (!workplace || job.workplace === workplace);
  });
}

function renderJobs() {
  const results = filteredJobs();
  document.getElementById("jobs-grid").innerHTML = results.map(jobCard).join("");
  document.getElementById("result-count").textContent = `${results.length} ${results.length === 1 ? "role" : "roles"}`;
  document.getElementById("jobs-empty").classList.toggle("hidden", results.length > 0);
}

function renderSavedJobs() {
  const saved = jobs.filter((job) => signedSavedJobs().includes(job.id));
  document.getElementById("saved-grid").innerHTML = saved.map(jobCard).join("");
  document.getElementById("saved-empty").classList.toggle("hidden", saved.length > 0);
}

function renderApplications() {
  const applications = signedApplications().slice().sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
  const counts = {
    total: applications.length,
    review: applications.filter((app) => app.status === "In review" || app.status === "Application received").length,
    interview: applications.filter((app) => app.status === "Interviewing").length
  };
  document.getElementById("total-applications").textContent = String(counts.total);
  document.getElementById("in-review-count").textContent = String(counts.review);
  document.getElementById("interview-count").textContent = String(counts.interview);
  document.getElementById("applications-list").innerHTML = applications.map((application) => {
    const job = jobs.find((item) => item.id === application.jobId);
    if (!job) return "";
    const statusClass = application.status === "In review" ? "status-review" : application.status === "Interviewing" ? "status-interview" : application.status === "Not selected" ? "status-rejected" : "";
    const formattedDate = new Date(`${application.appliedAt}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    return `<article class="application-card"><div class="company-logo" style="--logo-bg:${job.color};--logo-color:${job.ink}">${escapeHtml(job.initials)}</div><div class="application-main"><h3>${escapeHtml(job.title)}</h3><p>${escapeHtml(job.company)} · ${escapeHtml(job.location)}</p></div><div class="application-side"><span class="status-pill ${statusClass}">${escapeHtml(validStatuses.includes(application.status) ? application.status : "Application received")}</span><span class="application-date">Applied ${escapeHtml(formattedDate)}</span></div></article>`;
  }).join("");
  document.getElementById("applications-empty").classList.toggle("hidden", applications.length > 0);
  updateApplicationCount();
}

function showView(view) {
  const validViews = ["jobs", "applications", "saved", "profile"];
  if (!validViews.includes(view)) return;
  currentView = view;
  document.querySelectorAll(".content-view").forEach((section) => section.classList.add("hidden"));
  document.getElementById(`view-${view}`).classList.remove("hidden");
  document.querySelectorAll(".nav-link[data-view]").forEach((link) => link.classList.toggle("active", link.dataset.view === view));
  document.getElementById("page-crumb").textContent = { jobs: "Find jobs", applications: "My applications", saved: "Saved jobs", profile: "My profile" }[view];
}

function toggleSaved(jobId) {
  const savedJobs = signedSavedJobs();
  state.savedJobs[state.sessionEmail] = savedJobs.includes(jobId) ? savedJobs.filter((id) => id !== jobId) : [...savedJobs, jobId];
  if (!persist()) return;
  renderJobs();
  renderSavedJobs();
  showToast(savedJobs.includes(jobId) ? "Removed from your saved jobs." : "Saved for later.");
}

function openApplication(jobId) {
  const job = jobs.find((item) => item.id === jobId);
  if (!job) return;
  const profile = currentProfile();
  const root = document.getElementById("modal-root");
  root.innerHTML = `<div class="modal-backdrop" data-action="dismiss-modal"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="apply-title">
    <div class="modal-header"><div><h2 id="apply-title">Apply to ${escapeHtml(job.title)}</h2><p>A quick note can help your application feel more like you.</p></div><button type="button" class="icon-button modal-close" data-action="close-modal" aria-label="Close">×</button></div>
    <div class="modal-job-summary"><div class="company-logo" style="--logo-bg:${job.color};--logo-color:${job.ink}">${escapeHtml(job.initials)}</div><div><strong>${escapeHtml(job.company)}</strong><span>${escapeHtml(job.location)} · ${escapeHtml(job.type)}</span></div></div>
    <label for="application-note">Optional note to the hiring team<textarea id="application-note" maxlength="500" placeholder="Why does this opportunity feel like a good fit?"></textarea></label>
    <div class="modal-actions"><button type="button" class="button button-outline" data-action="close-modal">Not now</button><button type="button" class="button button-primary" data-action="submit-application" data-job-id="${escapeHtml(job.id)}">Submit application <span aria-hidden="true">→</span></button></div>
  </section></div>`;
  const textarea = document.getElementById("application-note");
  textarea.value = profile.headline ? `I’m interested in this role because it aligns with my experience as ${profile.headline}.` : "";
  root.querySelector(".modal-backdrop").addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closeModal();
  });
  textarea.focus();
}

function closeModal() {
  document.getElementById("modal-root").innerHTML = "";
}

function submitApplication(jobId) {
  if (!jobs.some((job) => job.id === jobId) || signedApplications().some((application) => application.jobId === jobId)) {
    closeModal();
    return;
  }
  const note = document.getElementById("application-note").value.trim();
  state.applications[state.sessionEmail] = [...signedApplications(), {
    jobId,
    appliedAt: new Date().toISOString().slice(0, 10),
    status: "Application received",
    note
  }];
  if (!persist()) return;
  closeModal();
  renderJobs();
  renderApplications();
  showToast("Application submitted. You can follow updates in My applications.");
}

function getProfileCompletion(profile) {
  const fields = ["name", "email", "headline", "location", "experience", "bio", "skills"];
  return Math.round(fields.filter((field) => String(profile[field] || "").trim()).length / fields.length * 100);
}

function updateProfileForm() {
  const profile = currentProfile();
  ["name", "email", "headline", "location", "experience", "bio", "skills"].forEach((field) => {
    const input = document.getElementById(`profile-${field}`);
    if (input) input.value = profile[field] || "";
  });
  const name = profile.name || "Your name";
  const initials = initialsFor(name);
  document.getElementById("profile-avatar").textContent = initials;
  document.getElementById("profile-display-name").textContent = name;
  document.getElementById("profile-display-title").textContent = profile.headline || "Add a headline to introduce yourself.";
  const completion = getProfileCompletion(profile);
  document.getElementById("profile-completion-text").textContent = `${completion}%`;
  document.getElementById("profile-progress").style.width = `${completion}%`;
}

function saveProfile(event) {
  event.preventDefault();
  const profile = {};
  ["name", "email", "headline", "location", "experience", "bio", "skills"].forEach((field) => {
    profile[field] = document.getElementById(`profile-${field}`).value.trim();
  });
  const previousEmail = state.sessionEmail;
  const nextEmail = profile.email.toLowerCase();
  if (nextEmail !== previousEmail && state.users.some((user) => user.email === nextEmail)) {
    showToast("That email already belongs to another account.");
    return;
  }
  profile.email = nextEmail;
  state.profiles[previousEmail] = profile;
  if (nextEmail !== previousEmail) {
    state.profiles[nextEmail] = profile;
    state.profiles[previousEmail] = undefined;
    state.applications[nextEmail] = state.applications[previousEmail] || [];
    state.savedJobs[nextEmail] = state.savedJobs[previousEmail] || [];
    delete state.applications[previousEmail];
    delete state.savedJobs[previousEmail];
    const user = state.users.find((item) => item.email === previousEmail);
    if (user) user.email = nextEmail;
    state.sessionEmail = nextEmail;
  }
  if (!persist()) return;
  updateProfileForm();
  document.getElementById("sidebar-name").textContent = profile.name || "Candidate";
  document.getElementById("sidebar-avatar").textContent = initialsFor(profile.name);
  document.getElementById("top-avatar").textContent = initialsFor(profile.name);
  document.getElementById("welcome-heading").textContent = `Welcome${profile.name ? `, ${profile.name.split(/\s+/)[0]}` : ""}. Find your next role.`;
  document.getElementById("profile-save-status").textContent = "Saved just now";
  showToast("Your profile has been updated.");
  window.setTimeout(() => { document.getElementById("profile-save-status").textContent = ""; }, 2500);
}

document.querySelectorAll(".auth-tab").forEach((tab) => tab.addEventListener("click", () => setAuthMode(tab.dataset.authMode)));
document.getElementById("auth-form").addEventListener("submit", handleAuthSubmit);
document.getElementById("demo-login").addEventListener("click", enterDemo);
document.getElementById("logout").addEventListener("click", () => {
  state.sessionEmail = "";
  persist();
  currentView = "jobs";
  document.getElementById("auth-form").reset();
  setAuthMode("login");
  showAuth();
});
document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));
document.getElementById("job-search").addEventListener("submit", (event) => { event.preventDefault(); renderJobs(); });
document.getElementById("filter-type").addEventListener("change", renderJobs);
document.getElementById("filter-work").addEventListener("change", renderJobs);
document.getElementById("search-keyword").addEventListener("input", renderJobs);
document.getElementById("search-location").addEventListener("input", renderJobs);
document.getElementById("clear-filters").addEventListener("click", () => {
  document.getElementById("job-search").reset();
  document.getElementById("filter-type").value = "";
  document.getElementById("filter-work").value = "";
  renderJobs();
});
document.getElementById("jobs-grid").addEventListener("click", handleJobAction);
document.getElementById("saved-grid").addEventListener("click", handleJobAction);
document.getElementById("profile-form").addEventListener("submit", saveProfile);
document.getElementById("modal-root").addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  if (target.dataset.action === "close-modal" || target.dataset.action === "dismiss-modal") closeModal();
  if (target.dataset.action === "submit-application") submitApplication(target.dataset.jobId);
});

function handleJobAction(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  if (button.dataset.action === "save") toggleSaved(button.dataset.jobId);
  if (button.dataset.action === "apply") openApplication(button.dataset.jobId);
}

if (state.sessionEmail && state.profiles[state.sessionEmail]) showPortal();
else showAuth();
