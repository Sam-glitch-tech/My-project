document.addEventListener('DOMContentLoaded', () => {
    const loginScreen = document.getElementById('admin-login-screen');
    const dashboard = document.getElementById('admin-dashboard');
    const loginForm = document.getElementById('admin-login-form');
    const logoutBtn = document.getElementById('logout-btn');
    
    // Check if already logged in
    if (Auth.isAdmin()) {
        showDashboard();
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pass = document.getElementById('admin-pass').value;
        if (Auth.adminLogin(pass)) {
            showDashboard();
            UI.toast('Access Granted');
        } else {
            alert('Invalid Password');
        }
    });

    logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('nexus_admin_logged_in');
        location.reload();
    });

    function showDashboard() {
        loginScreen.classList.add('hidden');
        dashboard.classList.remove('hidden');
        renderStats();
        renderCharts();
        renderParticipants();
        renderSubmissions();
        updateWinnerButtonState();
    }

    function renderStats() {
        const participants = Storage.getParticipants();
        const teams = Storage.getTeams();
        const subs = Storage.getSubmissions();
        const scores = Storage.getData().scores;

        document.getElementById('stat-participants').innerText = participants.length;
        document.getElementById('stat-teams').innerText = teams.length;
        document.getElementById('stat-submissions').innerText = subs.length;

        const totalPoints = Object.values(scores).reduce((acc, s) => acc + (s.innovation + s.execution + s.impact), 0);
        const avg = subs.length > 0 ? (totalPoints / subs.length).toFixed(1) : 0;
        document.getElementById('stat-avg-score').innerText = avg;
    }

    function renderCharts() {
        const subs = Storage.getSubmissions();
        const tracks = ['AI/ML', 'DeFi', 'Climate', 'Universal'];
        const chartContainer = document.getElementById('track-chart');
        
        const counts = tracks.reduce((acc, t) => {
            acc[t] = subs.filter(s => s.track === t).length;
            return acc;
        }, {});

        const max = Math.max(...Object.values(counts), 1);

        chartContainer.innerHTML = tracks.map(t => `
            <div class="bar-row">
                <div class="bar-label">${t}</div>
                <div class="bar-track">
                    <div class="bar-fill" style="width: ${(counts[t] / max) * 100}%"></div>
                </div>
                <div style="font-size: 0.8rem; min-width: 30px;">${counts[t]}</div>
            </div>
        `).join('');
    }

    function renderParticipants() {
        const participants = Storage.getParticipants();
        const teams = Storage.getTeams();
        const tbody = document.getElementById('participants-table-body');

        tbody.innerHTML = participants.map(p => {
            const team = teams.find(t => t.id === p.teamId);
            return `
                <tr>
                    <td>${p.id}</td>
                    <td>${p.name}</td>
                    <td>${p.email}</td>
                    <td>${p.college}</td>
                    <td>${team ? team.name : 'Solo'}</td>
                    <td>${p.isTeamLead ? '<span style="color: var(--primary);">Lead</span>' : 'Member'}</td>
                </tr>
            `;
        }).join('');
    }

    function renderSubmissions() {
        const subs = Storage.getSubmissions();
        const scores = Storage.getData().scores;
        const tbody = document.getElementById('submissions-table-body');

        tbody.innerHTML = subs.map(s => {
            const scoreData = scores[s.id] || { innovation: 0, execution: 0, impact: 0 };
            const total = scoreData.innovation + scoreData.execution + scoreData.impact;
            return `
                <tr>
                    <td>${s.id}</td>
                    <td>${s.projectName}</td>
                    <td>${s.track}</td>
                    <td><a href="${s.githubLink}" target="_blank" style="color: var(--primary);"><i data-lucide="github" style="width: 14px;"></i></a></td>
                    <td onclick="inlineEditScore('${s.id}')" style="cursor: pointer; color: var(--secondary); font-weight: 700;">
                        ${total}/30 <i data-lucide="edit-3" style="width: 12px; opacity: 0.5;"></i>
                    </td>
                    <td>
                        <button onclick="deleteSubmission('${s.id}')" class="btn btn-outline" style="padding: 0.2rem 0.5rem; border-color: var(--accent); color: var(--accent);">
                            <i data-lucide="trash-2" style="width: 14px;"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
        lucide.createIcons();
    }

    window.inlineEditScore = (id) => {
        const scores = Storage.getData().scores[id] || { innovation: 0, execution: 0, impact: 0 };
        const val = prompt(`Edit Score for ${id} (Format: Innovation,Execution,Impact)`, `${scores.innovation},${scores.execution},${scores.impact}`);
        
        if (val) {
            const parts = val.split(',').map(n => parseInt(n.trim()));
            if (parts.length === 3 && parts.every(n => !isNaN(n) && n >= 0 && n <= 10)) {
                Storage.updateScores(id, {
                    innovation: parts[0],
                    execution: parts[1],
                    impact: parts[2]
                });
                renderStats();
                renderSubmissions();
                UI.toast('Score Updated');
            } else {
                alert('Invalid format. Use: 10,10,10');
            }
        }
    };

    window.deleteSubmission = (id) => {
        if (confirm(`Are you sure you want to delete submission ${id}?`)) {
            const data = Storage.getData();
            data.submissions = data.submissions.filter(s => s.id !== id);
            delete data.scores[id];
            Storage.saveData(data);
            renderStats();
            renderCharts();
            renderSubmissions();
            UI.toast('Submission Deleted', 'error');
        }
    };

    document.getElementById('factory-reset-btn').addEventListener('click', () => {
        if (confirm('CRITICAL: This will delete ALL users, teams, and submissions. Proceed?')) {
            if (confirm('Are you REALLY sure? This cannot be undone.')) {
                localStorage.clear();
                Storage.init();
                location.reload();
            }
        }
    });

    // Tab Switching
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.add('hidden'));
            btn.classList.add('active');
            document.getElementById(`${btn.dataset.tab}-tab`).classList.remove('hidden');
        });
    });

    // CSV Export
    document.getElementById('export-csv-btn').addEventListener('click', () => {
        const participants = Storage.getParticipants();
        if (participants.length === 0) return alert('No data to export');

        const headers = ['ID', 'Name', 'Email', 'Phone', 'College', 'Skills', 'Team ID'];
        const rows = participants.map(p => [
            p.id, p.name, p.email, p.phone, p.college, p.skills.join('|'), p.teamId || 'N/A'
        ]);

        let csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "nexushack_participants.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // Announce Winners
    const announceBtn = document.getElementById('announce-winners-btn');
    announceBtn.addEventListener('click', () => {
        const settings = Storage.getSettings();
        const newState = !settings.winnersAnnounced;
        Storage.updateSettings({ winnersAnnounced: newState });
        updateWinnerButtonState();
        UI.toast(newState ? 'Winners Announced!' : 'Announcement hidden');
    });

    function updateWinnerButtonState() {
        const settings = Storage.getSettings();
        if (settings.winnersAnnounced) {
            announceBtn.innerText = 'Hide Winners';
            announceBtn.classList.add('btn-primary');
            announceBtn.classList.remove('btn-outline');
        } else {
            announceBtn.innerText = 'Announce Winners';
            announceBtn.classList.remove('btn-primary');
            announceBtn.classList.add('btn-outline');
        }
    }
});
