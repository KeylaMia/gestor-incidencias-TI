const viewTitles = {
  dashboard: "Dashboard operativo",
  desk: "Service Desk",
  warroom: "War Room",
  changes: "Cambios y mejora"
};

const navItems = Array.from(document.querySelectorAll(".nav-item"));
const views = Array.from(document.querySelectorAll(".view"));
const toast = document.getElementById("toast");
let toastTimeout;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function navigate(viewName) {
  if (!viewTitles[viewName]) return;
  navItems.forEach((item) => {
    const active = item.dataset.view === viewName;
    item.classList.toggle("active", active);
    item.setAttribute("aria-current", active ? "page" : "false");
  });
  views.forEach((view) => view.classList.toggle("active", view.id === `view-${viewName}`));
  document.getElementById("current-crumb").textContent = viewTitles[viewName];
}

document.addEventListener("click", (event) => {
  const nav = event.target.closest("[data-view]");
  if (nav) {
    navigate(nav.dataset.view);
    return;
  }

  const navigateButton = event.target.closest("[data-navigate]");
  if (navigateButton) {
    navigate(navigateButton.dataset.navigate);
    return;
  }

  const action = event.target.closest("[data-action]");
  if (action) {
    event.preventDefault();
    showToast(action.dataset.message || "Acción registrada.");
  }
});

const campaignSwitch = document.getElementById("campaignSwitch");
campaignSwitch.addEventListener("click", () => {
  const campaignOn = campaignSwitch.getAttribute("aria-pressed") !== "true";
  campaignSwitch.setAttribute("aria-pressed", String(campaignOn));
  campaignSwitch.classList.toggle("on", campaignOn);
  const freezeLabel = document.getElementById("freezeLabel");
  freezeLabel.innerHTML = campaignOn
    ? 'CHANGE FREEZE <i>ACTIVO</i>'
    : 'CHANGE FREEZE <i class="freeze-off">INACTIVO</i>';
  document.querySelector("[data-freeze-state]").textContent = campaignOn
    ? "CHANGE FREEZE ACTIVO"
    : "CHANGE FREEZE INACTIVO";
  document.querySelector("[data-freeze-title]").textContent = campaignOn
    ? "Ventana de Change Freeze activa"
    : "Ventana de Change Freeze desactivada";
  document.querySelector("[data-freeze-description]").textContent = campaignOn
    ? "Cyber WOW · Cambios no urgentes bloqueados hasta el 02 jun, 06:00"
    : "Los cambios siguen sujetos a doble aprobación obligatoria.";
  document.querySelector("[data-freeze-scope]").textContent = campaignOn
    ? "EXCEPCIONES P1/P2 REQUIEREN APROBACIÓN CAB"
    : "DOBLE APROBACIÓN OBLIGATORIA";
  document.querySelector(".freeze-banner").classList.toggle("inactive", !campaignOn);

  const scheduleChange = document.getElementById("scheduleChange");
  const approvalsComplete = false;
  scheduleChange.disabled = campaignOn || !approvalsComplete;
  scheduleChange.textContent = campaignOn
    ? "▣ Bloqueado por Change Freeze"
    : "◷ Pendiente segunda aprobación";
  document.getElementById("changeBlockReason").textContent = campaignOn
    ? "Podrás programar este cambio cuando finalice la ventana de freeze."
    : "La aprobación de TI es obligatoria antes de programar este cambio.";

  showToast(campaignOn
    ? "Modo Campaña activado. Change Freeze vigente."
    : "Modo Campaña desactivado. Revisa la política antes de programar cambios.");
});

const ticketSearch = document.getElementById("ticketSearch");
let selectedTicketType = "all";

function filterTickets() {
  const query = ticketSearch.value.trim().toLocaleLowerCase("es");
  document.querySelectorAll("#deskRows tr").forEach((row) => {
    const matchesType = selectedTicketType === "all" || row.dataset.type === selectedTicketType;
    const matchesQuery = row.textContent.toLocaleLowerCase("es").includes(query);
    row.hidden = !(matchesType && matchesQuery);
  });
}

ticketSearch.addEventListener("input", filterTickets);
document.querySelectorAll(".filter-tab[data-filter]").forEach((tab) => {
  tab.addEventListener("click", () => {
    selectedTicketType = tab.dataset.filter;
    document.querySelectorAll(".filter-tab[data-filter]").forEach((item) => {
      item.classList.toggle("selected", item === tab);
    });
    filterTickets();
  });
});

document.getElementById("addLog").addEventListener("click", () => {
  const input = document.getElementById("logInput");
  const note = input.value.trim();
  if (!note) {
    showToast("Escribe una actualización antes de agregarla a la bitácora.");
    input.focus();
    return;
  }
  const timeline = document.querySelector(".timeline");
  const entry = document.createElement("div");
  entry.className = "timeline-entry";
  const safeNote = document.createElement("p");
  safeNote.textContent = note;
  const content = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = "Actualización del incidente";
  const role = document.createElement("small");
  role.textContent = "María Cárdenas · Incident Commander";
  const time = document.createElement("time");
  time.textContent = new Intl.DateTimeFormat("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(new Date());
  const dot = document.createElement("span");
  dot.className = "timeline-dot blue-timeline";
  content.append(title, safeNote, role);
  entry.append(dot, time, content);
  timeline.prepend(entry);
  input.value = "";
  showToast("Actualización agregada a la bitácora auditable.");
});
