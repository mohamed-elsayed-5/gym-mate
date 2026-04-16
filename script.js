// --- CONFIGURATION ---
const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwF5_cc6VglT0ow4PQ041dK1U5FOpC3rJWZ2UIHCcanTQFghAWI0h4QrL__4IXHw0JcpA/exec';

// --- DATA STRUCTURE ---
const WORKOUT_SPLIT = {
  "Push": [
    "Bird Dog",
    "Chest Press Machine",
    "Chest Fly Machine",
    "Chest Supported Dumbbell Lateral Raise",
    "SA Cable Triceps Extension",
    "Dual Rope Triceps Extension",
    "Dumbbell Wrist Extension"
  ],
  "Pull": [
    "Bird Dog",
    "Hammer Strength Row Machine",
    "Wide Grip Cable Row",
    "Neutral Grip Cable Lumbar Lat Row",
    "SA Cross Cable Rear Delt Fly",
    "Dual Cable Shrugs",
    "Face-In Cable Curl",
    "Rope Cable Hammer Curl"
  ],
  "Legs": [
    "Floor Bridge",
    "Dumbbell Bulgarian Split Squat",
    "Seated Leg Curl",
    "Leg Extension Machine",
    "Sumo Squat",
    "Dumbbell Stiff-Leg Deadlift",
    "Horizontal Calf Raise"
  ],
  "Upper": [
    "Incline Dumbbell Press",
    "SA Cable Lat Pulldown",
    "Upper Back Pulldown",
    "Cable Lateral Raise",
    "Straight-Bar Triceps Extension",
    "Face-In Cable Curl",
    "Cable Wrist Curl",
    "Side Plank"
  ]
};

// --- INDEX.HTML LOGIC ---
function selectWorkout(splitName) {
  localStorage.setItem("selectedWorkout", splitName);
  window.location.href = "workout.html";
}

// --- WORKOUT.HTML LOGIC ---
document.addEventListener("DOMContentLoaded", () => {
  const exerciseList = document.getElementById("exerciseList");
  const workoutTitle = document.getElementById("workoutTitle");

  if (exerciseList && workoutTitle) {
    const selectedWorkout = localStorage.getItem("selectedWorkout");

    if (!selectedWorkout || !WORKOUT_SPLIT[selectedWorkout]) {
      workoutTitle.innerText = "—";
      return;
    }

    workoutTitle.innerText = selectedWorkout.toUpperCase();

    // Set exercise count badge
    const countEl = document.getElementById("exerciseCount");
    if (countEl) countEl.textContent = `${WORKOUT_SPLIT[selectedWorkout].length} EX`;

    renderExercises(selectedWorkout);
  }
});

function goBack() {
  window.location.href = "index.html";
}

function renderExercises(workoutKey) {
  const listContainer = document.getElementById("exerciseList");
  const exercises = WORKOUT_SPLIT[workoutKey];
  listContainer.innerHTML = "";

  const lastSessionDataJSON = localStorage.getItem(`last_${workoutKey}`);
  const lastSessionData = lastSessionDataJSON ? JSON.parse(lastSessionDataJSON) : {};

  exercises.forEach((exercise, index) => {
    const previousWeight = lastSessionData[exercise]?.weight || "";
    const previousReps   = lastSessionData[exercise]?.reps   || "";

    const card = document.createElement("div");
    card.className = "exercise-card";
    // Staggered animation
    card.style.animationDelay = `${index * 0.05}s`;

    card.innerHTML = `
      <div class="card-header">
        <span class="card-num">0${index + 1}</span>
        <span class="card-dot"></span>
      </div>
      <div class="exercise-name">${exercise}</div>
      <div class="input-row">
        <div class="input-group">
          <label>Weight</label>
          <input
            type="number"
            step="0.5"
            id="weight_${index}"
            value="${previousWeight}"
            placeholder="0"
            inputmode="decimal"
          />
          <span class="input-unit">KG</span>
        </div>
        <div class="input-group">
          <label>Reps</label>
          <input
            type="number"
            id="reps_${index}"
            value="${previousReps}"
            placeholder="0"
            inputmode="numeric"
          />
          <span class="input-unit">REPS</span>
        </div>
      </div>
    `;

    listContainer.appendChild(card);
  });
}

async function saveWorkout() {
  const saveBtn     = document.getElementById("saveBtn");
  const saveBtnText = document.getElementById("saveBtnText");
  const selectedWorkout = localStorage.getItem("selectedWorkout");
  const exercises = WORKOUT_SPLIT[selectedWorkout];

  if (!exercises) return;

  saveBtnText.textContent = "SAVING...";
  saveBtn.disabled = true;

  const currentSessionData = {};
  const exercisePayload    = [];

  exercises.forEach((exercise, index) => {
    const weightVal = document.getElementById(`weight_${index}`).value;
    const repsVal   = document.getElementById(`reps_${index}`).value;
    const weight    = weightVal ? parseFloat(weightVal) : 0;
    const reps      = repsVal  ? parseInt(repsVal)      : 0;

    currentSessionData[exercise] = { weight, reps };
    exercisePayload.push({ name: exercise, weight, reps });
  });

  const today = new Date().toISOString().split('T')[0];
  const payload = {
    date: today,
    workout: selectedWorkout,
    exercises: exercisePayload
  };

  try {
    console.log("Submitting payload:", payload);

    const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    localStorage.setItem(`last_${selectedWorkout}`, JSON.stringify(currentSessionData));
    clearInputs();
    showToast();

  } catch (error) {
    console.error("Failed to save:", error);
    alert("Error saving workout. Check your connection and Apps Script URL.");
  } finally {
    saveBtnText.textContent = "SAVE SESSION";
    saveBtn.disabled = false;
  }
}

function showToast() {
  const toast = document.getElementById("toast");
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

function clearInputs() {
  document.querySelectorAll('input').forEach(input => { input.value = ""; });
}
