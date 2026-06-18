/** Chart styles aligned with student home (teal + coral) */

export const HOME_CHART = {
  teal: "#26a69a",
  tealSoft: "rgba(38, 166, 154, 0.15)",
  coral: "#fb6f40",
  coralSoft: "rgba(251, 111, 64, 0.12)",
  grid: "rgba(148, 163, 184, 0.25)",
  tick: "#94a3b8",
  font: "'Montserrat', system-ui, sans-serif",
};

export const homeChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "bottom",
      align: "center",
      labels: {
        usePointStyle: true,
        pointStyle: "circle",
        padding: 16,
        font: { family: HOME_CHART.font, size: 11 },
        color: "#64748b",
      },
    },
    tooltip: {
      backgroundColor: "#134e4a",
      titleFont: { family: HOME_CHART.font, size: 12, weight: "600" },
      bodyFont: { family: HOME_CHART.font, size: 11 },
      padding: 10,
      cornerRadius: 8,
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: {
        font: { family: HOME_CHART.font, size: 10 },
        color: HOME_CHART.tick,
        maxRotation: 0,
      },
    },
    y: {
      beginAtZero: true,
      grid: { color: HOME_CHART.grid },
      border: { display: false },
      ticks: {
        font: { family: HOME_CHART.font, size: 10 },
        color: HOME_CHART.tick,
        padding: 6,
      },
    },
  },
};
