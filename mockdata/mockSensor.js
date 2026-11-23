// history: 12 values, oldest to newest (arrow points up if the last value is not lower than the first)
const mockSensor = {
  temp: { value: 32.3, history: [33.6, 33.4, 33.5, 33.1, 33.0, 32.9, 32.7, 32.8, 32.6, 32.5, 32.4, 32.3] },
  hum: { value: 55.2, history: [50.1, 50.8, 51.5, 51.2, 52.4, 53.0, 53.6, 53.3, 54.2, 54.8, 55.0, 55.2] },
  wind: { value: 1.6, history: [1.1, 1.5, 1.0, 1.7, 1.3, 1.8, 1.2, 1.6, 1.1, 1.9, 1.4, 1.6] },
  pop: { value: 24, history: [18, 19, 20, 19, 21, 22, 21, 23, 24, 23, 25, 24] }
};