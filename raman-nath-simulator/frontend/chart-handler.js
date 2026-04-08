// chart-handler.js — Large Full-Width Chart (v3)
let chart;
const mOrders = [-3, -2, -1, 0, 1, 2, 3];

function initChart() {
  const ctx = document.getElementById('intensityChart').getContext('2d');
  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: mOrders.map(m => `m = ${m}`),
      datasets: [{
        label: 'Relative Intensity',
        data: mOrders.map(_ => 0),
        backgroundColor: mOrders.map(m =>
          m === 0 ? '#2563eb' : m < 0 ? 'rgba(59,130,246,0.6)' : 'rgba(245,158,11,0.75)'
        ),
        borderRadius: 5,
        borderSkipped: false,
        barPercentage: 0.65,
        categoryPercentage: 0.75
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,   // fills container
      animation: { duration: 400, easing: 'easeOutCubic' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1e293b',
          titleFont: { family: 'JetBrains Mono', size: 12, weight: '600' },
          bodyFont:  { family: 'JetBrains Mono', size: 12 },
          padding: 10,
          cornerRadius: 6,
          displayColors: false,
          callbacks: {
            label: ctx => `Intensity: ${ctx.parsed.y.toFixed(4)}`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 1,
          title: {
            display: true,
            text: 'Relative Intensity  I / I₀',
            font: { family: 'Inter', size: 11, weight: '600' },
            color: '#64748b',
            padding: { bottom: 6 }
          },
          ticks: {
            color: '#94a3b8',
            font: { family: 'JetBrains Mono', size: 11, weight: '500' },
            padding: 8,
            stepSize: 0.2,
            callback: v => v.toFixed(1)
          },
          grid: { color: 'rgba(226,232,240,0.5)', drawBorder: false },
          border: { display: false }
        },
        x: {
          title: {
            display: true,
            text: 'Diffraction Order  m',
            font: { family: 'Inter', size: 11, weight: '600' },
            color: '#64748b',
            padding: { top: 6 }
          },
          ticks: {
            color: '#475569',
            font: { family: 'JetBrains Mono', size: 12, weight: '600' },
            padding: 6
          },
          grid: { display: false },
          border: { display: false }
        }
      }
    }
  });
}

function updateChart(intensities, regime) {
  if (!chart) return;
  let data = mOrders.map(m => intensities[m] || 0);

  if (regime === 'bragg') {
    chart.data.datasets[0].backgroundColor = mOrders.map(m =>
      (m === 0 || m === 1) ? '#2563eb' : 'rgba(203,213,225,0.3)'
    );
    data = mOrders.map(m => (m === 0 || m === 1) ? (intensities[m] || 0) : 0);
  } else {
    chart.data.datasets[0].backgroundColor = mOrders.map(m =>
      m === 0 ? '#2563eb' : m < 0 ? 'rgba(59,130,246,0.6)' : 'rgba(245,158,11,0.75)'
    );
  }

  chart.data.datasets[0].data = data;
  chart.update();
}
