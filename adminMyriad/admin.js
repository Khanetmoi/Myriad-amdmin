import { db, auth } from "./config.js";
import {
  collection,
  getDocs,
  query,
  orderBy,
  doc,
  updateDoc,
  serverTimestamp
} from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";

/* 🔐 Protect page */
onAuthStateChanged(auth, user => {
  if (!user) window.location.href = "/login.html";
});

/* Elements */
const tbody = document.getElementById("applications");
const loading = document.getElementById("loading");
const searchInput = document.getElementById("search");
const filterButtons = document.querySelectorAll(".filters button");
const logoutBtn = document.getElementById("logout");

let allApplications = [];
let currentFilter = "all";

/* Logout */
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "/login.html";
});

/* Load data */
async function loadApplications() {
  const q = query(
    collection(db, "applications"),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);
  loading.style.display = "none";

  snapshot.forEach(docSnap => {
    allApplications.push({
      id: docSnap.id,
      ...docSnap.data()
    });
  });

  render();
}

/* Render table */
function render() {
  tbody.innerHTML = "";

  const search = searchInput.value.toLowerCase();

  const filtered = allApplications.filter(app => {
    const matchesFilter =
      currentFilter === "all" || app.status === currentFilter;

    const matchesSearch =
      app.name?.toLowerCase().includes(search) ||
      app.email?.toLowerCase().includes(search);

    return matchesFilter && matchesSearch;
  });

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty">No results</td></tr>`;
    return;
  }

  filtered.forEach(app => {
    tbody.appendChild(createRow(app));
  });
}

/* Row creation */
function createRow(app) {
  const tr = document.createElement("tr");

  tr.innerHTML = `
    <td class="name">${app.name || "Unnamed"}</td>
    <td>${app.email || ""}</td>
    <td class="skills">
      ${app.frontend ? "FE " : ""}
      ${app.react ? "React " : ""}
      ${app.node ? "Node " : ""}
      ${app.three ? "3D " : ""}
      ${app.django ? "Django " : ""}
    </td>
    <td>
      <span class="status ${app.status || "in_review"}">
        ${app.status || "in review"}
      </span>
    </td>
    <td class="actions">
      <button data-status="accepted">✔</button>
      <button data-status="standby">⏸</button>
      <button data-status="rejected">✖</button>
    </td>
  `;

  /* Row click → profile later */
  tr.addEventListener("click", e => {
    if (e.target.tagName === "BUTTON") return;
    window.location.href = `/profile.html?id=${app.id}`;
  });

  /* Status buttons */
  tr.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      updateStatus(app.id, btn.dataset.status);
    });
  });

  return tr;
}

/* Update status */
async function updateStatus(id, status) {
  await updateDoc(doc(db, "applications", id), {
    status,
    updatedAt: serverTimestamp()
  });

  const app = allApplications.find(a => a.id === id);
  app.status = status;
  render();
}

/* Filters */
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

/* Search */
searchInput.addEventListener("input", render);

loadApplications().catch(err => {
  loading.textContent = "Failed to load applications.";
  console.error(err);
});
