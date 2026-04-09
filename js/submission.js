document.addEventListener('DOMContentLoaded', () => {
    const user = Auth.getCurrentUser();
    const authFailed = document.getElementById('auth-check-failed');
    const submissionContainer = document.getElementById('submission-container');
    const form = document.getElementById('submission-form');
    const successView = document.getElementById('success-view');

    // 1. Check Auth
    if (!user) {
        authFailed.classList.remove('hidden');
        submissionContainer.classList.add('hidden');
        return;
    }

    // 2. Load Team Data
    const team = user.teamId ? Storage.getTeams().find(t => t.id === user.teamId) : null;
    const participants = Storage.getParticipants();
    
    if (team) {
        document.getElementById('display-team-name').innerText = `Team: ${team.name}`;
        const memberNames = team.members.map(mid => {
            const p = participants.find(part => part.id === mid);
            return p ? p.name : 'Unknown';
        }).join(', ');
        document.getElementById('display-team-members').innerText = `Members: ${memberNames}`;
    } else {
        document.getElementById('display-team-name').innerText = 'Team: Solo Performance';
        document.getElementById('display-team-members').innerText = `Member: ${user.name}`;
    }

    // 3. Deadline Timer
    function updateDeadline() {
        // For demonstration, let's say the deadline is 2 hours from now if not already set
        // But the requirements said hardcode 30 days from now for the hackathon start.
        // Let's assume submission deadline is hackathon start date + 2 days.
        const settings = Storage.getSettings();
        const baseDate = new Date(settings.deadline);
        const deadline = new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000).getTime();
        const now = new Date().getTime();
        const t = deadline - now;

        if (t >= 0) {
            const hours = Math.floor(t / (1000 * 60 * 60));
            const minutes = Math.floor((t % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((t % (1000 * 60)) / 1000);
            document.getElementById('deadline-timer').innerText = 
                `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }
    setInterval(updateDeadline, 1000);
    updateDeadline();

    // 4. Form Submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const submissionId = 'SUB-' + Math.floor(10000 + Math.random() * 90000);
        const submission = {
            id: submissionId,
            userId: user.id,
            teamId: user.teamId,
            projectName: document.getElementById('project-name').value,
            track: document.getElementById('track').value,
            description: document.getElementById('description').value,
            techStack: document.getElementById('tech-stack').value,
            githubLink: document.getElementById('github').value,
            videoLink: document.getElementById('demo').value,
            submittedAt: new Date().toISOString()
        };

        Storage.addSubmission(submission);

        // Show Success
        submissionContainer.classList.add('hidden');
        successView.classList.remove('hidden');
        document.getElementById('receipt-project-name').innerText = submission.projectName;
        document.getElementById('receipt-id').innerText = `Submission ID: ${submissionId}`;
        document.getElementById('receipt-time').innerText = `Submitted on: ${UI.formatDate(submission.submittedAt)}`;

        lucide.createIcons();
    });
});
