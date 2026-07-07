// EcoVision AI - Core Logic

// Initial Pre-loaded Demo Database (Centered around Madurai)
let reports = [
  {
    id: "REP-4081",
    classification: "Water Pollution",
    confidence: "91%",
    severity: "High",
    coords: "9.9252° N, 78.1198° E",
    mapX: 180,
    mapY: 190,
    authority: "Madurai Corporation Water Works Division",
    description: "Heavy sewage discharge directly into the Vaigai riverbank near Albert Victor Bridge. The water color has turned dark brown with significant odor.",
    status: "Pending",
    image: "https://images.unsplash.com/photo-1618477462146-050d2767eac4?auto=format&fit=crop&w=800&q=80",
    timeline: [
      { time: "07 July 2026, 08:30 AM", txt: "Reported by Citizen using EcoVision AI App" },
      { time: "07 July 2026, 08:30 AM", txt: "AI Auto-Routed: High Severity alert dispatched to Water Works Division" }
    ],
    box: { left: "12%", top: "38%", width: "75%", height: "50%", label: "POLLUTED_WATER: 91%" }
  },
  {
    id: "REP-4082",
    classification: "Garbage Dumping",
    confidence: "95%",
    severity: "Medium",
    coords: "9.9328° N, 78.1362° E",
    mapX: 320,
    mapY: 130,
    authority: "East Zone Sanitation Office (Madurai)",
    description: "Huge pile of plastics, household garbage, and cardboard overflow blocking the walkway near Anna Nagar Main Road. Attracting stray dogs and pests.",
    status: "Investigating",
    image: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80",
    timeline: [
      { time: "06 July 2026, 02:15 PM", txt: "Reported by Citizen using EcoVision AI App" },
      { time: "06 July 2026, 02:16 PM", txt: "AI Auto-Routed: Sanitation Office notified" },
      { time: "06 July 2026, 04:00 PM", txt: "Inspector Assigned: Sanitary Officer S. Pandian dispatched to site" }
    ],
    box: { left: "18%", top: "32%", width: "62%", height: "55%", label: "GARBAGE_HEAP: 95%" }
  },
  {
    id: "REP-4083",
    classification: "Tree Felling",
    confidence: "97%",
    severity: "Critical",
    coords: "10.0094° N, 78.2120° E",
    mapX: 420,
    mapY: 80,
    authority: "Tamil Nadu Forest Department (Madurai District)",
    description: "Illegal felling of mature neem trees along the foothills pathway near Alagar Kovil temple park area. Spotted wood logs loaded into an unmarked vehicle.",
    status: "Pending",
    image: "https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&w=800&q=80",
    timeline: [
      { time: "07 July 2026, 09:10 AM", txt: "Reported by Citizen using EcoVision AI App" },
      { time: "07 July 2026, 09:11 AM", txt: "AI Auto-Routed: Critical environmental threat sent to Forest Ranger Division" }
    ],
    box: { left: "25%", top: "25%", width: "50%", height: "65%", label: "CUT_LOGS: 97%" }
  }
];

// Active State Tracker
let activeScanData = null;
let selectedReport = null;

// DOM Elements
const navBtns = document.querySelectorAll(".nav-btn");
const panels = document.querySelectorAll(".section-panel");
const dropZone = document.getElementById("drop-zone");
const fileInput = document.getElementById("file-input");
const presetCards = document.querySelectorAll(".preset-card");
const reportingForm = document.getElementById("reporting-form");
const reportDescInput = document.getElementById("report-desc");
const btnSubmitReport = document.getElementById("btn-submit-report");

// AI Scanner Elements
const scannerWrapper = document.getElementById("scanner-wrapper");
const scannerPlaceholder = document.getElementById("scanner-placeholder");
const previewImage = document.getElementById("preview-image");
const scannerOverlay = document.getElementById("scanner-overlay");
const diagnosticsPanel = document.getElementById("diagnostics-panel");
const aiStatusBadge = document.getElementById("ai-status");
const resClassification = document.getElementById("res-classification");
const resConfidence = document.getElementById("res-confidence");
const confidenceBar = document.getElementById("confidence-bar");
const resSeverity = document.getElementById("res-severity");
const resCoords = document.getElementById("res-coords");
const resAuthority = document.getElementById("res-authority");

// Toast Notification
function showToast(message, type = "success") {
  const wrapper = document.getElementById("toast-wrapper");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-message">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
  `;
  wrapper.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// Navigation Tabs
navBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    navBtns.forEach(b => b.classList.remove("active"));
    panels.forEach(p => p.classList.remove("active"));
    
    btn.classList.add("active");
    const target = btn.dataset.target;
    document.getElementById(target).classList.add("active");
    
    if (target === "dashboard-panel") {
      renderMap();
      renderReportsTable();
      updateDashboardStats();
    } else if (target === "analytics-panel") {
      renderCharts();
    }
  });
});

// Drag & Drop
dropZone.addEventListener("click", () => fileInput.click());
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("highlight");
});
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("highlight"));
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("highlight");
  if (e.dataTransfer.files.length) {
    handleFileUpload(e.dataTransfer.files[0]);
  }
});

fileInput.addEventListener("change", (e) => {
  if (e.target.files.length) {
    handleFileUpload(e.target.files[0]);
  }
});

// Demo presets click
presetCards.forEach(card => {
  card.addEventListener("click", () => {
    const type = card.dataset.preset;
    const imgEl = card.querySelector("img");
    runAIScan(imgEl.src, type);
  });
});

// File upload processor
function handleFileUpload(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    // Generate simulated coordinates based on file upload
    const mockCoordTypes = ["garbage", "water", "trees"];
    const randomType = mockCoordTypes[Math.floor(Math.random() * mockCoordTypes.length)];
    runAIScan(e.target.result, randomType);
  };
  reader.readAsDataURL(file);
}

// Simulated AI scan engine
function runAIScan(imageSrc, type) {
  // Clear previous results & target boxes
  const oldBoxes = scannerOverlay.querySelectorAll(".scanner-target");
  oldBoxes.forEach(b => b.remove());
  
  // Set Preview
  scannerPlaceholder.style.display = "none";
  previewImage.src = imageSrc;
  previewImage.style.display = "block";
  scannerOverlay.style.display = "block";
  scannerOverlay.classList.add("scanning");
  diagnosticsPanel.style.display = "none";
  btnSubmitReport.disabled = true;
  
  aiStatusBadge.textContent = "SCANNING...";
  aiStatusBadge.className = "ai-badge";
  
  // Define mock outputs based on issue type
  let scanResult = {};
  const dateStr = new Date().toLocaleString();
  
  if (type === "garbage") {
    scanResult = {
      classification: "Garbage Dumping",
      confidence: "94.6%",
      confidenceVal: 94.6,
      severity: "Medium",
      coords: `9.93${Math.floor(Math.random()*800+100)}° N, 78.14${Math.floor(Math.random()*800+100)}° E`,
      mapX: Math.floor(Math.random()*300+100),
      mapY: Math.floor(Math.random()*200+80),
      authority: "Zone Sanitation Bureau, Madurai",
      description: "",
      image: imageSrc,
      box: { left: "20%", top: "35%", width: "60%", height: "45%", label: "GARBAGE_HEAP: 94.6%" }
    };
  } else if (type === "water") {
    scanResult = {
      classification: "Water Pollution",
      confidence: "89.2%",
      confidenceVal: 89.2,
      severity: "High",
      coords: `9.92${Math.floor(Math.random()*800+100)}° N, 78.11${Math.floor(Math.random()*800+100)}° E`,
      mapX: Math.floor(Math.random()*200+50),
      mapY: Math.floor(Math.random()*150+150),
      authority: "Madurai Corporation Public Health Dept",
      description: "",
      image: imageSrc,
      box: { left: "10%", top: "40%", width: "80%", height: "45%", label: "POLLUTED_WATER: 89.2%" }
    };
  } else {
    // Trees
    scanResult = {
      classification: "Tree Felling",
      confidence: "97.1%",
      confidenceVal: 97.1,
      severity: "Critical",
      coords: `10.00${Math.floor(Math.random()*800+100)}° N, 78.21${Math.floor(Math.random()*800+100)}° E`,
      mapX: Math.floor(Math.random()*100+350),
      mapY: Math.floor(Math.random()*100+50),
      authority: "Tamil Nadu Forest Dept Division",
      description: "",
      image: imageSrc,
      box: { left: "25%", top: "25%", width: "50%", height: "65%", label: "CUT_LOGS: 97.1%" }
    };
  }
  
  // Simulated Diagnostic Delay
  setTimeout(() => {
    // End scanning animation
    scannerOverlay.classList.remove("scanning");
    aiStatusBadge.textContent = "AI LOGGED";
    aiStatusBadge.style.boxShadow = "0 0 10px rgba(6, 182, 212, 0.4)";
    
    // Draw Bounding Box
    const targetBox = document.createElement("div");
    targetBox.className = "scanner-target";
    targetBox.style.left = scanResult.box.left;
    targetBox.style.top = scanResult.box.top;
    targetBox.style.width = scanResult.box.width;
    targetBox.style.height = scanResult.box.height;
    targetBox.style.display = "block";
    
    const targetLabel = document.createElement("span");
    targetLabel.className = "target-label";
    targetLabel.textContent = scanResult.box.label;
    targetBox.appendChild(targetLabel);
    scannerOverlay.appendChild(targetBox);
    
    // Fill Diagnostic Card
    resClassification.textContent = scanResult.classification;
    resConfidence.textContent = scanResult.confidence;
    confidenceBar.style.width = `${scanResult.confidenceVal}%`;
    
    // Severity pill
    resSeverity.textContent = scanResult.severity;
    resSeverity.className = `severity-pill ${scanResult.severity.toLowerCase()}`;
    
    resCoords.textContent = scanResult.coords;
    resAuthority.textContent = scanResult.authority;
    
    // Render Results panel
    diagnosticsPanel.style.display = "block";
    btnSubmitReport.disabled = false;
    
    // Track active data
    activeScanData = scanResult;
    showToast("AI Environmental Scan Complete: Issue identified.");
  }, 2200);
}

// Form Submission handling
reportingForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!activeScanData) return;
  
  const reportId = "REP-" + Math.floor(Math.random() * 9000 + 1000);
  const dateStr = new Date().toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  
  const newReport = {
    id: reportId,
    classification: activeScanData.classification,
    confidence: activeScanData.confidence,
    severity: activeScanData.severity,
    coords: activeScanData.coords,
    mapX: activeScanData.mapX,
    mapY: activeScanData.mapY,
    authority: activeScanData.authority,
    description: reportDescInput.value.trim() || `No additional citizen remarks provided. Automated EcoVision AI report flagged under ${activeScanData.severity} priority.`,
    status: "Pending",
    image: activeScanData.image,
    timeline: [
      { time: dateStr, txt: "Reported by Citizen via EcoVision AI Platform" },
      { time: dateStr, txt: `AI Automated Analysis dispatched to ${activeScanData.authority}` }
    ],
    box: activeScanData.box
  };
  
  reports.unshift(newReport);
  
  // Clear forms and reset citizen scanner
  reportDescInput.value = "";
  activeScanData = null;
  btnSubmitReport.disabled = true;
  diagnosticsPanel.style.display = "none";
  previewImage.style.display = "none";
  scannerOverlay.style.display = "none";
  scannerPlaceholder.style.display = "block";
  
  showToast(`Report ${reportId} successfully submitted and routed!`);
  
  // Auto-switch to Authority Dashboard to showcase CRUD loop
  setTimeout(() => {
    const dashBtn = document.querySelector('[data-target="dashboard-panel"]');
    if (dashBtn) dashBtn.click();
    selectReport(newReport.id);
  }, 1000);
});

// Update Dashboard Statistics
function updateDashboardStats() {
  const total = reports.length;
  const pending = reports.filter(r => r.status === "Pending").length;
  const investigating = reports.filter(r => r.status === "Investigating").length;
  const resolved = reports.filter(r => r.status === "Resolved").length;
  
  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-pending").textContent = pending;
  document.getElementById("stat-investigating").textContent = investigating;
  document.getElementById("stat-resolved").textContent = resolved;
}

// Draw Reports Log Table
function renderReportsTable() {
  const categoryFilter = document.getElementById("filter-category").value;
  const statusFilter = document.getElementById("filter-status").value;
  const tbody = document.getElementById("reports-table-body");
  tbody.innerHTML = "";
  
  const filtered = reports.filter(r => {
    const matchesCat = categoryFilter === "all" || r.classification === categoryFilter;
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    return matchesCat && matchesStatus;
  });
  
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem;">No matching incidents logged.</td></tr>`;
    return;
  }
  
  filtered.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td style="font-family: var(--font-mono); font-weight: 600;">${r.id}</td>
      <td style="font-weight: 600;">${r.classification}</td>
      <td>${r.coords.split(',')[0]}</td>
      <td><span class="severity-pill ${r.severity.toLowerCase()}">${r.severity}</span></td>
      <td><span class="status-badge ${r.status.toLowerCase()}">${r.status}</span></td>
    `;
    tr.addEventListener("click", () => selectReport(r.id));
    tbody.appendChild(tr);
  });
}

// Add Filter Event Listeners
document.getElementById("filter-category").addEventListener("change", renderReportsTable);
document.getElementById("filter-status").addEventListener("change", renderReportsTable);

// Select specific report to open Detail panel
function selectReport(id) {
  const r = reports.find(item => item.id === id);
  if (!r) return;
  
  selectedReport = r;
  
  document.getElementById("detail-placeholder").style.display = "none";
  const content = document.getElementById("detail-content");
  content.style.display = "flex";
  
  // Fill details
  document.getElementById("det-classification").textContent = r.classification;
  document.getElementById("det-id").textContent = r.id;
  document.getElementById("det-image").src = r.image;
  
  const statusBadge = document.getElementById("det-status");
  statusBadge.textContent = r.status;
  statusBadge.className = `status-badge ${r.status.toLowerCase()}`;
  
  const sevPill = document.getElementById("det-severity");
  sevPill.textContent = r.severity;
  sevPill.className = `severity-pill ${r.severity.toLowerCase()}`;
  
  document.getElementById("det-confidence").textContent = r.confidence;
  document.getElementById("det-coords").textContent = r.coords;
  document.getElementById("det-authority").textContent = r.authority;
  document.getElementById("det-desc").textContent = r.description;
  
  // Render timeline history
  const timelineWrap = document.getElementById("det-timeline");
  timelineWrap.innerHTML = "";
  r.timeline.forEach((step, idx) => {
    const item = document.createElement("div");
    item.className = `timeline-item ${idx === r.timeline.length - 1 ? 'completed' : ''}`;
    item.innerHTML = `
      <div class="timeline-time">${step.time}</div>
      <div class="timeline-txt">${step.txt}</div>
    `;
    timelineWrap.appendChild(item);
  });
  
  // Re-draw map to highlight the selected pin
  renderMap();
}

// Action Button Listeners
document.getElementById("btn-action-investigate").addEventListener("click", () => {
  if (!selectedReport) return;
  if (selectedReport.status === "Investigating" || selectedReport.status === "Resolved") {
    showToast("This report is already active or completed.", "info");
    return;
  }
  
  const dateStr = new Date().toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  selectedReport.status = "Investigating";
  selectedReport.timeline.push({
    time: dateStr,
    txt: "Inspector Dispatched: On-site verification initiated."
  });
  
  selectReport(selectedReport.id);
  renderReportsTable();
  updateDashboardStats();
  showToast(`Inspector dispatched to ${selectedReport.id}`);
});

document.getElementById("btn-action-resolve").addEventListener("click", () => {
  if (!selectedReport) return;
  if (selectedReport.status === "Resolved") {
    showToast("This incident has already been resolved.", "info");
    return;
  }
  
  const dateStr = new Date().toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  selectedReport.status = "Resolved";
  selectedReport.timeline.push({
    time: dateStr,
    txt: "Resolved: Remediation completed and verified by Field Officers."
  });
  
  selectReport(selectedReport.id);
  renderReportsTable();
  updateDashboardStats();
  showToast(`Case ${selectedReport.id} marked as resolved!`);
});

// Render Mock Geo-Map Canvas
function renderMap() {
  const canvas = document.getElementById("map-canvas");
  if (!canvas) return;
  
  const ctx = canvas.getContext("2d");
  const rect = canvas.parentNode.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
  
  // Clear & Draw grid lines (Tech Theme)
  ctx.fillStyle = "#0c0e14";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
  ctx.lineWidth = 1;
  
  const gridSize = 40;
  for (let x = 0; x < canvas.width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  
  // Draw mock river path (Vaigai river through Madurai)
  ctx.strokeStyle = "rgba(6, 182, 212, 0.15)";
  ctx.lineWidth = 20;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(0, canvas.height * 0.7);
  ctx.bezierCurveTo(canvas.width * 0.3, canvas.height * 0.5, canvas.width * 0.6, canvas.height * 0.8, canvas.width, canvas.height * 0.4);
  ctx.stroke();
  
  // Label the River
  ctx.fillStyle = "rgba(6, 182, 212, 0.4)";
  ctx.font = "italic 700 10px var(--font-sans)";
  ctx.fillText("VAIGAI RIVER", canvas.width * 0.4, canvas.height * 0.62);
  
  // Draw primary ring roads
  ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.4, 0, Math.PI * 2);
  ctx.stroke();
  
  // Draw pins
  reports.forEach(r => {
    const isSelected = selectedReport && selectedReport.id === r.id;
    let color = "";
    
    switch (r.severity) {
      case "Low": color = "80, 84%, 40%"; break; // HSL parts
      case "Medium": color = "45, 90%, 50%"; break;
      case "High": color = "12, 85%, 52%"; break;
      case "Critical": color = "280, 80%, 55%"; break;
    }
    
    const x = (r.mapX / 500) * canvas.width;
    const y = (r.mapY / 300) * canvas.height;
    
    // Draw outer glow
    ctx.shadowBlur = isSelected ? 15 : 8;
    ctx.shadowColor = `hsl(${color})`;
    
    // Inner dot
    ctx.fillStyle = `hsl(${color})`;
    ctx.beginPath();
    ctx.arc(x, y, isSelected ? 8 : 5, 0, Math.PI * 2);
    ctx.fill();
    
    // Reset shadow
    ctx.shadowBlur = 0;
    
    // Ring around pin
    ctx.strokeStyle = `hsla(${color}, 0.5)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, isSelected ? 14 : 9, 0, Math.PI * 2);
    ctx.stroke();
    
    // Label if selected
    if (isSelected) {
      ctx.fillStyle = "#fff";
      ctx.font = "bold 9px var(--font-mono)";
      ctx.textAlign = "center";
      ctx.fillText(r.id, x, y - 20);
      
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.font = "600 8px var(--font-sans)";
      ctx.fillText(r.classification, x, y - 11);
    }
  });
}

// Canvas click detector
document.getElementById("map-canvas").addEventListener("click", (e) => {
  const canvas = document.getElementById("map-canvas");
  const rect = canvas.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const clickY = e.clientY - rect.top;
  
  // Find closest pin within 15px radius
  const found = reports.find(r => {
    const pinX = (r.mapX / 500) * canvas.width;
    const pinY = (r.mapY / 300) * canvas.height;
    const dist = Math.sqrt(Math.pow(clickX - pinX, 2) + Math.pow(clickY - pinY, 2));
    return dist < 18;
  });
  
  if (found) {
    selectReport(found.id);
  }
});

// Render SVG/CSS Charts
function renderCharts() {
  const garbageCount = reports.filter(r => r.classification === "Garbage Dumping").length;
  const waterCount = reports.filter(r => r.classification === "Water Pollution").length;
  const treeCount = reports.filter(r => r.classification === "Tree Felling").length;
  
  const pendingCount = reports.filter(r => r.status === "Pending").length;
  const invCount = reports.filter(r => r.status === "Investigating").length;
  const resCount = reports.filter(r => r.status === "Resolved").length;
  
  const maxCategory = Math.max(garbageCount, waterCount, treeCount, 1);
  const maxStatus = Math.max(pendingCount, invCount, resCount, 1);
  
  // Category Chart Heights
  document.getElementById("chart-bar-garbage").style.height = `${(garbageCount / maxCategory) * 80}%`;
  document.getElementById("chart-val-garbage").textContent = garbageCount;
  
  document.getElementById("chart-bar-water").style.height = `${(waterCount / maxCategory) * 80}%`;
  document.getElementById("chart-val-water").textContent = waterCount;
  
  document.getElementById("chart-bar-trees").style.height = `${(treeCount / maxCategory) * 80}%`;
  document.getElementById("chart-val-trees").textContent = treeCount;
  
  // Status Chart Heights
  document.getElementById("chart-bar-pending").style.height = `${(pendingCount / maxStatus) * 80}%`;
  document.getElementById("chart-val-pending").textContent = pendingCount;
  
  document.getElementById("chart-bar-investigating").style.height = `${(invCount / maxStatus) * 80}%`;
  document.getElementById("chart-val-investigating").textContent = invCount;
  
  document.getElementById("chart-bar-resolved").style.height = `${(resCount / maxStatus) * 80}%`;
  document.getElementById("chart-val-resolved").textContent = resCount;
}

// Initial stats trigger
window.addEventListener("resize", () => {
  const activePanel = document.querySelector(".section-panel.active").id;
  if (activePanel === "dashboard-panel") renderMap();
});

updateDashboardStats();