const API_BASE = 'http://127.0.0.1:5000/api';

// UI Elements
const totalChecksEl = document.getElementById('total-checks');
const fakeChecksEl = document.getElementById('fake-checks');
const realChecksEl = document.getElementById('real-checks');
const reportsTbody = document.getElementById('reports-tbody');

Chart.defaults.color = '#9ca3af';
Chart.defaults.font.family = 'Inter';

async function fetchStats() {
    try {
        const res = await fetch(`${API_BASE}/admin/stats`);
        const data = await res.json();

        // Update Stats Cards
        totalChecksEl.textContent = data.total_checks;
        fakeChecksEl.textContent = data.distribution.fake;
        realChecksEl.textContent = data.distribution.real;

        // Render Pie Chart
        const pieCtx = document.getElementById('pieChart').getContext('2d');
        new Chart(pieCtx, {
            type: 'doughnut',
            data: {
                labels: ['Fake News', 'Verified Real', 'Uncertain'],
                datasets: [{
                    data: [data.distribution.fake, data.distribution.real, data.distribution.uncertain],
                    backgroundColor: ['#ef4444', '#10b981', '#f59e0b'],
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });

        // Render Bar Chart
        const barCtx = document.getElementById('barChart').getContext('2d');
        const labels = data.daily_traffic.map(t => t.date);
        const counts = data.daily_traffic.map(t => t.count);

        new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Queries Checked',
                    data: counts,
                    backgroundColor: 'rgba(59, 130, 246, 0.5)',
                    borderColor: '#3b82f6',
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } },
                    x: { grid: { display: false } }
                }
            }
        });

        // Render Reports Table
        if (data.recent_reports && data.recent_reports.length > 0) {
            reportsTbody.innerHTML = data.recent_reports.map(r => {
                let color = r.ai_prediction === 'Likely Fake' ? 'var(--fake-color)' : 
                       (r.ai_prediction === 'Likely Real' ? 'var(--real-color)' : 'var(--uncertain-color)');
                return `
                <tr>
                    <td>#${r.id}</td>
                    <td>${new Date(r.time).toLocaleString()}</td>
                    <td style="max-width:300px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">"${r.input}"</td>
                    <td><span style="color: ${color}; font-weight:600;">${r.ai_prediction}</span></td>
                    <td><div style="background:rgba(255,255,255,0.05); padding: 0.3rem 0.6rem; border-radius:4px; font-size:0.85rem;">${r.feedback}</div></td>
                </tr>
            `}).join('');
        } else {
            reportsTbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted)">No reports found.</td></tr>';
        }

    } catch (error) {
        console.error('Failed to fetch admin stats:', error);
        reportsTbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--fake-color)">Failed to load data. Ensure backend is running.</td></tr>';
    }
}

document.addEventListener('DOMContentLoaded', fetchStats);
