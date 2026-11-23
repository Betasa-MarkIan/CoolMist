const mockFooter = {
  fan: { pwm: 620, bars: 4 },                       // bars: 0 to 4
  battery: { percent: 86 },                         // percent: 0 to 100 (red up to 20, yellow up to 50, green above)
  water: { percent: 18, status: "LOW" },            // status: "LOW" | "OK"
  controller: { name: "Predictive Fuzzy PID" }
};