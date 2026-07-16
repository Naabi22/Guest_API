const guestForm = document.getElementById("guest-form");
const nameInput = document.getElementById("guest-name");
const emailInput = document.getElementById("guest-email");
const guestListBody = document.getElementById("guest-list-body");
const counterText = document.getElementById("counter-text");
const submitBtn = document.getElementById("submit-btn");
const alertBox = document.getElementById("alert-box");

const SHEET_BEST_URL =
  "https://api.sheetbest.com/sheets/9ff9b42d-c01d-4976-8ac9-8c52465a9e2d";

const MAX_GUESTS = 10;
let guests = [];

// Fetch existing guests from Google Sheets on load
async function fetchGuests() {
  showAlert("Loading registered guests...", "success");
  try {
    const response = await fetch(SHEET_BEST_URL);
    if (!response.ok) throw new Error("Failed to connect to sheet");

    guests = await response.json();
    renderGuests();
    hideAlert();
  } catch (error) {
    showAlert("Could not retrieve guests from spreadsheet.", "error");
    console.error(error);
  }
}

// Render the UI based on data
function renderGuests() {
  guestListBody.innerHTML = "";

  guests.forEach((guest, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${guest.name}</td>
      <td>${guest.email}</td>
      <td><span class="status-badge">Registered</span></td>
    `;
    guestListBody.appendChild(row);
  });

  updateCounters();
}

// Update remaining limit UI
function updateCounters() {
  const remaining = MAX_GUESTS - guests.length;
  counterText.textContent = `Seats remaining: ${remaining} / ${MAX_GUESTS}`;

  if (guests.length >= MAX_GUESTS) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Registry Full";
  } else {
    submitBtn.disabled = false;
    submitBtn.textContent = "Register Guest";
  }
}

// Submit a Guest (POST to Sheet.best)
guestForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (guests.length >= MAX_GUESTS) {
    showAlert("Registry is full! Cannot add more guests.", "error");
    return;
  }

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();

  // Basic duplicate check against local state
  if (guests.some((g) => g.email.toLowerCase() === email.toLowerCase())) {
    showAlert("This email is already registered!", "error");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Registering...";

  try {
    // Send data to Sheet.best
    const response = await fetch(SHEET_BEST_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email }),
    });

    if (response.ok) {
      guests.push({ name, email });
      nameInput.value = "";
      emailInput.value = "";
      showAlert("Success! Added to the spreadsheet.", "success");
      renderGuests();
    } else {
      throw new Error("Failed to write to Sheet");
    }
  } catch (error) {
    showAlert("Error saving data. Please try again.", "error");
    console.error(error);
    updateCounters();
  }
});

// Alert Utilities
function showAlert(message, type) {
  alertBox.textContent = message;
  alertBox.className = `alert ${type}`;
  alertBox.classList.remove("hidden");
}

function hideAlert() {
  alertBox.classList.add("hidden");
}

// Initial Fetch on page load
fetchGuests();
