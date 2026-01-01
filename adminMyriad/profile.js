import { db, auth } from "./config.js";
import {
  doc,
  getDoc,
  updateDoc,
  serverTimestamp
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

/* 🔐 Auth guard */
onAuthStateChanged(auth, user => {
  if (!user) window.location.href = "/login.html";
});

/* Get ID */
const params = new URLSearchParams(window.location.search);
const id = params.get("id");
if (!id) window.location.href = "/admin.html";

/* Elements */
const nameEl = document.getElementById("name");
const emailEl = document.getElementById("email");
const statusEl = document.getElementById("status");

const phoneEl = document.getElementById("phone");
const availabilityEl = document.getElementById("availability");
const backgroundEl = document.getElementById("background");

const motivationEl = document.getElementById("motivation");
const projectsEl = document.getElementById("projects");

const skillsEl = document.getElementById("skills");

const gitEl = document.getElementById("git");
const portfolioEl = document.getElementById("portfolio");

document.getElementById("back").onclick = () => history.back();

/* Load profile */
async function loadProfile() {
  const ref = doc(db, "applications", id);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    alert("Profile not found");
    window.location.href = "/admin.html";
    return;
  }

  const data = snap.data();

  nameEl.textContent = data.name || "Unnamed";
  emailEl.textContent = data.email || "";
  setStatus(data.status || "in_review");

  phoneEl.textContent = data.phone || "—";
  availabilityEl.textContent = data.availability || "—";
  backgroundEl.textContent = data.background || "—";

  motivationEl.textContent = data.motivation || "—";
  projectsEl.textContent = data.projects || "—";

  renderSkills(data);

  setLink(gitEl, data.git);
  setLink(portfolioEl, data.portfolio);

  document
    .querySelectorAll(".action-buttons button")
    .forEach(btn => {
      btn.onclick = () => updateStatus(btn.dataset.status);
    });
}

function renderSkills(data) {
  const skills = [];
  if (data.frontend) skills.push("Frontend");
  if (data.react) skills.push("React");
  if (data.node) skills.push("Node.js");
  if (data.three) skills.push("Three.js");
  if (data.django) skills.push("Django");

  skillsEl.innerHTML = skills.length
    ? skills.map(s => `<span>${s}</span>`).join("")
    : "<em>No skills selected</em>";
}

function setLink(el, value) {
  if (!value) {
    el.style.display = "none";
    return;
  }
  el.href = value;
}

/* Status */
function setStatus(status) {
  statusEl.textContent = status.replace("_", " ");
  statusEl.className = `status ${status}`;
}

/* Update status */
async function updateStatus(status) {
  await updateDoc(doc(db, "applications", id), {
    status,
    updatedAt: serverTimestamp()
  });

  setStatus(status);
}

loadProfile().catch(console.error);
