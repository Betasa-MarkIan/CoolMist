const mockMetric = {
  cooling: { value: -0.52, label: "Temp Decreasing", status: "decreasing" },   // status: "decreasing" | "increasing"
  rh: { value: 1.6, label: "Within Safe Rate", status: "safe" },               // status: "safe" | "above"
  duty: { onMin: 5, offMin: 2, phase: "ON" }                                   // phase: "ON" | "OFF"
};