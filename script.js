let participants = [];
let scores = {};
let totalScoresSubmitted = 0;

function showSection(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (id === "metrics") updateMetrics();
}

function addParticipant() {
  const name = document.getElementById("participantName").value.trim();
  if (!name) return alert("Enter a valid name/team");

  if (participants.includes(name)) return alert("This name is already added!");

  participants.push(name);
  scores[name] = [];

  updateParticipantsUI();
  document.getElementById("participantName").value = "";
}

function updateParticipantsUI() {
  const list = document.getElementById("participantsList");
  list.innerHTML = "";
  participants.forEach(p => {
    const li = document.createElement("li");
    li.textContent = p;
    list.appendChild(li);
  });

  const select = document.getElementById("selectParticipant");
  select.innerHTML = "";
  participants.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p;
    opt.textContent = p;
    select.appendChild(opt);
  });

  updateDashboard();
}

function addCriteriaScores() {
  const name = document.getElementById("selectParticipant").value;
  const perf = parseFloat(document.getElementById("perfScore").value);
  const style = parseFloat(document.getElementById("styleScore").value);
  const creativity = parseFloat(document.getElementById("creativityScore").value);

  // Validate scores
  if ([perf, style, creativity].some(isNaN)) {
    return alert("Enter valid numbers for all criteria (0–100).");
  }
  if ([perf, style, creativity].some(s => s < 0 || s > 100)) {
    return alert("Scores must be between 0 and 100.");
  }

  const total = perf + style + creativity;
  scores[name].push(total);
  totalScoresSubmitted++;

  logScore(name, perf, style, creativity, total);
  updateDashboard();

  // Reset inputs
  document.getElementById("perfScore").value = "";
  document.getElementById("styleScore").value = "";
  document.getElementById("creativityScore").value = "";
}

function logScore(name, perf, style, creativity, total) {
  const logs = document.getElementById("logsList");
  const li = document.createElement("li");
  li.textContent = `${name}: Performance=${perf}, Style=${style}, Creativity=${creativity} → Total=${total}`;
  logs.appendChild(li);
}

function updateDashboard() {
  const tbody = document.querySelector("#scoreTable tbody");
  tbody.innerHTML = "";

  let ranking = [];

  participants.forEach(name => {
    const total = scores[name].reduce((a, b) => a + b, 0);
    const avg = scores[name].length ? (total / scores[name].length).toFixed(2) : "0.00";
    ranking.push({ name, total, avg });

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${name}</td>
      <td>${scores[name].join(", ") || "--"}</td>
      <td>${total}</td>
      <td>${avg}</td>
      <td>--</td>
    `;
    tbody.appendChild(row);
  });

  // Sort ranking
  ranking.sort((a, b) => b.total - a.total);
  ranking.forEach((r, i) => {
    tbody.querySelectorAll("tr")[participants.indexOf(r.name)].lastElementChild.textContent = i + 1;
  });

  if (ranking.length > 0) {
    document.getElementById("winnerName").textContent = `🏆 ${ranking[0].name}`;
    document.getElementById("winnerScore").textContent = `Total: ${ranking[0].total}`;
  }
}

function updateMetrics() {
  document.getElementById("metricParticipants").textContent = participants.length;
  document.getElementById("metricScores").textContent = totalScoresSubmitted;

  let allScores = [];
  for (let p in scores) {
    allScores = allScores.concat(scores[p]);
  }

  if (allScores.length > 0) {
    const highest = Math.max(...allScores);
    const lowest = Math.min(...allScores);
    const avg = (allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(2);

    document.getElementById("metricHighest").textContent = highest;
    document.getElementById("metricLowest").textContent = lowest;
    document.getElementById("metricAverage").textContent = avg;
  } else {
    document.getElementById("metricHighest").textContent = "--";
    document.getElementById("metricLowest").textContent = "--";
    document.getElementById("metricAverage").textContent = "--";
  }
}
