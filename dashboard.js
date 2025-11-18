// OPERATION URBAN NEXUS - DASHBOARD JAVASCRIPT
// Updated for auto-validation, hybrid unlocking, and 2/3 completion system

// Global state
let currentTeam = null;
let currentTeamId = null;
let currentModule = null;
let currentQuestion = null;
let gameStatus = { active: true, message: '' };

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const session = localStorage.getItem('healthNexusSession');
    
    if (!session) {
        window.location.href = 'login.html';
        return;
    }
    
    try {
        const sessionData = JSON.parse(session);
        currentTeamId = sessionData.teamId;
        
        // Load team data
        loadTeamData();
        
        // Check game status
        checkGameStatus();
        
        // Set up game status listener
        setupGameStatusListener();
        
    } catch (error) {
        console.error('Session error:', error);
        localStorage.removeItem('healthNexusSession');
        window.location.href = 'login.html';
    }
});

// ========================================
// GAME TIMING CONTROL SYSTEM
// ========================================

async function checkGameStatus() {
    try {
        const settingsRef = window.db.ref('gameSettings');
        const snapshot = await settingsRef.once('value');
        
        if (snapshot.exists()) {
            const settings = snapshot.val();
            updateGameStatusUI(settings);
        }
    } catch (error) {
        console.error('Error checking game status:', error);
    }
}

function setupGameStatusListener() {
    const settingsRef = window.db.ref('gameSettings');
    settingsRef.on('value', (snapshot) => {
        if (snapshot.exists()) {
            const settings = snapshot.val();
            updateGameStatusUI(settings);
        }
    });
}

function updateGameStatusUI(settings) {
    const alertArea = document.getElementById('alertArea');
    
    if (settings.isPaused) {
        gameStatus.active = false;
        gameStatus.message = settings.pauseMessage || 'Game is paused';
        
        const existingBanner = document.getElementById('gamePauseBanner');
        if (existingBanner) {
            existingBanner.remove();
        }
        
        const pauseBanner = document.createElement('div');
        pauseBanner.id = 'gamePauseBanner';
        pauseBanner.className = 'alert-message warning';
        pauseBanner.style.marginBottom = '20px';
        
        pauseBanner.innerHTML = `
            <div style="font-size: 2rem;">🛑</div>
            <div>
                <strong>${settings.pauseMessage || 'Game Paused'}</strong>
                <p style="margin: 5px 0;">Submissions are temporarily disabled.</p>
            </div>
        `;
        
        if (alertArea.firstChild) {
            alertArea.insertBefore(pauseBanner, alertArea.firstChild);
        } else {
            alertArea.appendChild(pauseBanner);
        }
        alertArea.style.display = 'block';
        
        const submitBtn = document.getElementById('submitAnswerBtn');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = '🛑 Submissions Paused';
        }
        
    } else {
        gameStatus.active = true;
        gameStatus.message = '';
        
        const existingBanner = document.getElementById('gamePauseBanner');
        if (existingBanner) {
            existingBanner.remove();
        }
        
        const submitBtn = document.getElementById('submitAnswerBtn');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Answer';
        }
    }
}

// ========================================
// TEAM DATA & UI UPDATES
// ========================================

async function loadTeamData() {
    try {
        if (!window.db) {
            throw new Error('Database not connected');
        }
        
        const teamRef = window.db.ref(`teams/${currentTeamId}`);
        const snapshot = await teamRef.once('value');
        
        if (!snapshot.exists()) {
            throw new Error('Team not found');
        }
        
        currentTeam = snapshot.val();
        
        // Initialize progress structure if missing
        if (!currentTeam.progress) {
            await initializeTeamProgress();
            const updatedSnapshot = await teamRef.once('value');
            currentTeam = updatedSnapshot.val();
        }
        
        // Update UI
        updateDashboardUI();
        loadModules();
        
        // Set up real-time updates
        teamRef.on('value', (snapshot) => {
            currentTeam = snapshot.val();
            updateDashboardUI();
            updateModulesDisplay();
        });
        
    } catch (error) {
        console.error('Error loading team data:', error);
        showAlert('Error loading your team data. Please try refreshing the page.', 'error');
    }
}

async function initializeTeamProgress() {
    const progress = {};
    
    // Initialize all 6 modules with 3 questions each
    for (let i = 1; i <= 6; i++) {
        const moduleId = `module${i}`;
        progress[moduleId] = {
            unlocked: i === 1, // Only module 1 unlocked initially
            completed: false,
            questionsCorrect: 0,
            q1: { answered: false, correct: false, points: 0, attempts: 0, lastAttempt: null },
            q2: { answered: false, correct: false, points: 0, attempts: 0, lastAttempt: null },
            q3: { answered: false, correct: false, points: 0, attempts: 0, lastAttempt: null }
        };
    }
    
    await window.db.ref(`teams/${currentTeamId}/progress`).set(progress);
}

function updateDashboardUI() {
    document.getElementById('teamName').textContent = currentTeam.teamName;
    document.getElementById('teamCode').textContent = currentTeam.teamCode;
    
    document.getElementById('totalPoints').textContent = currentTeam.totalPoints || 0;
    
    // Count completed modules (2/3 questions correct)
    const completedCount = countCompletedModules();
    document.getElementById('completedCount').textContent = `${completedCount}/6`;
    
    document.getElementById('teamStatus').textContent = 
        currentTeam.status === 'active' ? 'Active' : 'Registered';
    
    updateTeamRank();
    updateCheckpointReminder();
    checkAlerts();
}

function countCompletedModules() {
    if (!currentTeam.progress) return 0;
    
    let count = 0;
    Object.keys(currentTeam.progress).forEach(moduleId => {
        const moduleProgress = currentTeam.progress[moduleId];
        if (moduleProgress.completed || moduleProgress.questionsCorrect >= 2) {
            count++;
        }
    });
    
    return count;
}

// ========================================
// MODULE LOADING & DISPLAY
// ========================================

function loadModules() {
    const modulesGrid = document.getElementById('modulesGrid');
    modulesGrid.innerHTML = '';
    
    Object.values(window.MODULES_DATA).forEach(module => {
        const moduleCard = createModuleCard(module);
        modulesGrid.appendChild(moduleCard);
    });
}

function createModuleCard(module) {
    const card = document.createElement('div');
    card.className = 'module-dashboard-card';
    
    const progress = currentTeam.progress?.[module.id] || {};
    const isUnlocked = progress.unlocked || false;
    const isCompleted = progress.completed || (progress.questionsCorrect >= 2);
    
    // Count correct answers
    const correctCount = (progress.q1?.correct ? 1 : 0) + 
                        (progress.q2?.correct ? 1 : 0) + 
                        (progress.q3?.correct ? 1 : 0);
    
    const progressPercent = (correctCount / 3) * 100;
    
    if (!isUnlocked) {
        card.classList.add('locked');
    }
    if (isCompleted) {
        card.classList.add('completed');
    }
    
    // Calculate points earned in this module
    const pointsEarned = (progress.q1?.points || 0) + 
                        (progress.q2?.points || 0) + 
                        (progress.q3?.points || 0);
    
    card.innerHTML = `
        <div class="module-card-header">
            <div class="module-number-badge">${module.number}</div>
            <div class="module-status-badge ${isUnlocked ? (isCompleted ? 'completed' : 'active') : 'locked'}">
                ${isUnlocked ? (isCompleted ? '✓ Complete' : 'Active') : '🔒 Locked'}
            </div>
        </div>
        <h3 class="module-card-title">${module.name}</h3>
        <p class="module-card-description">${module.description}</p>
        <div class="module-card-progress">
            <span class="progress-text">${correctCount}/3 correct</span>
            <div class="progress-bar-container">
                <div class="progress-bar-fill" style="width: ${progressPercent}%"></div>
            </div>
            <span class="module-points-earned">${pointsEarned} pts</span>
        </div>
    `;
    
    if (isUnlocked) {
        card.style.cursor = 'pointer';
        card.onclick = () => openModuleModal(module);
    }
    
    return card;
}

function updateModulesDisplay() {
    loadModules();
}

// ========================================
// MODULE MODAL
// ========================================

function openModuleModal(module) {
    currentModule = module;
    
    document.getElementById('modalModuleName').textContent = module.name;
    document.getElementById('modalModuleDescription').textContent = module.description;
    
    const progress = currentTeam.progress?.[module.id] || {};
    const correctCount = (progress.q1?.correct ? 1 : 0) + 
                        (progress.q2?.correct ? 1 : 0) + 
                        (progress.q3?.correct ? 1 : 0);
    
    document.getElementById('modalModuleProgress').textContent = `${correctCount}/3`;
    
    const pointsEarned = (progress.q1?.points || 0) + 
                        (progress.q2?.points || 0) + 
                        (progress.q3?.points || 0);
    document.getElementById('modalModulePoints').textContent = pointsEarned;
    
    // Load questions
    loadQuestions(module);
    
    document.getElementById('moduleModal').style.display = 'block';
}

function closeModuleModal() {
    document.getElementById('moduleModal').style.display = 'none';
    currentModule = null;
}

function loadQuestions(module) {
    const container = document.getElementById('cluesContainer');
    container.innerHTML = '';
    
    module.questions.forEach((question, index) => {
        const questionCard = createQuestionCard(question, index);
        container.appendChild(questionCard);
    });
}

function createQuestionCard(question, index) {
    const card = document.createElement('div');
    card.className = 'clue-card';
    
    const progress = currentTeam.progress?.[currentModule.id] || {};
    const questionKey = `q${index + 1}`;
    const questionProgress = progress[questionKey] || {};
    
    const isAnswered = questionProgress.answered || false;
    const isCorrect = questionProgress.correct || false;
    const attemptsUsed = questionProgress.attempts || 0;
    
    if (isCorrect) {
        card.classList.add('completed');
    }
    
    // Check cooldown
    const isOnCooldown = checkCooldown(questionProgress.lastAttempt);
    const cooldownRemaining = getCooldownRemaining(questionProgress.lastAttempt);
    
    card.innerHTML = `
        <div class="clue-card-header">
            <div class="clue-card-title">${question.title}</div>
            <div class="clue-card-meta">
                <span class="clue-difficulty-badge ${question.difficulty}">${question.difficulty}</span>
                <span class="clue-points-badge">${question.points} pts</span>
            </div>
        </div>
        <p class="clue-card-description">
            ${question.type === 'dual-key' ? '🔑 Visit 2 booths' : 
              question.type === 'poster' ? '📊 Analyze poster' : 
              '🔍 Hybrid challenge'}
        </p>
        <div class="clue-card-status ${isCorrect ? 'completed' : ''}">
            ${isCorrect ? `✅ Completed (+${questionProgress.points} pts)` : 
              isAnswered ? `Attempts: ${attemptsUsed}/3${isOnCooldown ? ` | Cooldown: ${cooldownRemaining}` : ''}` :
              'Not attempted yet'}
        </div>
    `;
    
    if (!isCorrect) {
        card.style.cursor = 'pointer';
        card.onclick = () => openQuestionModal(question, index);
    }
    
    return card;
}

// ========================================
// QUESTION MODAL
// ========================================

function openQuestionModal(question, index) {
    currentQuestion = { ...question, index };
    
    document.getElementById('clueTitle').textContent = question.title;
    document.getElementById('clueDifficulty').textContent = question.difficulty.toUpperCase();
    document.getElementById('clueDifficulty').className = `clue-difficulty ${question.difficulty}`;
    document.getElementById('cluePoints').textContent = `${question.points} pts`;
    document.getElementById('clueType').textContent = question.type.toUpperCase();
    
    document.getElementById('clueText').textContent = question.clue;
    
    // Show/hide hint section
    const hintSection = document.getElementById('clueHintSection');
    if (question.hint) {
        hintSection.style.display = 'block';
        document.getElementById('hintText').style.display = 'none';
    } else {
        hintSection.style.display = 'none';
    }
    
    // Generate answer form based on question type
    generateAnswerForm(question);
    
    // Clear previous status
    document.getElementById('clueStatus').style.display = 'none';
    
    document.getElementById('clueModal').style.display = 'block';
}

function closeClueModal() {
    document.getElementById('clueModal').style.display = 'none';
    currentQuestion = null;
}

function generateAnswerForm(question) {
    const container = document.getElementById('answerFormContainer');
    container.innerHTML = '';
    
    const questionKey = `q${currentQuestion.index + 1}`;
    const progress = currentTeam.progress?.[currentModule.id]?.[questionKey] || {};
    
    // Check attempts and cooldown
    const attemptsRemaining = 3 - (progress.attempts || 0);
    const isOnCooldown = checkCooldown(progress.lastAttempt);
    const cooldownRemaining = getCooldownRemaining(progress.lastAttempt);
    
    if (question.type === 'dual-key') {
        container.innerHTML = `
            <div class="answer-input-group">
                <label for="codeWord1">Code Word 1 (from ${question.booth1}) *</label>
                <input type="text" id="codeWord1" placeholder="Enter code word from first booth" required>
            </div>
            <div class="answer-input-group">
                <label for="codeWord2">Code Word 2 (from ${question.booth2}) *</label>
                <input type="text" id="codeWord2" placeholder="Enter code word from second booth" required>
            </div>
            <div class="answer-input-group">
                <label for="finalAnswer">Answer *</label>
                <input type="text" id="finalAnswer" placeholder="Enter your answer" required>
            </div>
            <div style="margin-top: 10px; color: var(--text-gray); font-size: 0.85rem;">
                Attempts remaining: ${attemptsRemaining}/3
                ${isOnCooldown ? `<br><span style="color: var(--warning-yellow);">⏱️ Cooldown: ${cooldownRemaining}</span>` : ''}
            </div>
        `;
    } else if (question.type === 'poster') {
        container.innerHTML = `
            <div class="answer-input-group">
                <label for="posterReference">Poster Reference</label>
                <input type="text" id="posterReference" value="${question.posterReference}" readonly>
                <small>Find this poster in the conference</small>
            </div>
            <div class="answer-input-group">
                <label for="finalAnswer">Answer *</label>
                <input type="text" id="finalAnswer" placeholder="Enter your answer from the poster" required>
            </div>
            <div style="margin-top: 10px; color: var(--text-gray); font-size: 0.85rem;">
                Attempts remaining: ${attemptsRemaining}/3
                ${isOnCooldown ? `<br><span style="color: var(--warning-yellow);">⏱️ Cooldown: ${cooldownRemaining}</span>` : ''}
            </div>
        `;
    } else if (question.type === 'hybrid') {
        container.innerHTML = `
            <div class="answer-input-group">
                <label for="codeWord1">Code Word (from ${question.booth1}) *</label>
                <input type="text" id="codeWord1" placeholder="Enter code word from booth" required>
            </div>
            <div class="answer-input-group">
                <label for="posterReference">Poster Reference</label>
                <input type="text" id="posterReference" value="${question.posterReference}" readonly>
                <small>Find this poster for the answer</small>
            </div>
            <div class="answer-input-group">
                <label for="finalAnswer">Answer *</label>
                <input type="text" id="finalAnswer" placeholder="Enter your answer" required>
            </div>
            <div style="margin-top: 10px; color: var(--text-gray); font-size: 0.85rem;">
                Attempts remaining: ${attemptsRemaining}/3
                ${isOnCooldown ? `<br><span style="color: var(--warning-yellow);">⏱️ Cooldown: ${cooldownRemaining}</span>` : ''}
            </div>
        `;
    }
}

// ========================================
// ANSWER VALIDATION & SUBMISSION
// ========================================

async function submitAnswer() {
    if (!gameStatus.active) {
        showClueStatus('⏸️ Game is paused. Submissions are disabled.', 'error');
        return;
    }
    
    const questionKey = `q${currentQuestion.index + 1}`;
    const progress = currentTeam.progress?.[currentModule.id]?.[questionKey] || {};
    
    // Check if already correct
    if (progress.correct) {
        showClueStatus('✅ You have already answered this question correctly!', 'success');
        return;
    }
    
    // Check attempts
    if ((progress.attempts || 0) >= 3) {
        showClueStatus('❌ No attempts remaining for this question.', 'error');
        return;
    }
    
    // Check cooldown
    if (checkCooldown(progress.lastAttempt)) {
        const remaining = getCooldownRemaining(progress.lastAttempt);
        showClueStatus(`⏱️ Please wait ${remaining} before attempting again.`, 'error');
        return;
    }
    
    // Disable submit button
    const submitBtn = document.getElementById('submitAnswerBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Checking...';
    
    try {
        // Get user inputs
        const codeWord1 = document.getElementById('codeWord1')?.value.trim() || '';
        const codeWord2 = document.getElementById('codeWord2')?.value.trim() || '';
        const finalAnswer = document.getElementById('finalAnswer')?.value.trim() || '';
        
        if (!finalAnswer) {
            throw new Error('Please provide an answer');
        }
        
        // Validate based on question type
        let isCorrect = false;
        let validationDetails = '';
        
        if (currentQuestion.type === 'dual-key') {
            if (!codeWord1 || !codeWord2) {
                throw new Error('Please enter both code words');
            }
            
            const code1Match = codeWord1.toLowerCase() === currentQuestion.codeWord1.toLowerCase();
            const code2Match = codeWord2.toLowerCase() === currentQuestion.codeWord2.toLowerCase();
            const answerMatch = checkAnswerMatch(finalAnswer, currentQuestion.correctAnswer, currentQuestion.alternateAnswers);
            
            isCorrect = code1Match && code2Match && answerMatch;
            
            if (!isCorrect) {
                if (!code1Match) validationDetails = 'Code Word 1 is incorrect.';
                else if (!code2Match) validationDetails = 'Code Word 2 is incorrect.';
                else validationDetails = 'Final answer is incorrect.';
            }
            
        } else if (currentQuestion.type === 'poster') {
            isCorrect = checkAnswerMatch(finalAnswer, currentQuestion.correctAnswer, currentQuestion.alternateAnswers);
            if (!isCorrect) validationDetails = 'Answer is incorrect.';
            
        } else if (currentQuestion.type === 'hybrid') {
            if (!codeWord1) {
                throw new Error('Please enter the code word');
            }
            
            const code1Match = codeWord1.toLowerCase() === currentQuestion.codeWord1.toLowerCase();
            const answerMatch = checkAnswerMatch(finalAnswer, currentQuestion.correctAnswer, currentQuestion.alternateAnswers);
            
            isCorrect = code1Match && answerMatch;
            
            if (!isCorrect) {
                if (!code1Match) validationDetails = 'Code word is incorrect.';
                else validationDetails = 'Final answer is incorrect.';
            }
        }
        
        // Update progress in Firebase
        const newAttempts = (progress.attempts || 0) + 1;
        const pointsAwarded = isCorrect ? currentQuestion.points : 0;
        
        const updates = {};
        const modulePath = `teams/${currentTeamId}/progress/${currentModule.id}`;
        
        updates[`${modulePath}/${questionKey}/answered`] = true;
        updates[`${modulePath}/${questionKey}/correct`] = isCorrect;
        updates[`${modulePath}/${questionKey}/points`] = pointsAwarded;
        updates[`${modulePath}/${questionKey}/attempts`] = newAttempts;
        updates[`${modulePath}/${questionKey}/lastAttempt`] = new Date().toISOString();
        
        if (isCorrect) {
            // Increment questions correct count
            const currentCorrect = currentTeam.progress[currentModule.id].questionsCorrect || 0;
            updates[`${modulePath}/questionsCorrect`] = currentCorrect + 1;
            
            // Update total points
            const newTotalPoints = (currentTeam.totalPoints || 0) + pointsAwarded;
            updates[`teams/${currentTeamId}/totalPoints`] = newTotalPoints;
            
            // Check if module is now completed (2/3 correct)
            if (currentCorrect + 1 >= 2 && !currentTeam.progress[currentModule.id].completed) {
                updates[`${modulePath}/completed`] = true;
                updates[`${modulePath}/completedAt`] = new Date().toISOString();
                
                // Add completion bonus
                updates[`teams/${currentTeamId}/totalPoints`] = newTotalPoints + currentModule.completionBonus;
                
                // Unlock next module
                const nextModuleNum = currentModule.number + 1;
                if (nextModuleNum <= 6) {
                    updates[`teams/${currentTeamId}/progress/module${nextModuleNum}/unlocked`] = true;
                }
            }
        }
        
        await window.db.ref().update(updates);
        
        // Show result
        if (isCorrect) {
            showClueStatus(`✅ Correct! You earned ${pointsAwarded} points!`, 'success');
            
            // Check if module just completed
            const currentCorrect = currentTeam.progress[currentModule.id].questionsCorrect || 0;
            if (currentCorrect + 1 >= 2) {
                setTimeout(() => {
                    alert(`🎉 Module Completed! You earned a ${currentModule.completionBonus} point bonus!\n\nNext module unlocked!`);
                    closeClueModal();
                    closeModuleModal();
                }, 1500);
            } else {
                setTimeout(() => {
                    closeClueModal();
                }, 2000);
            }
        } else {
            showClueStatus(`❌ Incorrect. ${validationDetails} Attempts remaining: ${3 - newAttempts}/3`, 'error');
        }
        
    } catch (error) {
        console.error('Submission error:', error);
        showClueStatus(`Error: ${error.message}`, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Answer';
    }
}

function checkAnswerMatch(userAnswer, correctAnswer, alternateAnswers = []) {
    const normalizedUser = userAnswer.toLowerCase().trim().replace(/[^\w\s]/g, '');
    const normalizedCorrect = correctAnswer.toLowerCase().trim().replace(/[^\w\s]/g, '');
    
    // Check exact match
    if (normalizedUser === normalizedCorrect) return true;
    
    // Check alternate answers
    if (alternateAnswers && alternateAnswers.length > 0) {
        for (const alt of alternateAnswers) {
            const normalizedAlt = alt.toLowerCase().trim().replace(/[^\w\s]/g, '');
            if (normalizedUser === normalizedAlt) return true;
        }
    }
    
    // Fuzzy match for numbers (handle "4" vs "4%" vs "four percent")
    if (!isNaN(normalizedUser) && !isNaN(normalizedCorrect)) {
        return parseFloat(normalizedUser) === parseFloat(normalizedCorrect);
    }
    
    return false;
}

function checkCooldown(lastAttempt) {
    if (!lastAttempt) return false;
    
    const cooldownMs = 2 * 60 * 1000; // 2 minutes
    const lastTime = new Date(lastAttempt).getTime();
    const now = new Date().getTime();
    
    return (now - lastTime) < cooldownMs;
}

function getCooldownRemaining(lastAttempt) {
    if (!lastAttempt) return '';
    
    const cooldownMs = 2 * 60 * 1000;
    const lastTime = new Date(lastAttempt).getTime();
    const now = new Date().getTime();
    const remaining = cooldownMs - (now - lastTime);
    
    if (remaining <= 0) return '';
    
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function showClueStatus(message, type) {
    const statusDiv = document.getElementById('clueStatus');
    statusDiv.textContent = message;
    statusDiv.className = `clue-status ${type}`;
    statusDiv.style.display = 'block';
}

// ========================================
// HINT SYSTEM
// ========================================

function requestHint() {
    if (!currentQuestion.hint) return;
    
    if (confirm(`Request hint for ${currentQuestion.hintPenalty} points penalty?`)) {
        document.getElementById('hintText').textContent = currentQuestion.hint;
        document.getElementById('hintText').style.display = 'block';
        
        // Deduct points (optional - can be implemented)
        // For now, just show the hint
    }
}

// ========================================
// CHECKPOINT & RANK UPDATES
// ========================================

function updateCheckpointReminder() {
    const checkpointElement = document.getElementById('checkpointReminder');
    if (!checkpointElement) return; // ⚠️ CRITICAL: Safety check
    
    const completedCount = countCompletedModules();
    const checkpointsCompleted = currentTeam.checkpointsCompleted || 0;
    
    let reminderText = '';
    
    if (completedCount === 0) {
        reminderText = 'Start with Module 1';
    } else if (completedCount >= 2 && checkpointsCompleted === 0) {
        reminderText = 'Good progress, Keep going.';
    } else if (completedCount >= 4 && checkpointsCompleted === 1) {
        reminderText = 'Almost There';
    } else if (completedCount === 6) {
        reminderText = 'Congratulations on completing the Scavenger Hunt. Find Kaugi for verification.';
    } else {
        reminderText = `Complete ${Math.ceil((completedCount + 1) / 2) * 2 - completedCount} more module(s)`;
    }
    
    checkpointElement.textContent = reminderText; // ⚠️ Use the variable, not getElementById again
}

function checkAlerts() {
    const alertArea = document.getElementById('alertArea');
    if (!alertArea) return; // ⚠️ CRITICAL: Safety check
    
    const completedCount = countCompletedModules();
    const checkpointsCompleted = currentTeam.checkpointsCompleted || 0;
    
    const pauseBanner = document.getElementById('gamePauseBanner');
    alertArea.innerHTML = '';
    if (pauseBanner) {
        alertArea.appendChild(pauseBanner);
    }
    
    if (completedCount >= 2 && checkpointsCompleted === 0) {
        showAlert('🎉 Good Progress! Keep going!', 'success'); // ⚠️ Added type parameter
    }
    
    if (completedCount >= 4 && checkpointsCompleted === 1) {
        showAlert('🔥 Almost There! Great work!', 'success'); // ⚠️ Added type parameter
    }
    
    if (completedCount === 6) {
        showAlert('🎉 Congratulations on completing the Scavenger Hunt! Find Kaugi for verification.', 'success'); // ⚠️ Added type parameter
    }
    
    if (alertArea.children.length > 0) {
        alertArea.style.display = 'block';
    } else {
        alertArea.style.display = 'none';
    }
}

function showAlert(message, type) {
    const alertArea = document.getElementById('alertArea');
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert-message ${type}`;
    alertDiv.innerHTML = `
        <div style="font-size: 1.5rem;">${type === 'warning' ? '⚠️' : type === 'success' ? '✅' : 'ℹ️'}</div>
        <div>${message}</div>
    `;
    alertArea.appendChild(alertDiv);
}

async function updateTeamRank() {
    try {
        const teamsRef = window.db.ref('teams');
        const snapshot = await teamsRef.once('value');
        
        if (!snapshot.exists()) {
            document.getElementById('currentRank').textContent = '#--';
            return;
        }
        
        const teams = [];
        snapshot.forEach(child => {
            teams.push({
                id: child.key,
                points: child.val().totalPoints || 0
            });
        });
        
        teams.sort((a, b) => b.points - a.points);
        
        const rank = teams.findIndex(t => t.id === currentTeamId) + 1;
        document.getElementById('currentRank').textContent = `#${rank}`;
        
    } catch (error) {
        console.error('Error updating rank:', error);
        document.getElementById('currentRank').textContent = '#--';
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        try {
            if (window.db) {
                if (currentTeamId) {
                    window.db.ref(`teams/${currentTeamId}`).off();
                }
                window.db.ref('teams').off();
                window.db.ref('gameSettings').off();
                window.db.goOffline();
                setTimeout(() => {
                    window.db.goOnline();
                }, 200);
            }
            
            localStorage.removeItem('healthNexusSession');
            window.location.href = 'login.html';
            
        } catch (error) {
            console.error('Logout error:', error);
            localStorage.removeItem('healthNexusSession');
            window.location.href = 'login.html';
        }
    }
}

function showLeaderboard() {
    window.location.href = 'leaderboard.html';
}

function showHelp() {
    alert('For help, visit Nairobi County Health booth (A01) or contact conference organizers.');
}

window.onclick = function(event) {
    const moduleModal = document.getElementById('moduleModal');
    const clueModal = document.getElementById('clueModal');
    
    if (event.target === moduleModal) {
        closeModuleModal();
    }
    if (event.target === clueModal) {
        closeClueModal();
    }
}
