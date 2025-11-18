// OPERATION URBAN NEXUS - REGISTRATION HANDLER
// Updated for fixed 3-member teams and new progress structure

// Show registration modal
function showRegistrationForm() {
    document.getElementById('registrationModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Hide registration modal
function hideRegistrationForm() {
    document.getElementById('registrationModal').style.display = 'none';
    document.body.style.overflow = 'auto';
    document.getElementById('registrationForm').reset();
    document.getElementById('additionalMembersSection').style.display = 'none';
    hideFormMessage();
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('registrationModal');
    if (event.target === modal) {
        hideRegistrationForm();
    }
}

// Generate unique team code
function generateTeamCode() {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 7);
    return `TEAM-${timestamp}-${random}`.toUpperCase();
}

// Generate random access PIN
function generateAccessPin() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Show form message
function showFormMessage(message, type) {
    const messageDiv = document.getElementById('formMessage');
    messageDiv.textContent = message;
    messageDiv.className = `form-message ${type}`;
    messageDiv.style.display = 'block';
}

// Hide form message
function hideFormMessage() {
    const messageDiv = document.getElementById('formMessage');
    messageDiv.style.display = 'none';
}

// Initialize team progress structure for 6 modules × 3 questions
function initializeTeamProgress() {
    const progress = {};
    
    for (let i = 1; i <= 6; i++) {
        const moduleId = `module${i}`;
        progress[moduleId] = {
            unlocked: i === 1, // Only first module unlocked
            completed: false,
            questionsCorrect: 0,
            q1: {
                answered: false,
                correct: false,
                points: 0,
                attempts: 0,
                lastAttempt: null
            },
            q2: {
                answered: false,
                correct: false,
                points: 0,
                attempts: 0,
                lastAttempt: null
            },
            q3: {
                answered: false,
                correct: false,
                points: 0,
                attempts: 0,
                lastAttempt: null
            }
        };
    }
    
    return progress;
}

// Handle form submission
async function handleRegistration(event) {
    event.preventDefault();
    
    // Disable submit button
    const submitBtn = document.getElementById('submitBtn');
    const submitText = document.getElementById('submitText');
    const submitLoader = document.getElementById('submitLoader');
    
    submitBtn.disabled = true;
    submitText.style.display = 'none';
    submitLoader.style.display = 'inline';
    hideFormMessage();
    
    try {
        // Check if Firebase is initialized
        if (!window.db) {
            throw new Error('Database connection not available. Please refresh the page and try again.');
        }
        
        // Collect form data
        const teamName = document.getElementById('teamName').value.trim();
        const leaderName = document.getElementById('teamLeaderName').value.trim();
        const leaderEmail = document.getElementById('teamLeaderEmail').value.trim().toLowerCase();
        const leaderPhone = document.getElementById('teamLeaderPhone').value.trim();
        const member2Name = document.getElementById('member2Name').value.trim();
        const member2Email = document.getElementById('member2Email').value.trim();
        const member3Name = document.getElementById('member3Name').value.trim();
        const member3Email = document.getElementById('member3Email').value.trim();
        const organization = document.getElementById('organization').value.trim() || 'Not specified';
        
        // Validate required fields
        if (!teamName || !leaderName || !leaderEmail || !leaderPhone || !member2Name || !member3Name) {
            throw new Error('Please fill in all required fields (Team Name, Team Leader, and 2 additional members)');
        }
        
        // Validate email uniqueness
        const teamsRef = window.db.ref('teams');
        const emailSnapshot = await teamsRef.orderByChild('teamLeader/email')
                                            .equalTo(leaderEmail)
                                            .once('value');
        
        if (emailSnapshot.exists()) {
            throw new Error('This email is already registered. Please use a different email or login with existing credentials.');
        }
        
        // Create team data structure
        const formData = {
            teamName: teamName,
            teamCode: generateTeamCode(),
            accessPin: generateAccessPin(),
            teamSize: 3, // Fixed team size
            teamLeader: {
                name: leaderName,
                email: leaderEmail,
                phone: leaderPhone
            },
            members: [
                {
                    name: leaderName,
                    email: leaderEmail,
                    role: 'leader'
                },
                {
                    name: member2Name,
                    email: member2Email || '',
                    role: 'member'
                },
                {
                    name: member3Name,
                    email: member3Email || '',
                    role: 'member'
                }
            ],
            organization: organization,
            registrationDate: new Date().toISOString(),
            status: 'registered', // registered, active, completed
            totalPoints: 0,
            checkpointsCompleted: 0,
            progress: initializeTeamProgress()
        };
        
        // Save to Firebase
        const newTeamRef = teamsRef.push();
        await newTeamRef.set(formData);
        
        // Show success message with credentials
        const successMessage = `
✅ Registration Successful!

Team Name: ${formData.teamName}
Team Code: ${formData.teamCode}
Access PIN: ${formData.accessPin}

IMPORTANT: Save these credentials! You'll need them to login.

Next Step: Visit Nairobi County Department of Health booth (A01) to activate your mission and receive your first clue!
        `;
        
        showFormMessage(successMessage, 'success');
        
        // Auto-redirect to login after 8 seconds
        setTimeout(() => {
            if (confirm('Registration complete! Would you like to login now?')) {
                window.location.href = 'login.html';
            } else {
                hideRegistrationForm();
            }
        }, 8000);
        
    } catch (error) {
        console.error('Registration error:', error);
        showFormMessage(`Error: ${error.message}`, 'error');
        
        // Re-enable submit button
        submitBtn.disabled = false;
        submitText.style.display = 'inline';
        submitLoader.style.display = 'none';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Registration page loaded');
    
    // Show the additional members section (always 3 members)
    const additionalMembersSection = document.getElementById('additionalMembersSection');
    if (additionalMembersSection) {
        additionalMembersSection.style.display = 'block';
    }
    
    // Check Firebase connection
    if (!window.db) {
        console.warn('Firebase not connected. Some features may not work.');
    }
});
