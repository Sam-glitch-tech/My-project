document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registration-form');
    const teamToggles = document.querySelectorAll('.team-toggle');
    const teamActions = document.querySelectorAll('.team-action');
    const teamOptions = document.getElementById('team-options');
    const createTeamInput = document.getElementById('create-team-input');
    const joinTeamInput = document.getElementById('join-team-input');
    
    let currentType = 'solo';
    let currentAction = 'create';

    // Handle Solo/Team toggle
    teamToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            teamToggles.forEach(t => t.classList.remove('active'));
            toggle.classList.add('active');
            currentType = toggle.dataset.type;
            
            if (currentType === 'team') {
                teamOptions.classList.remove('hidden');
            } else {
                teamOptions.classList.add('hidden');
            }
        });
    });

    // Handle Create/Join toggle
    teamActions.forEach(action => {
        action.addEventListener('click', () => {
            teamActions.forEach(a => a.classList.remove('active'));
            action.classList.add('active');
            currentAction = action.dataset.action;
            
            if (currentAction === 'create') {
                createTeamInput.classList.remove('hidden');
                joinTeamInput.classList.add('hidden');
            } else {
                createTeamInput.classList.add('hidden');
                joinTeamInput.classList.remove('hidden');
            }
        });
    });

    // Form Submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const participantId = 'NEX-' + Math.floor(10000 + Math.random() * 90000);
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const college = document.getElementById('college').value;
        const year = document.getElementById('year').value;
        
        const skills = Array.from(document.querySelectorAll('.skill-chip input:checked'))
                            .map(input => input.value);

        let teamId = null;
        let isTeamLead = false;
        let teamCode = null;

        if (currentType === 'team') {
            if (currentAction === 'create') {
                const teamName = document.getElementById('team-name').value;
                if (!teamName) {
                    alert('Please enter a team name');
                    return;
                }
                teamId = 'TEAM-' + Math.floor(1000 + Math.random() * 9000);
                teamCode = 'NEXUS-' + Math.random().toString(36).substring(2, 6).toUpperCase();
                isTeamLead = true;
                
                Storage.addTeam({
                    id: teamId,
                    name: teamName,
                    code: teamCode,
                    leadId: participantId,
                    members: [participantId]
                });
            } else {
                const inputCode = document.getElementById('team-code').value.toUpperCase();
                const team = Storage.getTeams().find(t => t.code === inputCode);
                
                if (!team) {
                    alert('Invalid team code');
                    return;
                }
                
                if (team.members.length >= 4) {
                    alert('This team is already full (max 4 members)');
                    return;
                }
                
                teamId = team.id;
                teamCode = team.code;
                team.members.push(participantId);
                
                // Update team in storage
                const data = Storage.getData();
                const teamIdx = data.teams.findIndex(t => t.id === teamId);
                data.teams[teamIdx] = team;
                Storage.saveData(data);
            }
        }

        const participant = {
            id: participantId,
            name,
            email,
            phone,
            college,
            year,
            skills,
            teamId,
            isTeamLead
        };

        Storage.addParticipant(participant);
        Auth.login(participantId);

        // Show Confirmation
        document.getElementById('registration-form-container').classList.add('hidden');
        const confirmationView = document.getElementById('confirmation-view');
        confirmationView.classList.remove('hidden');
        document.getElementById('display-id').innerText = `ID: ${participantId}`;
        
        if (teamCode) {
            document.getElementById('display-team-code-container').classList.remove('hidden');
            document.getElementById('display-team-code').innerText = `CODE: ${teamCode}`;
        }

        lucide.createIcons();
    });
});
