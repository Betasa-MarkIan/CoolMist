// Shared helpers
function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function formatSigned(value) {
  return (value > 0 ? "+" : "") + value.toFixed(2);
}


// Header: status pill, Wi-Fi icon, clock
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
  wifiIcon.src = connected ? "icons/wifi.svg" : "icons/wifi-off.svg";
  wifiIcon.alt = connected ? "Wi-Fi connected" : "Wi-Fi disconnected";
  wifiIcon.title = connected ? "Wi-Fi connected" : "Connection Lost";
}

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


// Left cards: cooling rate, RH accumulation, duty cycle
function renderLeftCards(data) {
  setText("cooling-value", formatSigned(data.cooling.value));
  setText("cooling-badge-text", data.cooling.label);
  setText("cooling-badge-icon", data.cooling.status === "increasing" ? "▲" : "▼");

  setText("rh-value", formatSigned(data.rh.value));
  setText("rh-badge-text", data.rh.label);
  document.getElementById("rh-badge").classList.toggle("badge-warning", data.rh.status === "above");

  setText("duty-on", data.duty.onMin);
  setText("duty-off", data.duty.offMin);
  setText("duty-badge-text", "Current Phase: " + data.duty.phase);
}


// Sensor cards: values, arrows, small line charts
const SENSOR_COLORS = {
  temp: "#0ea5e9",
  hum: "#22c55e",
  wind: "#8b5cf6",
  pop: "#6366f1"
};

function setArrow(id, history) {
  const arrow = document.getElementById(id);
  if (!arrow) return;
  const rising = history[history.length - 1] >= history[0];
  arrow.src = rising ? "icons/arrowUp.svg" : "icons/arrowDown.svg";
  arrow.alt = rising ? "Rising" : "Falling";
}

function drawSparkline(canvasId, history, color) {
  return new Chart(document.getElementById(canvasId), {
    type: "line",
    data: {
      labels: history.map((_, i) => i),
      datasets: [{
        data: history,
        borderColor: color,
        backgroundColor: color + "22",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      events: [],
      layout: { padding: { top: 2, bottom: 2 } },
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      scales: { x: { display: false }, y: { display: false } }
    }
  });
}

function renderSensors(sensors) {
  setText("temp-value", sensors.temp.value.toFixed(1));
  setText("hum-value", sensors.hum.value.toFixed(1));
  setText("wind-value", sensors.wind.value.toFixed(1));
  setText("pop-value", sensors.pop.value);

  setArrow("temp-arrow", sensors.temp.history);
  setArrow("hum-arrow", sensors.hum.history);

  if (typeof Chart === "undefined") return;
  drawSparkline("temp-spark", sensors.temp.history, SENSOR_COLORS.temp);
  drawSparkline("hum-spark", sensors.hum.history, SENSOR_COLORS.hum);
  drawSparkline("wind-spark", sensors.wind.history, SENSOR_COLORS.wind);
  drawSparkline("pop-spark", sensors.pop.history, SENSOR_COLORS.pop);
}


// Trend charts: past 30 minutes with a target or limit line
function drawTrend(canvasId, trend, color, yAxis) {
  const last = trend.data.length - 1;
  const labels = trend.data.map((_, i) => i - last);

  return new Chart(document.getElementById(canvasId), {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          data: trend.data,
          borderColor: color,
          backgroundColor: color + "22",
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: trend.data.map((_, i) => (i === last ? 4 : 0)),
          pointBackgroundColor: color,
          pointHoverRadius: 5
        },
        {
          data: trend.data.map(() => trend.limit),
          borderColor: "#7a8ea8",
          borderWidth: 1.5,
          borderDash: [5, 4],
          fill: false,
          pointRadius: 0,
          pointHoverRadius: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      layout: { padding: { right: 14, bottom: 4 } },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          filter: (item) => item.datasetIndex === 0,
          callbacks: {
            title: (items) => {
              const m = Number(items[0].label);
              return m === 0 ? "Now" : Math.abs(m) + " min ago";
            },
            label: (item) => item.parsed.y + trend.unit
          }
        }
      },
      scales: {
        x: {
          grid: { color: "#e6edf5", drawTicks: false },
          border: { display: false },
          ticks: {
            autoSkip: false,
            maxRotation: 0,
            padding: 10,
            align: "inner",
            callback: function (value) {
              const m = Number(this.getLabelForValue(value));
              if (m === 0) return "Now";
              return m % 10 === 0 ? m + " min" : "";
            }
          }
        },
        y: {
          min: yAxis.min,
          max: yAxis.max,
          grid: { color: "#e6edf5" },
          border: { display: false },
          ticks: {
            stepSize: yAxis.step,
            padding: 8,
            callback: (value) => value + (trend.unit === "%" ? "%" : "")
          }
        }
      }
    }
  });
}

function renderTrends(trends) {
  const tempNow = trends.temp.data[trends.temp.data.length - 1];
  const humNow = trends.hum.data[trends.hum.data.length - 1];

  setText("temp-legend-current", "Current: " + tempNow.toFixed(1) + trends.temp.unit);
  setText("temp-legend-limit", trends.temp.limitLabel);
  setText("hum-legend-current", "Current: " + humNow.toFixed(1) + trends.hum.unit);
  setText("hum-legend-limit", trends.hum.limitLabel);

  if (typeof Chart === "undefined") return;

  Chart.defaults.font.family = '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif';
  Chart.defaults.font.size = 11;
  Chart.defaults.color = "#5d7896";

  drawTrend("temp-trend", trends.temp, SENSOR_COLORS.temp, { min: 30, max: 36, step: 2 });
  drawTrend("hum-trend", trends.hum, SENSOR_COLORS.hum, { min: 20, max: 80, step: 20 });
}


// Footer: fan, battery, water level, controller
const BATTERY_RED_MAX = 20;
const BATTERY_YELLOW_MAX = 50;

function renderFooter(data) {
  setText("fan-pwm", "PWM: " + data.fan.pwm);
  document.querySelectorAll("#fan-bars span").forEach((bar, i) => {
    bar.classList.toggle("on", i < data.fan.bars);
  });

  setText("battery-percent", data.battery.percent + "%");
  const litCells = Math.ceil(data.battery.percent / 25);
  const batteryLevel = data.battery.percent <= BATTERY_RED_MAX ? "low" : data.battery.percent <= BATTERY_YELLOW_MAX ? "mid" : "high";
  document.getElementById("battery-cells").className = "battery-body battery-" + batteryLevel;
  document.querySelectorAll("#battery-cells span").forEach((cell, i) => {
    cell.classList.toggle("on", i < litCells);
  });

  document.getElementById("water-fill").style.width = data.water.percent + "%";
  setText("water-status", data.water.status);
  document.getElementById("water-box").className = "water-container water-" + data.water.status.toLowerCase();

  setText("controller-name", data.controller.name);
}


// Start
if (typeof Chart === "undefined") {
  console.error("Chart.js not found. Put chart.umd.min.js inside the lib/ folder.");
}

setStatus(mockHeader.status);
setWifi(mockHeader.wifiConnected);
updateClock();
setInterval(updateClock, 1000);

renderLeftCards(mockMetric);
renderSensors(mockSensor);
renderTrends(mockTrend);
renderFooter(mockFooter);