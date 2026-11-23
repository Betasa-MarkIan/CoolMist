function makeSeries(start, end, count, wiggle) {
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const value = start + (end - start) * t + Math.sin(i * 0.9) * wiggle * (1 - t);
    return Number(value.toFixed(1));
  });
}

// data: 31 values, one per minute from -30 min to Now
const mockTrend = {
  temp: { data: makeSeries(34.9, 32.3, 31, 0.25), limit: 34, limitLabel: "Target: ≤ 34°C", unit: "°C" },
  hum: { data: makeSeries(42.0, 55.2, 31, 1.5), limit: 70, limitLabel: "Limit: ≤ 70%", unit: "%" }
};