const loginPanel = document.getElementById("loginPanel");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const tbody = document.getElementById("appointmentsBody");
const countText = document.getElementById("countText");

async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}
function showDashboard() { loginPanel.classList.add("hidden"); dashboard.classList.remove("hidden"); loadAppointments(); }
async function checkSession() {
  try { const state = await api("/api/admin/me"); if (state.authenticated) showDashboard(); } catch (_) {}
}
async function loadAppointments() {
  try {
    const rows = await api("/api/admin/appointments");
    countText.textContent = `${rows.length} recent request(s)`;
    tbody.innerHTML = "";
    if (!rows.length) { tbody.innerHTML = '<tr><td colspan="6">No appointment requests yet.</td></tr>'; return; }
    rows.forEach(row => {
      const tr = document.createElement("tr");
      const values = [
        `${row.name} (#${row.id})`,
        `${row.phone}${row.email ? "\n" + row.email : ""}\nContact by: ${row.contact_method}`,
        row.category,
        `${row.preferred_date || "Flexible"} · ${row.preferred_time || "Any time"}`,
        row.created_at
      ];
      values.forEach(value => { const td = document.createElement("td"); td.textContent = value; tr.appendChild(td); });
      const action = document.createElement("td");
      const btn = document.createElement("button"); btn.className = "danger"; btn.textContent = "Delete";
      btn.addEventListener("click", async () => {
        if (!confirm("Delete this appointment request?")) return;
        try { await api(`/api/admin/appointments/${row.id}`, { method: "DELETE" }); loadAppointments(); }
        catch (e) { alert(e.message); }
      });
      action.appendChild(btn); tr.appendChild(action); tbody.appendChild(tr);
    });
  } catch (e) { alert(e.message); }
}
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault(); loginMessage.textContent = "";
  const data = Object.fromEntries(new FormData(loginForm).entries());
  try { await api("/api/admin/login", { method: "POST", body: JSON.stringify(data) }); showDashboard(); }
  catch (error) { loginMessage.textContent = error.message; loginMessage.className = "form-message error"; }
});
document.getElementById("logoutBtn").addEventListener("click", async () => {
  try { await api("/api/admin/logout", { method: "POST" }); } finally { dashboard.classList.add("hidden"); loginPanel.classList.remove("hidden"); }
});
checkSession();
