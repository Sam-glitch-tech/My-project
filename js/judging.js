document.addEventListener('DOMContentLoaded', () => {
    const submissionsGrid = document.getElementById('submissions-grid');
    const leaderboardBody = document.getElementById('leaderboard-body');
    const noSubmissions = document.getElementById('no-submissions');
    const tabs = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // Tab Switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => {
                t.classList.remove('btn-primary', 'active');
                t.classList.add('btn-outline');
            });
            tab.classList.add('btn-primary', 'active');
            tab.classList.remove('btn-outline');

            tabContents.forEach(content => content.classList.add('hidden'));
            document.getElementById(`${tab.dataset.tab}-tab`).classList.remove('hidden');
            
            if (tab.dataset.tab === 'leaderboard') renderLeaderboard();
            else renderSubmissions();
        });
    });

    function renderSubmissions() {
        const submissions = Storage.getSubmissions();
        const teams = Storage.getTeams();
        const scores = Storage.getData().scores;

        if (submissions.length === 0) {
            noSubmissions.classList.remove('hidden');
            return;
        }

        noSubmissions.classList.add('hidden');
        submissionsGrid.innerHTML = submissions.map(sub => {
            const team = sub.teamId ? teams.find(t => t.id === sub.teamId) : null;
            const scoreData = scores[sub.id] || { innovation: 0, execution: 0, impact: 0 };
            const totalScore = scoreData.innovation + scoreData.execution + scoreData.impact;

            return `
                <div class="glass-card submission-card">
                    <div>
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                            <span style="font-size: 0.7rem; padding: 0.2rem 0.6rem; background: var(--primary); border-radius: 4px; text-transform: uppercase;">${sub.track}</span>
                            <span style="font-weight: 800; color: var(--secondary);">${totalScore > 0 ? totalScore + '/30' : 'UNRATED'}</span>
                        </div>
                        <h3 class="mb-1">${sub.projectName}</h3>
                        <p class="mb-2" style="font-size: 0.9rem;">${team ? 'Team: ' + team.name : 'Solo Project'}</p>
                        <p class="mb-4" style="font-size: 0.85rem; line-height: 1.4; color: var(--text-secondary); max-height: 60px; overflow: hidden; text-overflow: ellipsis;">${sub.description}</p>
                    </div>
                    
                    <div>
                        <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
                            <a href="${sub.githubLink}" target="_blank" class="btn btn-outline" style="padding: 0.5rem; flex: 1;"><i data-lucide="github" style="width: 16px;"></i></a>
                            <a href="${sub.videoLink}" target="_blank" class="btn btn-outline" style="padding: 0.5rem; flex: 1;"><i data-lucide="video" style="width: 16px;"></i></a>
                            <button onclick="openJudgeModal('${sub.id}', '${sub.projectName.replace(/'/g, "\\'")}')" class="btn btn-primary" style="padding: 0.5rem; flex: 2; font-size: 0.8rem;">Evaluate</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        lucide.createIcons();
    }

    function renderLeaderboard() {
        const submissions = Storage.getSubmissions();
        const scores = Storage.getData().scores;
        const teams = Storage.getTeams();

        const rankedData = submissions.map(sub => {
            const scoreData = scores[sub.id] || { innovation: 0, execution: 0, impact: 0 };
            return {
                ...sub,
                totalScore: scoreData.innovation + scoreData.execution + scoreData.impact
            };
        }).sort((a, b) => b.totalScore - a.totalScore);

        leaderboardBody.innerHTML = rankedData.map((sub, index) => {
            const team = sub.teamId ? teams.find(t => t.id === sub.teamId) : null;
            const rank = index + 1;
            const badgeClass = rank <= 3 ? `rank-${rank}` : '';

            return `
                <tr>
                    <td style="width: 80px;"><span class="rank-badge ${badgeClass}">${rank}</span></td>
                    <td>
                        <div style="font-weight: 700;">${sub.projectName}</div>
                        <div style="font-size: 0.8rem; color: var(--text-secondary);">${sub.track}</div>
                    </td>
                    <td>${team ? team.name : 'Solo'}</td>
                    <td style="font-weight: 800; color: var(--primary);">${sub.totalScore}</td>
                </tr>
            `;
        }).join('');
    }

    // Modal Operations
    window.openJudgeModal = (id, name) => {
        document.getElementById('judge-sub-id').value = id;
        document.getElementById('judge-project-name').innerText = name;
        
        const existingScores = Storage.getData().scores[id] || { innovation: '', execution: '', impact: '' };
        document.getElementById('innovation').value = existingScores.innovation;
        document.getElementById('execution').value = existingScores.execution;
        document.getElementById('impact').value = existingScores.impact;

        document.getElementById('judging-modal').classList.remove('hidden');
    };

    document.getElementById('close-modal').addEventListener('click', () => {
        document.getElementById('judging-modal').classList.add('hidden');
    });

    document.getElementById('judging-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('judge-sub-id').value;
        const scores = {
            innovation: parseInt(document.getElementById('innovation').value),
            execution: parseInt(document.getElementById('execution').value),
            impact: parseInt(document.getElementById('impact').value)
        };

        Storage.updateScores(id, scores);
        document.getElementById('judging-modal').classList.add('hidden');
        renderSubmissions();
        UI.toast('Scores updated successfully');
    });

    renderSubmissions();
});
