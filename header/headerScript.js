// Header: status pill, Wi-Fi icon, clock. Reads the fake data from mockdata/mockHeader.js.

const STATUS_LABELS = {
  active: "System Active",
  standby: "System Standby",
  maintenance: "System Maintenance"
};

const statusPill = document.getElementById("status-pill");
const statusText = document.getElementById("status-text");
const wifiIcon = document.getElementById("wifi-icon");
const clockTime = document.getElementById("clock-time");
const clockDate = document.getElementById("clock-date");

function setStatus(status) {
  if (!STATUS_LABELS[status]) return;
  statusPill.className = "status-pill status-" + status;
  statusText.textContent = STATUS_LABELS[status];
}

function setWifi(connected) {
  if (connected) {
    wifiIcon.src = "icons/wifi.svg";
    wifiIcon.alt = "Wi-Fi connected";
    wifiIcon.title = "Wi-Fi connected";
  } else {
    wifiIcon.src = "icons/wifi-off.svg";
    wifiIcon.alt = "Wi-Fi disconnected";
    wifiIcon.title = "Connection Lost";
  }
}

// Uses the viewer's device time (the ESP32 has no internet clock).
function updateClock() {
  const now = new Date();
  clockTime.textContent = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  });
  clockDate.textContent = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

// Start
setStatus(mockHeader.status);
setWifi(mockHeader.wifiConnected);
updateClock();
setInterval(updateClock, 1000);