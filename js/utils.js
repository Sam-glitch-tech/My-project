const APP_STORAGE_KEY = 'nexus_hack_data';

const DefaultState = {
    participants: [],
    teams: [],
    submissions: [],
    scores: {},
    settings: {
        winnersAnnounced: false,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        adminPassword: 'admin123'
    }
};

class Storage {
    static init() {
        if (!localStorage.getItem(APP_STORAGE_KEY)) {
            localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(DefaultState));
        }
    }

    static getData() {
        return JSON.parse(localStorage.getItem(APP_STORAGE_KEY));
    }

    static saveData(data) {
        localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(data));
    }

    static getParticipants() {
        return this.getData().participants;
    }

    static getTeams() {
        return this.getData().teams;
    }

    static getSubmissions() {
        return this.getData().submissions;
    }

    static addParticipant(participant) {
        const data = this.getData();
        data.participants.push(participant);
        this.saveData(data);
    }

    static addTeam(team) {
        const data = this.getData();
        data.teams.push(team);
        this.saveData(data);
    }

    static addSubmission(submission) {
        const data = this.getData();
        data.submissions.push(submission);
        this.saveData(data);
    }

    static updateScores(submissionId, scoreData) {
        const data = this.getData();
        data.scores[submissionId] = scoreData;
        this.saveData(data);
    }

    static getSettings() {
        return this.getData().settings;
    }

    static updateSettings(newSettings) {
        const data = this.getData();
        data.settings = { ...data.settings, ...newSettings };
        this.saveData(data);
    }
}

class Auth {
    static getCurrentUser() {
        const userId = localStorage.getItem('nexus_current_user_id');
        if (!userId) return null;
        return Storage.getParticipants().find(p => p.id === userId);
    }

    static login(userId) {
        localStorage.setItem('nexus_current_user_id', userId);
    }

    static logout() {
        localStorage.removeItem('nexus_current_user_id');
    }

    static isAdmin() {
        return sessionStorage.getItem('nexus_admin_logged_in') === 'true';
    }

    static adminLogin(password) {
        if (password === Storage.getSettings().adminPassword) {
            sessionStorage.setItem('nexus_admin_logged_in', 'true');
            return true;
        }
        return false;
    }
}

// Global UI Utilities
const UI = {
    toast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    }
};

// Initialize storage on load
Storage.init();
