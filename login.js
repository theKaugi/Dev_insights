// Login Handler

// Show form message
function showLoginMessage(message, type) {
    const messageDiv = document.getElementById('loginMessage');
    messageDiv.textContent = message;
    messageDiv.className = `form-message ${type}`;
    messageDiv.style.display = 'block';
}

// Hide form message
function hideLoginMessage() {
    const messageDiv = document.getElementById('loginMessage');
    messageDiv.style.display = 'none';
}

// Handle login
async function handleLogin(event) {
    event.preventDefault();
    
    // Disable login button
    const loginBtn = document.getElementById('loginBtn');
    const loginText = document.getElementById('loginText');
    const loginLoader = document.getElementById('loginLoader');
    
    loginBtn.disabled = true;
    loginText.style.display = 'none';
    loginLoader.style.display = 'inline';
    hideLoginMessage();
    
    try {
        // Check if Firebase is initialized
        if (!window.db) {
            throw new Error('Database connection not available. Please refresh the page and try again.');
        }
        
        // Get form data
        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const pin = document.getElementById('loginPin').value.trim();
        
        // Query Firebase for team with matching email
        const teamsRef = window.db.ref('teams');
        const snapshot = await teamsRef.orderByChild('teamLeader/email')
                                       .equalTo(email)
                                       .once('value');
        
        if (!snapshot.exists()) {
            throw new Error('No account found with this email. Please check your email or register first.');
        }
        
        // Get the team data
        let teamData = null;
        let teamId = null;
        
        snapshot.forEach((childSnapshot) => {
            teamData = childSnapshot.val();
            teamId = childSnapshot.key;
        });
        
        // Verify PIN
        if (teamData.accessPin !== pin) {
            throw new Error('Incorrect PIN. Please check your registration email for the correct PIN.');
        }
        
        // Login successful - store session
        const sessionData = {
            teamId: teamId,
            teamName: teamData.teamName,
            teamCode: teamData.teamCode,
            teamLeader: teamData.teamLeader.name,
            loginTime: new Date().toISOString()
        };
        
        // Store in localStorage
        localStorage.setItem('healthNexusSession', JSON.stringify(sessionData));
        
        // Update last login in database
        await window.db.ref(`teams/${teamId}/lastLogin`).set(new Date().toISOString());
        
        // Show success message
        showLoginMessage('✅ Login successful! Redirecting to mission dashboard...', 'success');
        
        // Redirect to dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
        
    } catch (error) {
        console.error('Login error:', error);
        showLoginMessage(`Error: ${error.message}`, 'error');
        
        // Re-enable login button
        loginBtn.disabled = false;
        loginText.style.display = 'inline';
        loginLoader.style.display = 'none';
    }
}

// Check if already logged in
document.addEventListener('DOMContentLoaded', function() {
    // STEP 1: Clean up any stale Firebase connections FIRST
    if (window.db) {
        try {
            // Turn off any lingering listeners
            window.db.ref().off();
            
            // Reset connection
            window.db.goOffline();
            setTimeout(() => {
                window.db.goOnline();
                console.log('✅ Firebase connection reset for login');
            }, 100);
        } catch (error) {
            console.log('Firebase cleanup (safe to ignore):', error);
        }
    }
    
    // STEP 2: Check if already logged in
    const session = localStorage.getItem('healthNexusSession');
    
    if (session) {
        try {
            const sessionData = JSON.parse(session);
            // Check if session is still valid (less than 24 hours old)
            const loginTime = new Date(sessionData.loginTime);
            const now = new Date();
            const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
            
            if (hoursDiff < 24) {
                // Session still valid, redirect to dashboard
                window.location.href = 'dashboard.html';
            } else {
                // Session expired, clear it
                localStorage.removeItem('healthNexusSession');
            }
        } catch (e) {
            // Invalid session data, clear it
            localStorage.removeItem('healthNexusSession');
        }
    }
    
    // STEP 3: Check Firebase connection
    if (!window.db) {
        showLoginMessage('⚠️ Database connection issue. Please check your internet connection.', 'error');
    }
});