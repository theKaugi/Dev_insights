// Admin Dashboard JavaScript

// Admin authentication
const ADMIN_PASSWORD = 'ROCHE2025@ADMIN'; // Change this to a secure password

// Global state
let currentSubmissions = [];
let currentTeams = [];
let currentReviewSubmission = null;
let currentTab = 'review';

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Check if admin is already logged in
    const adminSession = localStorage.getItem('healthNexusAdminSession');
    
    if (adminSession) {
        const sessionData = JSON.parse(adminSession);
        const loginTime = new Date(sessionData.loginTime);
        const now = new Date();
        const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
        
        if (hoursDiff < 24) {
            // Session valid, show dashboard
            showAdminDashboard();
        } else {
            // Session expired
            localStorage.removeItem('healthNexusAdminSession');
        }
    }
});

// ========================================
// AUTHENTICATION
// ========================================

// Handle admin login
function handleAdminLogin(event) {
    event.preventDefault();
    
    const password = document.getElementById('adminPassword').value;
    const loginBtn = event.target.querySelector('button[type="submit"]');
    const loginText = document.getElementById('loginText');
    const loginLoader = document.getElementById('loginLoader');
    const loginError = document.getElementById('loginError');
    
    loginBtn.disabled = true;
    loginText.style.display = 'none';
    loginLoader.style.display = 'inline';
    loginError.style.display = 'none';
    
    // Simple password check (in production, use proper authentication)
    if (password === ADMIN_PASSWORD) {
        // Store admin session
        const sessionData = {
            isAdmin: true,
            loginTime: new Date().toISOString()
        };
        localStorage.setItem('healthNexusAdminSession', JSON.stringify(sessionData));
        
        // Show dashboard
        setTimeout(() => {
            showAdminDashboard();
        }, 500);
    } else {
        loginError.textContent = '❌ Incorrect password';
        loginError.className = 'form-message error';
        loginError.style.display = 'block';
        
        loginBtn.disabled = false;
        loginText.style.display = 'inline';
        loginLoader.style.display = 'none';
    }
}

// Show admin dashboard
function showAdminDashboard() {
    document.getElementById('adminLogin').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    
    // Initialize dashboard
    initializeAdmin();
}

// Handle admin logout
function handleAdminLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('healthNexusAdminSession');
        document.getElementById('adminLogin').style.display = 'flex';
        document.getElementById('adminDashboard').style.display = 'none';
        document.getElementById('adminPassword').value = '';
    }
}

// Initialize admin functions
async function initializeAdmin() {
    try {
        // Load initial data
        await loadGameStatus();
        await loadStatistics();
        await loadSubmissions();
        
        // Set up real-time listeners
        setupRealtimeListeners();
    } catch (error) {
        console.error('Error initializing admin:', error);
    }
}

// ========================================
// GAME CONTROL FUNCTIONS
// ========================================

// Load current game status
async function loadGameStatus() {
    try {
        const settingsRef = window.db.ref('gameSettings');
        const snapshot = await settingsRef.once('value');
        
        if (snapshot.exists()) {
            const settings = snapshot.val();
            updateGameStatusDisplay(settings);
        } else {
            // Initialize default settings
            await settingsRef.set({
                isPaused: false,
                pauseMessage: '',
                resumeTime: null,
                schedule: []
            });
            updateGameStatusDisplay({ isPaused: false });
        }
    } catch (error) {
        console.error('Error loading game status:', error);
    }
}

// Update game status display
function updateGameStatusDisplay(settings) {
    const indicator = document.getElementById('gameStatusIndicator');
    const statusDisplay = document.getElementById('currentGameStatus');
    const pauseBtn = document.getElementById('pauseBtn');
    const resumeBtn = document.getElementById('resumeBtn');
    
    if (settings.isPaused) {
        indicator.innerHTML = '<span class="status-dot paused"></span><span class="status-text">Paused</span>';
        statusDisplay.innerHTML = `
            <div class="status-icon">🛑</div>
            <div>
                <strong>Game Paused</strong>
                <p>${settings.pauseMessage || 'Submissions disabled'}</p>
                ${settings.resumeTime ? `<p style="color: var(--accent-green); font-size: 0.85rem;">Resumes at ${new Date(settings.resumeTime).toLocaleTimeString()}</p>` : ''}
            </div>
        `;
        pauseBtn.style.display = 'none';
        resumeBtn.style.display = 'block';
    } else {
        indicator.innerHTML = '<span class="status-dot active"></span><span class="status-text">Active</span>';
        statusDisplay.innerHTML = `
            <div class="status-icon">✅</div>
            <div>
                <strong>Game Active</strong>
                <p>Teams can submit answers</p>
            </div>
        `;
        pauseBtn.style.display = 'block';
        resumeBtn.style.display = 'none';
    }
}

// Pause game immediately
async function pauseGame() {
    const reason = prompt('Enter reason for pause (optional):', 'Game paused by admin');
    
    if (reason !== null) {
        try {
            await window.db.ref('gameSettings').update({
                isPaused: true,
                pauseMessage: reason || 'Game paused',
                pausedAt: new Date().toISOString(),
                pausedBy: 'admin'
            });
            
            alert('✅ Game paused successfully');
        } catch (error) {
            console.error('Error pausing game:', error);
            alert('Error pausing game: ' + error.message);
        }
    }
}

// Resume game immediately
async function resumeGame() {
    if (confirm('Resume the game? Teams will be able to submit answers again.')) {
        try {
            await window.db.ref('gameSettings').update({
                isPaused: false,
                pauseMessage: '',
                resumeTime: null,
                resumedAt: new Date().toISOString(),
                resumedBy: 'admin'
            });
            
            alert('✅ Game resumed successfully');
        } catch (error) {
            console.error('Error resuming game:', error);
            alert('Error resuming game: ' + error.message);
        }
    }
}

// Schedule a pause
async function schedulePause() {
    const message = document.getElementById('pauseMessage').value;
    const resumeTime = document.getElementById('resumeTime').value;
    
    if (!message || !resumeTime) {
        alert('Please fill in both message and resume time');
        return;
    }
    
    // Create full date-time for resume
    const today = new Date();
    const [hours, minutes] = resumeTime.split(':');
    const resumeDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes);
    
    try {
        await window.db.ref('gameSettings').update({
            isPaused: true,
            pauseMessage: message,
            resumeTime: resumeDate.toISOString(),
            pausedAt: new Date().toISOString(),
            pausedBy: 'admin'
        });
        
        // Set timeout to auto-resume
        const now = new Date();
        const msUntilResume = resumeDate - now;
        
        if (msUntilResume > 0) {
            setTimeout(async () => {
                await window.db.ref('gameSettings').update({
                    isPaused: false,
                    pauseMessage: '',
                    resumeTime: null
                });
            }, msUntilResume);
        }
        
        alert(`✅ Game scheduled to pause until ${resumeDate.toLocaleTimeString()}`);
        
        // Clear inputs
        document.getElementById('pauseMessage').value = '';
        document.getElementById('resumeTime').value = '';
        
    } catch (error) {
        console.error('Error scheduling pause:', error);
        alert('Error scheduling pause: ' + error.message);
    }
}

// Show schedule editor
function showScheduleEditor() {
    document.getElementById('scheduleModal').style.display = 'block';
    loadSchedule();
}

// Close schedule modal
function closeScheduleModal() {
    document.getElementById('scheduleModal').style.display = 'none';
}

// Load existing schedule
async function loadSchedule() {
    try {
        const snapshot = await window.db.ref('gameSettings/schedule').once('value');
        const schedule = snapshot.val() || [];
        
        const editor = document.getElementById('scheduleEditor');
        editor.innerHTML = '';
        
        if (schedule.length === 0) {
            editor.innerHTML = '<p style="color: var(--text-gray); padding: 20px; text-align: center;">No scheduled windows yet</p>';
        } else {
            schedule.forEach((entry, index) => {
                editor.innerHTML += createScheduleEntry(entry, index);
            });
        }
    } catch (error) {
        console.error('Error loading schedule:', error);
    }
}

// Create schedule entry HTML
function createScheduleEntry(entry, index) {
    return `
        <div class="schedule-entry" data-index="${index}">
            <input type="date" value="${entry.date || ''}" id="scheduleDate${index}">
            <input type="time" value="${entry.startTime || ''}" id="scheduleStart${index}">
            <span>to</span>
            <input type="time" value="${entry.endTime || ''}" id="scheduleEnd${index}">
            <input type="text" value="${entry.reason || ''}" placeholder="Reason" id="scheduleReason${index}">
            <button class="btn-danger" onclick="removeScheduleEntry(${index})">×</button>
        </div>
    `;
}

// Add new schedule entry
function addScheduleEntry() {
    const editor = document.getElementById('scheduleEditor');
    const currentCount = editor.querySelectorAll('.schedule-entry').length;
    editor.innerHTML += createScheduleEntry({}, currentCount);
}

// Remove schedule entry
function removeScheduleEntry(index) {
    const entry = document.querySelector(`[data-index="${index}"]`);
    if (entry) {
        entry.remove();
    }
}

// Save schedule
async function saveSchedule() {
    const entries = document.querySelectorAll('.schedule-entry');
    const schedule = [];
    
    entries.forEach(entry => {
        const index = entry.dataset.index;
        const date = document.getElementById(`scheduleDate${index}`).value;
        const startTime = document.getElementById(`scheduleStart${index}`).value;
        const endTime = document.getElementById(`scheduleEnd${index}`).value;
        const reason = document.getElementById(`scheduleReason${index}`).value;
        
        if (date && startTime && endTime) {
            schedule.push({ date, startTime, endTime, reason });
        }
    });
    
    try {
        await window.db.ref('gameSettings/schedule').set(schedule);
        alert('✅ Schedule saved successfully');
        closeScheduleModal();
    } catch (error) {
        console.error('Error saving schedule:', error);
        alert('Error saving schedule: ' + error.message);
    }
}

// ========================================
// STATISTICS
// ========================================

// Load statistics
async function loadStatistics() {
    try {
        // Total teams
        const teamsSnapshot = await window.db.ref('teams').once('value');
        const teamsData = teamsSnapshot.val() || {};
        const teams = Object.values(teamsData);
        
        document.getElementById('totalTeams').textContent = teams.length;
        
        // Pending reviews
        const submissionsSnapshot = await window.db.ref('submissions').once('value');
        const submissionsData = submissionsSnapshot.val() || {};
        const submissions = Object.values(submissionsData);
        const pending = submissions.filter(s => s.reviewStatus === 'pending' || s.reviewStatus === 'partial').length;
        
        document.getElementById('pendingReviews').textContent = pending;
        document.getElementById('reviewBadge').textContent = pending;
        
        // Completed modules
        const totalCompleted = teams.reduce((sum, team) => sum + (team.completedModules?.length || 0), 0);
        document.getElementById('completedModules').textContent = totalCompleted;
        
        // Average points
        const avgPoints = teams.length > 0 ? 
            Math.round(teams.reduce((sum, team) => sum + (team.totalPoints || 0), 0) / teams.length) : 0;
        document.getElementById('avgPoints').textContent = avgPoints;
        
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// ========================================
// REVIEW QUEUE
// ========================================

// Load submissions
async function loadSubmissions() {
    try {
        const submissionsRef = window.db.ref('submissions');
        const snapshot = await submissionsRef.once('value');
        
        if (!snapshot.exists()) {
            document.getElementById('reviewList').innerHTML = `
                <p style="text-align: center; color: var(--text-gray); padding: 40px;">
                    No submissions yet
                </p>
            `;
            return;
        }
        
        currentSubmissions = [];
        snapshot.forEach(child => {
            currentSubmissions.push({
                id: child.key,
                ...child.val()
            });
        });
        
        // Sort by submission time (newest first)
        currentSubmissions.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
        
        displaySubmissions();
        
    } catch (error) {
        console.error('Error loading submissions:', error);
        document.getElementById('reviewList').innerHTML = `
            <p style="text-align: center; color: var(--danger-red); padding: 40px;">
                Error loading submissions
            </p>
        `;
    }
}

// Display submissions
function displaySubmissions(filter = 'all') {
    const reviewList = document.getElementById('reviewList');
    
    let filtered = currentSubmissions;
    
    if (filter !== 'all') {
        filtered = currentSubmissions.filter(s => s.reviewStatus === filter);
    }
    
    if (filtered.length === 0) {
        reviewList.innerHTML = `
            <p style="text-align: center; color: var(--text-gray); padding: 40px;">
                No submissions to display
            </p>
        `;
        return;
    }
    
    reviewList.innerHTML = '';
    
    filtered.forEach(submission => {
        const card = createSubmissionCard(submission);
        reviewList.appendChild(card);
    });
}

// Create submission card
function createSubmissionCard(submission) {
    const card = document.createElement('div');
    card.className = 'submission-card';
    
    // Status badge
    let statusBadge = '';
    let statusClass = '';
    
    if (submission.reviewStatus === 'pending') {
        statusBadge = '⏳ Pending Review';
        statusClass = 'status-pending';
    } else if (submission.reviewStatus === 'partial') {
        statusBadge = '🔄 Partial Credit';
        statusClass = 'status-partial';
    } else if (submission.reviewStatus === 'approved') {
        statusBadge = '✅ Approved';
        statusClass = 'status-approved';
    } else if (submission.reviewStatus === 'rejected') {
        statusBadge = '❌ Rejected';
        statusClass = 'status-rejected';
    }
    
    // Tier badge
    const tierLabels = {
        1: 'Tier 1: Auto-Check',
        2: 'Tier 2: Partial Auto',
        3: 'Tier 3: Manual Review'
    };
    
    // Check if submission has a photo
    const hasPhoto = submission.answers && submission.answers.photo;
    
    card.innerHTML = `
        <div class="submission-header">
            <div>
                <h4>${submission.teamName}</h4>
                <p style="color: var(--text-gray); font-size: 0.85rem;">${submission.teamCode}</p>
            </div>
            <div style="text-align: right;">
                <span class="submission-badge ${statusClass}">${statusBadge}</span>
                <p style="color: var(--text-gray); font-size: 0.85rem; margin-top: 5px;">
                    ${tierLabels[submission.tier] || 'Tier ' + submission.tier}
                </p>
            </div>
        </div>
        
        ${hasPhoto ? `
            <div style="margin: 15px 0;">
                <div style="position: relative; border-radius: 8px; overflow: hidden; max-width: 200px; cursor: pointer;" onclick='viewPhotoLightbox("${submission.answers.photo}")'>
                    <img src="${submission.answers.photo}" 
                         style="width: 100%; height: auto; display: block; border: 2px solid var(--roche-blue);"
                         alt="Submission photo">
                    <div style="position: absolute; bottom: 5px; right: 5px; background: rgba(0,0,0,0.7); padding: 4px 8px; border-radius: 4px; font-size: 0.75rem;">
                        📸 Click to enlarge
                    </div>
                </div>
            </div>
        ` : ''}
        
        <div class="submission-details">
            <div><strong>Module:</strong> ${submission.moduleName}</div>
            <div><strong>Clue:</strong> ${submission.clueTitle}</div>
            <div><strong>Type:</strong> ${submission.clueType}</div>
            <div><strong>Max Points:</strong> ${submission.maxPoints}</div>
            <div><strong>Points Awarded:</strong> ${submission.pointsAwarded || 0} (${submission.completionPercentage || 0}%)</div>
            <div><strong>Submitted:</strong> ${new Date(submission.submittedAt).toLocaleString()}</div>
        </div>
        
        ${submission.adminFeedback ? `
            <div class="admin-feedback-display">
                <strong>Admin Feedback:</strong>
                <p>${submission.adminFeedback}</p>
            </div>
        ` : ''}
        
        <div class="submission-actions">
            <button class="btn-secondary" onclick='viewSubmission(${JSON.stringify(submission).replace(/'/g, "&#39;")})'>
                👁️ View Details
            </button>
            ${submission.reviewStatus === 'pending' || submission.reviewStatus === 'partial' ? `
                <button class="btn-primary" onclick='reviewSubmission(${JSON.stringify(submission).replace(/'/g, "&#39;")})'>
                    📝 Review Now
                </button>
            ` : ''}
        </div>
    `;
    
    return card;
}

// Filter reviews
function filterReviews() {
    const filter = document.getElementById('reviewFilter').value;
    displaySubmissions(filter);
}

// Refresh reviews
function refreshReviews() {
    loadSubmissions();
    loadStatistics();
}

// View submission details
function viewSubmission(submission) {
    openReviewModal(submission, true);
}

// Review submission
function reviewSubmission(submission) {
    openReviewModal(submission, false);
}

// Open review modal
function openReviewModal(submission, viewOnly = false) {
    currentReviewSubmission = submission;
    
    document.getElementById('reviewModalTitle').textContent = viewOnly ? 'View Submission' : 'Review Submission';
    document.getElementById('reviewTeamName').textContent = submission.teamName + ' (' + submission.teamCode + ')';
    document.getElementById('reviewModuleName').textContent = submission.moduleName;
    document.getElementById('reviewClueTitle').textContent = submission.clueTitle;
    document.getElementById('reviewClueType').textContent = submission.clueType;
    document.getElementById('reviewMaxPoints').textContent = submission.maxPoints + ' pts';
    document.getElementById('reviewSubmittedAt').textContent = new Date(submission.submittedAt).toLocaleString();
    
    // Tier badge
    const tierLabels = { 1: 'Tier 1', 2: 'Tier 2', 3: 'Tier 3' };
    document.getElementById('reviewTierBadge').textContent = tierLabels[submission.tier] || 'Tier ' + submission.tier;
    
    // Display answers
    const answersDisplay = document.getElementById('reviewAnswersDisplay');
    answersDisplay.innerHTML = '';
    
    if (submission.answers) {
        if (submission.answers.photo) {
            // Photo submission
            answersDisplay.innerHTML = `
                <div style="margin-bottom: 15px;">
                    <strong>Photo:</strong><br>
                    <img src="${submission.answers.photo}" style="max-width: 100%; border-radius: 8px; margin-top: 10px;">
                </div>
                ${submission.answers.notes ? `
                    <div>
                        <strong>Notes:</strong>
                        <p>${submission.answers.notes}</p>
                    </div>
                ` : ''}
            `;
        } else {
            // Text answers
            for (const [key, value] of Object.entries(submission.answers)) {
                answersDisplay.innerHTML += `
                    <div style="margin-bottom: 10px;">
                        <strong>${key.replace(/_/g, ' ').toUpperCase()}:</strong>
                        <p style="background: rgba(255,255,255,0.1); padding: 10px; border-radius: 5px; margin-top: 5px;">
                            ${value}
                        </p>
                    </div>
                `;
            }
        }
    }
    
    // Display correct answer reference (get from modules data)
    const correctAnswerDisplay = document.getElementById('reviewCorrectAnswerDisplay');
    const clue = findClueByIds(submission.moduleId, submission.clueId);
    
    if (clue && clue.correctAnswer) {
        correctAnswerDisplay.innerHTML = '';
        for (const [key, values] of Object.entries(clue.correctAnswer)) {
            correctAnswerDisplay.innerHTML += `
                <div style="margin-bottom: 10px;">
                    <strong>${key.replace(/_/g, ' ').toUpperCase()}:</strong>
                    <p style="background: rgba(0,217,163,0.1); padding: 10px; border-radius: 5px; margin-top: 5px;">
                        ${values.join(' OR ')}
                    </p>
                </div>
            `;
        }
    } else {
        correctAnswerDisplay.innerHTML = '<p style="color: var(--text-gray);">No reference answer available</p>';
    }
    
    // Set current points
    document.getElementById('customPoints').value = submission.pointsAwarded || 0;
    updatePointsPreview(submission.pointsAwarded || 0);
    
    // Set feedback
    document.getElementById('adminFeedback').value = submission.adminFeedback || '';
    
    // Hide action section if view only
    if (viewOnly) {
        document.querySelector('.review-actions-section').style.display = 'none';
    } else {
        document.querySelector('.review-actions-section').style.display = 'block';
    }
    
    document.getElementById('reviewModal').style.display = 'block';
}

// Close review modal
function closeReviewModal() {
    document.getElementById('reviewModal').style.display = 'none';
    currentReviewSubmission = null;
}

// Find clue by module and clue IDs
function findClueByIds(moduleId, clueId) {
    const module = window.MODULES_DATA[moduleId];
    if (!module) return null;
    
    return module.clues.find(c => c.id === clueId);
}

// Set review points (percentage)
function setReviewPoints(percentage) {
    if (!currentReviewSubmission) return;
    
    const points = Math.round(currentReviewSubmission.maxPoints * (percentage / 100));
    document.getElementById('customPoints').value = points;
    updatePointsPreview(points);
}

// Update points preview
function updatePointsPreview(points) {
    if (!currentReviewSubmission) return;
    
    const percentage = Math.round((points / currentReviewSubmission.maxPoints) * 100);
    document.getElementById('pointsPreview').textContent = 
        `Points to award: ${points} pts (${percentage}% of ${currentReviewSubmission.maxPoints})`;
}

// Listen to custom points input
document.addEventListener('DOMContentLoaded', function() {
    const customPointsInput = document.getElementById('customPoints');
    if (customPointsInput) {
        customPointsInput.addEventListener('input', function() {
            updatePointsPreview(parseInt(this.value) || 0);
        });
    }
});

// Submit review
async function submitReview() {
    if (!currentReviewSubmission) return;
    
    const pointsToAward = parseInt(document.getElementById('customPoints').value) || 0;
    const feedback = document.getElementById('adminFeedback').value.trim();
    const maxPoints = currentReviewSubmission.maxPoints;
    
    // Calculate additional points (what wasn't already awarded)
    const alreadyAwarded = currentReviewSubmission.pointsAwarded || 0;
    const additionalPoints = pointsToAward - alreadyAwarded;
    
    const completionPercentage = Math.round((pointsToAward / maxPoints) * 100);
    
    if (pointsToAward < 0 || pointsToAward > maxPoints) {
        alert(`Please enter points between 0 and ${maxPoints}`);
        return;
    }
    
    if (!confirm(`Award ${pointsToAward} points (${completionPercentage}%) to ${currentReviewSubmission.teamName}?`)) {
        return;
    }
    
    try {
        // Update submission
        await window.db.ref(`submissions/${currentReviewSubmission.id}`).update({
            reviewStatus: pointsToAward === maxPoints ? 'approved' : pointsToAward > 0 ? 'partial' : 'rejected',
            pointsAwarded: pointsToAward,
            completionPercentage: completionPercentage,
            adminFeedback: feedback,
            reviewedAt: new Date().toISOString(),
            reviewedBy: 'admin'
        });
        
        // Update team's clue data
        const teamClueRef = window.db.ref(
            `teams/${currentReviewSubmission.teamId}/moduleProgress/${currentReviewSubmission.moduleId}/clues/${currentReviewSubmission.clueId}`
        );
        
        await teamClueRef.update({
            completed: pointsToAward > 0,
            points: pointsToAward,
            reviewStatus: pointsToAward === maxPoints ? 'correct' : pointsToAward > 0 ? 'partial' : 'incorrect',
            completionPercentage: completionPercentage,
            adminFeedback: feedback,
            reviewedAt: new Date().toISOString()
        });
        
        // Update team's module points
        const teamModuleRef = window.db.ref(
            `teams/${currentReviewSubmission.teamId}/moduleProgress/${currentReviewSubmission.moduleId}`
        );
        const moduleSnapshot = await teamModuleRef.once('value');
        const moduleData = moduleSnapshot.val() || {};
        const currentModulePoints = moduleData.points || 0;
        
        await teamModuleRef.update({
            points: currentModulePoints + additionalPoints
        });
        
        // Update team's total points
        const teamRef = window.db.ref(`teams/${currentReviewSubmission.teamId}`);
        const teamSnapshot = await teamRef.once('value');
        const teamData = teamSnapshot.val() || {};
        const currentTotalPoints = teamData.totalPoints || 0;
        
        await teamRef.update({
            totalPoints: currentTotalPoints + additionalPoints
        });
        
        alert('✅ Review submitted successfully!');
        closeReviewModal();
        refreshReviews();
        
    } catch (error) {
        console.error('Error submitting review:', error);
        alert('Error submitting review: ' + error.message);
    }
}

// ========================================
// TEAMS MANAGEMENT
// ========================================

// Load teams
async function loadTeams() {
    try {
        const teamsRef = window.db.ref('teams');
        const snapshot = await teamsRef.once('value');
        
        if (!snapshot.exists()) {
            document.getElementById('teamsList').innerHTML = `
                <p style="text-align: center; color: var(--text-gray); padding: 40px;">
                    No teams registered yet
                </p>
            `;
            return;
        }
        
        currentTeams = [];
        snapshot.forEach(child => {
            currentTeams.push({
                id: child.key,
                ...child.val()
            });
        });
        
        // Sort by points (highest first)
        currentTeams.sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));
        
        displayTeams();
        
    } catch (error) {
        console.error('Error loading teams:', error);
    }
}

// Display teams
function displayTeams() {
    const teamsList = document.getElementById('teamsList');
    
    if (currentTeams.length === 0) {
        teamsList.innerHTML = `
            <p style="text-align: center; color: var(--text-gray); padding: 40px;">
                No teams to display
            </p>
        `;
        return;
    }
    
    teamsList.innerHTML = '';
    
    currentTeams.forEach((team, index) => {
        const card = createTeamCard(team, index + 1);
        teamsList.appendChild(card);
    });
}

// Create team card
function createTeamCard(team, rank) {
    const card = document.createElement('div');
    card.className = 'team-card';
    
    const completedModules = team.completedModules?.length || 0;
    const progress = Math.round((completedModules / 6) * 100);
    
    card.innerHTML = `
        <div class="team-card-header">
            <div class="team-rank">#{rank}</div>
            <div>
                <h4>${team.teamName}</h4>
                <p style="color: var(--text-gray); font-size: 0.85rem;">${team.teamCode}</p>
            </div>
            <div style="text-align: right;">
                <div class="team-points">${team.totalPoints || 0} pts</div>
            </div>
        </div>
        
        <div class="team-details">
            <div><strong>Team Leader:</strong> ${team.teamLeader?.name || 'N/A'}</div>
            <div><strong>Email:</strong> ${team.teamLeader?.email || 'N/A'}</div>
            <div><strong>Phone:</strong> ${team.teamLeader?.phone || 'N/A'}</div>
            <div><strong>Team Size:</strong> ${team.members?.length || 0} members</div>
            <div><strong>Registered:</strong> ${new Date(team.registrationDate).toLocaleDateString()}</div>
            <div><strong>Status:</strong> ${team.status || 'registered'}</div>
        </div>
        
        <div class="team-progress-section">
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span>Modules: ${completedModules}/6</span>
                <span>${progress}%</span>
            </div>
            <div class="progress-bar-container">
                <div class="progress-bar-fill" style="width: ${progress}%"></div>
            </div>
        </div>
        
        <div class="team-actions">
            <button class="btn-secondary" onclick='viewTeamDetails("${team.id}")'>
                👁️ View Full Details
            </button>
        </div>
    `;
    
    return card;
}

// Filter teams by search
function filterTeams() {
    const search = document.getElementById('teamSearch').value.toLowerCase();
    
    if (!search) {
        displayTeams();
        return;
    }
    
    const filtered = currentTeams.filter(team => 
        team.teamName.toLowerCase().includes(search) ||
        team.teamCode.toLowerCase().includes(search) ||
        team.teamLeader?.name?.toLowerCase().includes(search)
    );
    
    const teamsList = document.getElementById('teamsList');
    
    if (filtered.length === 0) {
        teamsList.innerHTML = `
            <p style="text-align: center; color: var(--text-gray); padding: 40px;">
                No teams match your search
            </p>
        `;
        return;
    }
    
    teamsList.innerHTML = '';
    filtered.forEach((team, index) => {
        const card = createTeamCard(team, index + 1);
        teamsList.appendChild(card);
    });
}

// Refresh teams
function refreshTeams() {
    loadTeams();
    loadStatistics();
}

// View team details (could expand this)
function viewTeamDetails(teamId) {
    alert('Team details view - Feature coming soon!\nTeam ID: ' + teamId);
}

// ========================================
// TAB SWITCHING
// ========================================

// Switch tabs
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName + 'Content').classList.add('active');
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    currentTab = tabName;
    
    // Load data for the tab
    if (tabName === 'review' && currentSubmissions.length === 0) {
        loadSubmissions();
    } else if (tabName === 'teams' && currentTeams.length === 0) {
        loadTeams();
    } else if (tabName === 'analytics') {
        loadAnalytics();
    }
}

// ========================================
// ANALYTICS
// ========================================

// Load analytics
async function loadAnalytics() {
    try {
        // Module completion rates
        const moduleCompletion = {};
        currentTeams.forEach(team => {
            (team.completedModules || []).forEach(moduleId => {
                moduleCompletion[moduleId] = (moduleCompletion[moduleId] || 0) + 1;
            });
        });
        
        const moduleChart = document.getElementById('moduleCompletionChart');
        moduleChart.innerHTML = '';
        
        for (let i = 1; i <= 6; i++) {
            const moduleId = `module${i}`;
            const count = moduleCompletion[moduleId] || 0;
            const percentage = currentTeams.length > 0 ? Math.round((count / currentTeams.length) * 100) : 0;
            
            moduleChart.innerHTML += `
                <div style="margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                        <span>Module ${i}</span>
                        <span>${count} teams (${percentage}%)</span>
                    </div>
                    <div class="progress-bar-container">
                        <div class="progress-bar-fill" style="width: ${percentage}%"></div>
                    </div>
                </div>
            `;
        }
        
        // Top teams leaderboard
        const leaderboard = document.getElementById('leaderboardChart');
        leaderboard.innerHTML = '';
        
        currentTeams.slice(0, 10).forEach((team, index) => {
            leaderboard.innerHTML += `
                <div style="display: flex; justify-content: space-between; padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.1);">
                    <span><strong>#${index + 1}</strong> ${team.teamName}</span>
                    <span style="color: var(--accent-green);">${team.totalPoints || 0} pts</span>
                </div>
            `;
        });
        
        // Difficulty analysis
        const difficultyChart = document.getElementById('difficultyChart');
        difficultyChart.innerHTML = `
            <p style="color: var(--text-gray); text-align: center; padding: 20px;">
                Analysis coming soon...
            </p>
        `;
        
        // Timeline
        const timelineChart = document.getElementById('timelineChart');
        timelineChart.innerHTML = `
            <p style="color: var(--text-gray); text-align: center; padding: 20px;">
                Timeline visualization coming soon...
            </p>
        `;
        
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

// ========================================
// REAL-TIME LISTENERS
// ========================================

// Set up real-time listeners
function setupRealtimeListeners() {
    // Game settings listener
    window.db.ref('gameSettings').on('value', (snapshot) => {
        if (snapshot.exists()) {
            updateGameStatusDisplay(snapshot.val());
        }
    });
    
    // Submissions listener
    window.db.ref('submissions').on('value', (snapshot) => {
        if (currentTab === 'review') {
            loadSubmissions();
        }
        loadStatistics();
    });
    
    // Teams listener
    window.db.ref('teams').on('value', (snapshot) => {
        if (currentTab === 'teams') {
            loadTeams();
        }
        loadStatistics();
    });
}

// ========================================
// PHOTO LIGHTBOX
// ========================================

// View photo in lightbox
function viewPhotoLightbox(photoUrl) {
    // Create lightbox overlay
    const lightbox = document.createElement('div');
    lightbox.id = 'photoLightbox';
    lightbox.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
    `;
    
    lightbox.innerHTML = `
        <div style="position: relative; max-width: 90%; max-height: 90vh;">
            <img src="${photoUrl}" style="max-width: 100%; max-height: 90vh; border-radius: 8px; box-shadow: 0 8px 30px rgba(0,0,0,0.5);">
            <button onclick="closeLightbox()" style="position: absolute; top: -40px; right: -40px; background: var(--roche-red); color: white; border: none; width: 40px; height: 40px; border-radius: 50%; font-size: 1.5rem; cursor: pointer; box-shadow: 0 4px 15px rgba(0,0,0,0.3);">
                ×
            </button>
            <p style="text-align: center; color: white; margin-top: 10px; font-size: 0.9rem;">Click anywhere to close</p>
        </div>
    `;
    
    // Close on click
    lightbox.addEventListener('click', closeLightbox);
    
    document.body.appendChild(lightbox);
}

// Close lightbox
function closeLightbox() {
    const lightbox = document.getElementById('photoLightbox');
    if (lightbox) {
        lightbox.remove();
    }
}

// Close lightbox on ESC key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeLightbox();
    }
});

// ========================================
// EXPORT REPORTS
// ========================================

// Export teams report as CSV
function exportTeamsReport() {
    if (currentTeams.length === 0) {
        alert('No teams data to export');
        return;
    }
    
    // CSV headers
    let csv = 'Team Name,Team Code,Team Leader,Email,Phone,Team Size,Organization,Points,Modules Completed,Status,Registration Date\n';
    
    // Add team data
    currentTeams.forEach(team => {
        const modulesCompleted = team.completedModules ? team.completedModules.length : 0;
        const registrationDate = team.registrationDate ? new Date(team.registrationDate).toLocaleString() : 'N/A';
        
        csv += `"${team.teamName}",`;
        csv += `"${team.teamCode}",`;
        csv += `"${team.teamLeader?.name || 'N/A'}",`;
        csv += `"${team.teamLeader?.email || 'N/A'}",`;
        csv += `"${team.teamLeader?.phone || 'N/A'}",`;
        csv += `${team.teamSize || 0},`;
        csv += `"${team.organization || 'N/A'}",`;
        csv += `${team.totalPoints || 0},`;
        csv += `${modulesCompleted},`;
        csv += `"${team.status || 'registered'}",`;
        csv += `"${registrationDate}"\n`;
    });
    
    // Download CSV
    downloadFile(csv, 'teams_report_' + getTimestamp() + '.csv', 'text/csv');
    
    showNotification('Teams report exported successfully!', 'success');
}

// Export submissions report as CSV
function exportSubmissionsReport() {
    if (currentSubmissions.length === 0) {
        alert('No submissions data to export');
        return;
    }
    
    // CSV headers
    let csv = 'Team Name,Team Code,Module,Clue Title,Clue Type,Difficulty,Max Points,Points Awarded,Completion %,Status,Tier,Submitted At,Reviewed At,Admin Feedback\n';
    
    // Add submission data
    currentSubmissions.forEach(sub => {
        const submittedAt = sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : 'N/A';
        const reviewedAt = sub.reviewedAt ? new Date(sub.reviewedAt).toLocaleString() : 'N/A';
        const feedback = sub.adminFeedback ? sub.adminFeedback.replace(/"/g, '""') : 'N/A';
        
        csv += `"${sub.teamName}",`;
        csv += `"${sub.teamCode}",`;
        csv += `"${sub.moduleName}",`;
        csv += `"${sub.clueTitle}",`;
        csv += `"${sub.clueType}",`;
        csv += `"${sub.difficulty || 'N/A'}",`;
        csv += `${sub.maxPoints || 0},`;
        csv += `${sub.pointsAwarded || 0},`;
        csv += `${sub.completionPercentage || 0},`;
        csv += `"${sub.reviewStatus || 'pending'}",`;
        csv += `${sub.tier || 1},`;
        csv += `"${submittedAt}",`;
        csv += `"${reviewedAt}",`;
        csv += `"${feedback}"\n`;
    });
    
    // Download CSV
    downloadFile(csv, 'submissions_report_' + getTimestamp() + '.csv', 'text/csv');
    
    showNotification('Submissions report exported successfully!', 'success');
}

// Export full report as JSON
async function exportFullReport() {
    try {
        // Gather all data
        const fullReport = {
            exportedAt: new Date().toISOString(),
            conference: 'Operation Health Nexus - UHC Conference 2025',
            sponsor: 'ROCHE Kenya Limited',
            summary: {
                totalTeams: currentTeams.length,
                activeTeams: currentTeams.filter(t => t.status === 'active').length,
                completedTeams: currentTeams.filter(t => t.status === 'completed').length,
                totalSubmissions: currentSubmissions.length,
                approvedSubmissions: currentSubmissions.filter(s => s.reviewStatus === 'approved').length,
                pendingSubmissions: currentSubmissions.filter(s => s.reviewStatus === 'pending').length,
                totalPointsAwarded: currentSubmissions.reduce((sum, s) => sum + (s.pointsAwarded || 0), 0)
            },
            teams: currentTeams.map(team => ({
                teamId: team.id,
                teamName: team.teamName,
                teamCode: team.teamCode,
                teamLeader: team.teamLeader,
                teamSize: team.teamSize,
                organization: team.organization,
                totalPoints: team.totalPoints || 0,
                completedModules: team.completedModules || [],
                status: team.status,
                registrationDate: team.registrationDate,
                members: team.members
            })),
            submissions: currentSubmissions.map(sub => ({
                teamName: sub.teamName,
                teamCode: sub.teamCode,
                moduleName: sub.moduleName,
                clueTitle: sub.clueTitle,
                clueType: sub.clueType,
                difficulty: sub.difficulty,
                maxPoints: sub.maxPoints,
                pointsAwarded: sub.pointsAwarded,
                completionPercentage: sub.completionPercentage,
                reviewStatus: sub.reviewStatus,
                tier: sub.tier,
                submittedAt: sub.submittedAt,
                reviewedAt: sub.reviewedAt,
                adminFeedback: sub.adminFeedback
            })),
            moduleStats: calculateModuleStats(),
            leaderboard: currentTeams
                .sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0))
                .slice(0, 10)
                .map((team, index) => ({
                    rank: index + 1,
                    teamName: team.teamName,
                    teamCode: team.teamCode,
                    points: team.totalPoints || 0,
                    modulesCompleted: team.completedModules ? team.completedModules.length : 0
                }))
        };
        
        // Convert to JSON string
        const json = JSON.stringify(fullReport, null, 2);
        
        // Download JSON
        downloadFile(json, 'full_report_' + getTimestamp() + '.json', 'application/json');
        
        showNotification('Full report exported successfully!', 'success');
        
    } catch (error) {
        console.error('Export error:', error);
        alert('Error exporting full report: ' + error.message);
    }
}

// Calculate module statistics
function calculateModuleStats() {
    const modules = ['Module 1', 'Module 2', 'Module 3', 'Module 4', 'Module 5', 'Module 6'];
    const stats = {};
    
    modules.forEach((moduleName, index) => {
        const moduleNum = index + 1;
        const completedCount = currentTeams.filter(t => 
            t.completedModules && t.completedModules.includes(moduleNum)
        ).length;
        
        stats[moduleName] = {
            completedBy: completedCount,
            completionRate: currentTeams.length > 0 
                ? ((completedCount / currentTeams.length) * 100).toFixed(1) + '%'
                : '0%'
        };
    });
    
    return stats;
}

// Helper function to download file
function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Helper function to get timestamp for filenames
function getTimestamp() {
    const now = new Date();
    return now.toISOString().replace(/[:.]/g, '-').slice(0, -5);
}

// Show notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? 'var(--success-green)' : 'var(--danger-red)'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.3);
        z-index: 10001;
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ========================================
// ADVANCED ANALYTICS
// ========================================

// Load and display analytics
function loadAnalytics() {
    renderModuleCompletionChart();
    renderLeaderboardChart();
    renderDifficultyChart();
    renderTimelineChart();
}

// Render Module Completion Chart
function renderModuleCompletionChart() {
    const container = document.getElementById('moduleCompletionChart');
    
    const modules = ['Module 1', 'Module 2', 'Module 3', 'Module 4', 'Module 5', 'Module 6'];
    const completionData = modules.map((_, index) => {
        const moduleNum = index + 1;
        return currentTeams.filter(t => 
            t.completedModules && t.completedModules.includes(moduleNum)
        ).length;
    });
    
    const totalTeams = currentTeams.length || 1;
    const percentages = completionData.map(count => ((count / totalTeams) * 100).toFixed(1));
    
    let html = '<div style="padding: 20px;">';
    
    modules.forEach((moduleName, index) => {
        const percentage = percentages[index];
        const count = completionData[index];
        
        html += `
            <div style="margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span style="font-weight: 600; color: var(--text-light);">${moduleName}</span>
                    <span style="color: var(--accent-green); font-weight: 600;">${count} teams (${percentage}%)</span>
                </div>
                <div style="width: 100%; height: 20px; background: rgba(255,255,255,0.1); border-radius: 10px; overflow: hidden;">
                    <div style="width: ${percentage}%; height: 100%; background: linear-gradient(90deg, var(--roche-blue), var(--accent-green)); transition: width 0.5s ease;"></div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// Render Leaderboard Chart
function renderLeaderboardChart() {
    const container = document.getElementById('leaderboardChart');
    
    // Get top 10 teams
    const topTeams = currentTeams
        .sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0))
        .slice(0, 10);
    
    if (topTeams.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-gray); padding: 40px;">No teams data yet</p>';
        return;
    }
    
    let html = '<div style="padding: 20px;">';
    
    topTeams.forEach((team, index) => {
        const rank = index + 1;
        const points = team.totalPoints || 0;
        const maxPoints = topTeams[0].totalPoints || 1;
        const barWidth = (points / maxPoints) * 100;
        
        let medal = '';
        if (rank === 1) medal = '🥇';
        else if (rank === 2) medal = '🥈';
        else if (rank === 3) medal = '🥉';
        
        html += `
            <div style="margin-bottom: 15px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                    <div>
                        <span style="font-size: 1.2rem; margin-right: 8px;">${medal || rank}</span>
                        <span style="font-weight: 600; color: var(--text-light);">${team.teamName}</span>
                    </div>
                    <span style="color: var(--accent-green); font-weight: 700; font-size: 1.1rem;">${points} pts</span>
                </div>
                <div style="width: 100%; height: 12px; background: rgba(255,255,255,0.1); border-radius: 10px; overflow: hidden;">
                    <div style="width: ${barWidth}%; height: 100%; background: ${rank <= 3 ? 'linear-gradient(90deg, gold, orange)' : 'linear-gradient(90deg, var(--roche-blue), var(--accent-green))'}; transition: width 0.5s ease;"></div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// Render Difficulty Chart
function renderDifficultyChart() {
    const container = document.getElementById('difficultyChart');
    
    // Count submissions by difficulty
    const difficultyCounts = {
        easy: 0,
        medium: 0,
        hard: 0
    };
    
    const difficultyCorrect = {
        easy: 0,
        medium: 0,
        hard: 0
    };
    
    currentSubmissions.forEach(sub => {
        const diff = (sub.difficulty || 'medium').toLowerCase();
        if (difficultyCounts.hasOwnProperty(diff)) {
            difficultyCounts[diff]++;
            if (sub.reviewStatus === 'approved' || sub.completionPercentage >= 75) {
                difficultyCorrect[diff]++;
            }
        }
    });
    
    let html = '<div style="padding: 20px;">';
    
    const difficulties = [
        { name: 'Easy', key: 'easy', color: 'var(--success-green)' },
        { name: 'Medium', key: 'medium', color: 'var(--warning-yellow)' },
        { name: 'Hard', key: 'hard', color: 'var(--danger-red)' }
    ];
    
    difficulties.forEach(diff => {
        const total = difficultyCounts[diff.key];
        const correct = difficultyCorrect[diff.key];
        const successRate = total > 0 ? ((correct / total) * 100).toFixed(1) : 0;
        
        html += `
            <div style="margin-bottom: 25px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="font-weight: 600; color: var(--text-light);">${diff.name} Clues</span>
                    <span style="color: ${diff.color}; font-weight: 600;">${correct}/${total} correct (${successRate}%)</span>
                </div>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <div style="flex: 1; height: 16px; background: rgba(255,255,255,0.1); border-radius: 10px; overflow: hidden;">
                        <div style="width: ${successRate}%; height: 100%; background: ${diff.color}; transition: width 0.5s ease;"></div>
                    </div>
                    <span style="color: var(--text-gray); font-size: 0.85rem; min-width: 80px;">${total} attempts</span>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// Render Timeline Chart
function renderTimelineChart() {
    const container = document.getElementById('timelineChart');
    
    if (currentSubmissions.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-gray); padding: 40px;">No submissions yet</p>';
        return;
    }
    
    // Group submissions by hour
    const submissionsByHour = {};
    
    currentSubmissions.forEach(sub => {
        if (sub.submittedAt) {
            const date = new Date(sub.submittedAt);
            const hour = date.getHours();
            const hourLabel = `${hour.toString().padStart(2, '0')}:00`;
            
            if (!submissionsByHour[hourLabel]) {
                submissionsByHour[hourLabel] = 0;
            }
            submissionsByHour[hourLabel]++;
        }
    });
    
    // Sort by hour
    const sortedHours = Object.keys(submissionsByHour).sort();
    
    // Find max for scaling
    const maxSubmissions = Math.max(...Object.values(submissionsByHour));
    
    let html = '<div style="padding: 20px;">';
    html += '<div style="margin-bottom: 15px; color: var(--text-gray); font-size: 0.9rem;">Submission activity by hour</div>';
    
    sortedHours.forEach(hour => {
        const count = submissionsByHour[hour];
        const barHeight = (count / maxSubmissions) * 100;
        
        html += `
            <div style="margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                    <span style="font-weight: 600; color: var(--text-light); min-width: 60px;">${hour}</span>
                    <div style="flex: 1; margin: 0 15px; height: 10px; background: rgba(255,255,255,0.1); border-radius: 10px; overflow: hidden;">
                        <div style="width: ${barHeight}%; height: 100%; background: linear-gradient(90deg, var(--accent-green), var(--roche-blue)); transition: width 0.5s ease;"></div>
                    </div>
                    <span style="color: var(--accent-green); font-weight: 600; min-width: 80px; text-align: right;">${count} submissions</span>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// Call loadAnalytics when analytics tab is opened
const originalSwitchTab = switchTab;
switchTab = function(tabName) {
    originalSwitchTab(tabName);
    if (tabName === 'analytics') {
        loadAnalytics();
    }
};
