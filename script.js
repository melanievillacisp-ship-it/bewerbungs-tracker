const STORAGE_KEY = "applications";
const DEMO_KEY = "demoApplicationsInitialized";

function getDateAfterDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

let applications = JSON.parse(
  localStorage.getItem(STORAGE_KEY) || "[]"
);

applications.forEach(function(application) {
  if (application.notes === undefined) application.notes = "";
  if (application.reminder === undefined) application.reminder = "";
});

// Demo-Beispiele beim ersten Öffnen hinzufügen
if (!localStorage.getItem(DEMO_KEY)) {
  const demoCompanies = [
    "Bosch",
    "Sims"
  ];

  demoCompanies.forEach(function(company) {
    let existing = applications.find(function(app) {
      return app.company.toLowerCase() === company.toLowerCase();
    });

    if (existing) {
      existing.position = "Fachinformatikerin – Anwendungsentwicklung";
      existing.status = "Bewerbung gesendet";
      existing.notes = "Demonstrationsdaten für das Portfolio – keine echte Bewerbung.";
      existing.reminder = getDateAfterDays(14);
    } else {
      applications.push({
        company: company,
        position: "Fachinformatikerin – Anwendungsentwicklung",
        date: getDateAfterDays(0),
        notes: "Demonstrationsdaten für das Portfolio – keine echte Bewerbung.",
        reminder: getDateAfterDays(14),
        status: "Bewerbung gesendet"
      });
    }
  });

  localStorage.setItem(DEMO_KEY, "true");
}

const companyInput = document.getElementById("company");
const positionInput = document.getElementById("position");
const dateInput = document.getElementById("date");
const notesInput = document.getElementById("notes");
const reminderInput = document.getElementById("reminder");

const addButton = document.getElementById("addButton");
const exportButton = document.getElementById("exportButton");
const applicationList = document.getElementById("applicationList");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

const totalApplications = document.getElementById("totalApplications");
const interviews = document.getElementById("interviews");
const rejections = document.getElementById("rejections");
const openApplications = document.getElementById("openApplications");
const acceptances = document.getElementById("acceptances");
const overdueReminders = document.getElementById("overdueReminders");

let editingApplication = null;

function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function updateStats() {
  totalApplications.textContent = applications.length;

  interviews.textContent = applications.filter(
    app => app.status === "Vorstellungsgespräch"
  ).length;

  rejections.textContent = applications.filter(
    app => app.status === "Absage"
  ).length;

  openApplications.textContent = applications.filter(
    app => app.status === "Bewerbung gesendet"
  ).length;

  acceptances.textContent = applications.filter(
    app => app.status === "Zusage"
  ).length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  overdueReminders.textContent = applications.filter(function(app) {
    if (!app.reminder) return false;

    const reminderDate = new Date(app.reminder + "T00:00:00");
    return reminderDate < today;
  }).length;
}

function getStatusClass(status) {
  if (status === "Bewerbung gesendet") return "status-sent";
  if (status === "Vorstellungsgespräch") return "status-interview";
  if (status === "Absage") return "status-rejection";
  if (status === "Zusage") return "status-accepted";
  return "";
}

function formatDate(date) {
  if (!date) return "Nicht festgelegt";

  const parts = date.split("-");
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function getReminderInfo(reminder) {
  if (!reminder) {
    return {
      text: "Kein Erinnerungsdatum",
      className: "reminder-none"
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const reminderDate = new Date(reminder + "T00:00:00");

  const difference = Math.round(
    (reminderDate - today) / (1000 * 60 * 60 * 24)
  );

  if (difference < 0) {
    return {
      text: "Überfällig – " + formatDate(reminder),
      className: "reminder-overdue"
    };
  }

  if (difference <= 7) {
    return {
      text: "Bald fällig – " + formatDate(reminder),
      className: "reminder-soon"
    };
  }

  return {
    text: "Geplant – " + formatDate(reminder),
    className: "reminder-planned"
  };
}

function renderApplications() {
  applicationList.innerHTML = "";

  const searchText = searchInput.value.toLowerCase();
  const selectedStatus = statusFilter.value;

  const filteredApplications = applications.filter(function(application) {
    const matchesSearch = application.company.toLowerCase().includes(searchText);

    const matchesStatus =
      selectedStatus === "Alle" || application.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  filteredApplications.forEach(function(application) {
    const card = document.createElement("div");

    card.innerHTML = `
      <h3></h3>
      <p class="position"></p>
      <p class="date"></p>

      <p><strong>Notizen:</strong></p>
      <p class="notes"></p>

      <p><strong>Erinnerungsdatum:</strong></p>
      <p class="reminder"></p>

      <p class="status-label">Aktueller Status:</p>
      <span class="status-badge"></span>

      <br><br>

      <label>Status ändern:</label>
      <select class="status-select">
        <option value="Bewerbung gesendet">Bewerbung gesendet</option>
        <option value="Vorstellungsgespräch">Vorstellungsgespräch</option>
        <option value="Absage">Absage</option>
        <option value="Zusage">Zusage</option>
      </select>

      <br>

      <button class="edit-button">Bearbeiten</button>
      <button class="delete-button">Bewerbung löschen</button>
    `;

    card.querySelector("h3").textContent = application.company;
    card.querySelector(".position").textContent = application.position;

    card.querySelector(".date").textContent =
      "Bewerbungsdatum: " + formatDate(application.date);

    card.querySelector(".notes").textContent =
      application.notes || "Keine Notizen vorhanden";

    const reminderInfo = getReminderInfo(application.reminder);
    const reminderElement = card.querySelector(".reminder");

    reminderElement.textContent = reminderInfo.text;
    reminderElement.classList.add(reminderInfo.className);

    const statusBadge = card.querySelector(".status-badge");
    statusBadge.textContent = application.status;
    statusBadge.classList.add(getStatusClass(application.status));

    const statusSelect = card.querySelector(".status-select");
    statusSelect.value = application.status;

    statusSelect.addEventListener("change", function() {
      application.status = statusSelect.value;
      saveApplications();
      renderApplications();
    });

    card.querySelector(".edit-button").addEventListener("click", function() {
      editingApplication = application;

      companyInput.value = application.company;
      positionInput.value = application.position;
      dateInput.value = application.date;
      notesInput.value = application.notes || "";
      reminderInput.value = application.reminder || "";

      addButton.textContent = "Änderungen speichern";

      companyInput.scrollIntoView({ behavior: "smooth" });
      companyInput.focus();
    });

    card.querySelector(".delete-button").addEventListener("click", function() {
      applications = applications.filter(app => app !== application);

      if (editingApplication === application) {
        editingApplication = null;
        addButton.textContent = "Bewerbung hinzufügen";
        clearForm();
      }

      saveApplications();
      renderApplications();
    });

    applicationList.appendChild(card);
  });

  updateStats();
}

function clearForm() {
  companyInput.value = "";
  positionInput.value = "";
  dateInput.value = "";
  notesInput.value = "";
  reminderInput.value = "";
}

function exportToCSV() {
  if (applications.length === 0) {
    alert("Keine Bewerbungen zum Exportieren vorhanden.");
    return;
  }

  const headers = [
    "Unternehmen",
    "Ausbildungsberuf",
    "Bewerbungsdatum",
    "Status",
    "Notizen",
    "Erinnerungsdatum"
  ];

  const rows = applications.map(function(app) {
    return [
      app.company,
      app.position,
      app.date,
      app.status,
      app.notes || "",
      app.reminder || ""
    ];
  });

  function escapeCSV(value) {
    return '"' + String(value ?? "").replace(/"/g, '""') + '"';
  }

  const csvContent = [
    headers.map(escapeCSV).join(";"),
    ...rows.map(row => row.map(escapeCSV).join(";"))
  ].join("\r\n");

  const blob = new Blob(
    ["\uFEFF" + csvContent],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "Meine_Bewerbungen.csv";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

exportButton.addEventListener("click", exportToCSV);

searchInput.addEventListener("input", renderApplications);
statusFilter.addEventListener("change", renderApplications);

addButton.addEventListener("click", function() {
  const company = companyInput.value.trim();
  const position = positionInput.value.trim();
  const date = dateInput.value;
  const notes = notesInput.value.trim();
  const reminder = reminderInput.value;

  if (company === "" || position === "" || date === "") {
    alert("Bitte fülle alle Pflichtfelder aus!");
    return;
  }

  if (editingApplication !== null) {
    editingApplication.company = company;
    editingApplication.position = position;
    editingApplication.date = date;
    editingApplication.notes = notes;
    editingApplication.reminder = reminder;

    editingApplication = null;
    addButton.textContent = "Bewerbung hinzufügen";
  } else {
    applications.push({
      company,
      position,
      date,
      notes,
      reminder,
      status: "Bewerbung gesendet"
    });
  }

  saveApplications();
  renderApplications();
  clearForm();
});

saveApplications();
renderApplications();