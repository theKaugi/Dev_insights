// Leaderboard JavaScript
// Real-time leaderboard updates from Firebase

let teamsData = [];
let refreshInterval;

// Initialize leaderboard
document.addEventListener('DOMContentLoaded', function() {
    console.log('Leaderboard page loaded');
    
    if (!window.db) {
        showError('Database connection not available. Please refresh the page.');
        return;
    }
    
    // Load leaderboard data
    loadLeaderboard();
    
    // Set up auto-refresh every 30 seconds
    refreshInterval = setInterval(() => {
        loadLeaderboard();
    }, 30000);
});

// Load leaderboard data from Firebase
async function loadLeaderboard() {
    try {
        const teamsRef = window.db.ref('teams');
        const snapshot = await teamsRef.once('value');
        
        if (!snapshot.exists()) {
            showEmptyState();
            return;
        }
        
        // Convert to array and sort by points
        teamsData = [];
        snapshot.forEach((childSnapshot) => {
            const team = childSnapshot.val();
            team.id = childSnapshot.key;
            teamsData.push(team);
        });
        
        // Sort by total points (descending)
        teamsData.sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));
        
        // Update stats
        updateStats();
        
        // Render leaderboard
        renderLeaderboard();
        
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        showError('Failed to load leaderboard data. Please refresh the page.');
    }
}

// Update statistics bar
function updateStats() {
    const totalTeams = teamsData.length;
    const activeTeams = teamsData.filter(t => t.status === 'active').length;
    const avgPoints = totalTeams > 0 
        ? Math.round(teamsData.reduce((sum, t) => sum + (t.totalPoints || 0), 0) / totalTeams)
        : 0;
    const topScore = teamsData.length > 0 ? (teamsData[0].totalPoints || 0) : 0;
    
    document.getElementById('totalTeams').textContent = totalTeams;
    document.getElementById('activeTeams').textContent = activeTeams;
    document.getElementById('avgPoints').textContent = avgPoints;
    document.getElementById('topScore').textContent = topScore;
}

// Render leaderboard table
function renderLeaderboard() {
    const leaderboardBody = document.getElementById('leaderboardBody');
    
    if (teamsData.length === 0) {
        showEmptyState();
        return;
    }
    
    let html = '';
    
    teamsData.forEach((team, index) => {
        const rank = index + 1;
        const points = team.totalPoints || 0;
        const completedModules = team.completedModules ? team.completedModules.length : 0;
        const totalModules = 6;
        const progress = (completedModules / totalModules) * 100;
        const status = team.status || 'registered';
        
        // Determine rank class and medal
        let rankClass = '';
        let rankDisplay = rank;
        
        if (rank === 1) {
            rankClass = 'top-1';
            rankDisplay = '<span class="rank-medal">🥇</span>';
        } else if (rank === 2) {
            rankClass = 'top-2';
            rankDisplay = '<span class="rank-medal">🥈</span>';
        } else if (rank === 3) {
            rankClass = 'top-3';
            rankDisplay = '<span class="rank-medal">🥉</span>';
        }
        
        html += `
            <div class="table-row ${rankClass}">
                <div class="rank-cell ${rank <= 3 ? ['gold', 'silver', 'bronze'][rank-1] : ''}">
                    ${rankDisplay}
                </div>
                <div class="team-cell">
                    <span class="team-name">${escapeHtml(team.teamName)}</span>
                    <span class="team-code">${team.teamCode}</span>
                </div>
                <div class="points-cell">
                    ${points}
                </div>
                <div class="modules-cell">
                    <div class="module-progress">${completedModules}/${totalModules}</div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                </div>
                <div class="status-cell">
                    <span class="status-badge ${status}">
                        ${status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                </div>
            </div>
        `;
    });
    
    leaderboardBody.innerHTML = html;
    
    // Update refresh text
    const now = new Date().toLocaleTimeString();
    document.getElementById('refreshText').innerHTML = `
        <span class="live-indicator"></span>
        Last updated: ${now} • Auto-refresh in 30s
    `;
}

// Show empty state
function showEmptyState() {
    const leaderboardBody = document.getElementById('leaderboardBody');
    leaderboardBody.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">🎯</div>
            <h3>No Teams Yet</h3>
            <p>Teams will appear here once they register for Operation Health Nexus</p>
        </div>
    `;
}

// Show error message
function showError(message) {
    const leaderboardBody = document.getElementById('leaderboardBody');
    leaderboardBody.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">⚠️</div>
            <h3>Error Loading Data</h3>
            <p>${message}</p>
        </div>
    `;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Clean up on page unload
window.addEventListener('beforeunload', function() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
});
