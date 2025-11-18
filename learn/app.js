// Progress tracking and interaction management
class LearningProgress {
    constructor() {
        this.storageKey = 'dev-insights-progress';
        this.progress = this.loadProgress();
        this.init();
    }

    loadProgress() {
        const saved = localStorage.getItem(this.storageKey);
        return saved ? JSON.parse(saved) : {
            completedSessions: [],
            currentSession: 1,
            lastVisited: null
        };
    }

    saveProgress() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.progress));
    }

    markSessionComplete(sessionNum) {
        if (!this.progress.completedSessions.includes(sessionNum)) {
            this.progress.completedSessions.push(sessionNum);
            this.progress.completedSessions.sort((a, b) => a - b);
            this.saveProgress();
            this.updateUI();
        }
    }

    getCurrentPhase() {
        const sessionCount = this.progress.completedSessions.length;
        if (sessionCount < 3) return 1;
        if (sessionCount < 6) return 2;
        if (sessionCount < 10) return 3;
        return 4;
    }

    isSessionUnlocked(sessionNum) {
        // Session 1 is always unlocked
        if (sessionNum === 1) return true;
        // Other sessions unlock when the previous one is completed
        return this.progress.completedSessions.includes(sessionNum - 1);
    }

    init() {
        this.updateUI();
        this.attachEventListeners();
    }

    updateUI() {
        // Update progress stats
        const completedCount = this.progress.completedSessions.length;
        const totalSessions = 13;
        const percentage = Math.round((completedCount / totalSessions) * 100);

        document.getElementById('completedCount').textContent = `${completedCount} / ${totalSessions}`;
        document.getElementById('currentPhase').textContent = `Phase ${this.getCurrentPhase()}`;
        document.getElementById('progressPercent').textContent = `${percentage}%`;
        document.getElementById('progressBar').style.width = `${percentage}%`;

        // Update lesson cards
        document.querySelectorAll('.lesson-card').forEach(card => {
            const sessionNum = parseInt(card.dataset.session);
            const statusIcon = card.querySelector('.lesson-status');
            const button = card.querySelector('.lesson-button');

            if (this.progress.completedSessions.includes(sessionNum)) {
                statusIcon.textContent = '✅';
                statusIcon.className = 'lesson-status status-completed';
                button.textContent = 'Review Session →';
            } else if (this.isSessionUnlocked(sessionNum)) {
                statusIcon.textContent = '🔓';
                statusIcon.className = 'lesson-status status-unlocked';
                button.disabled = false;
            } else {
                statusIcon.textContent = '🔒';
                statusIcon.className = 'lesson-status status-locked';
                button.disabled = true;
            }
        });
    }

    attachEventListeners() {
        // Add click tracking for analytics
        document.querySelectorAll('.lesson-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.classList.contains('lesson-button')) {
                    const sessionNum = parseInt(card.dataset.session);
                    this.trackSessionClick(sessionNum);
                }
            });
        });
    }

    trackSessionClick(sessionNum) {
        this.progress.lastVisited = new Date().toISOString();
        this.progress.currentSession = sessionNum;
        this.saveProgress();
    }

    reset() {
        if (confirm('Are you sure you want to reset all progress?')) {
            localStorage.removeItem(this.storageKey);
            location.reload();
        }
    }
}

// Smooth scroll functionality
function scrollToLessons() {
    document.getElementById('lessons').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Open lesson in new page
function openLesson(sessionNum) {
    const progress = new LearningProgress();
    if (progress.isSessionUnlocked(sessionNum)) {
        window.location.href = `sessions/session-${sessionNum}.html`;
    } else {
        alert('Complete the previous sessions to unlock this one!');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    window.learningProgress = new LearningProgress();

    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + R to reset progress (for testing)
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'R') {
            e.preventDefault();
            window.learningProgress.reset();
        }
    });

    // Add smooth scroll to all anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Add parallax effect to hero
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrolled = window.pageYOffset;
                const hero = document.querySelector('.hero');
                if (hero) {
                    hero.style.transform = `translateY(${scrolled * 0.5}px)`;
                }
                ticking = false;
            });
            ticking = true;
        }
    });
});

// Export for console debugging
window.devInsights = {
    markComplete: (session) => window.learningProgress.markSessionComplete(session),
    reset: () => window.learningProgress.reset(),
    getProgress: () => window.learningProgress.progress
};

console.log('%c🎯 Dev Insights Learning Platform', 'font-size: 20px; font-weight: bold; color: #6366f1;');
console.log('%cDebug commands available:', 'font-size: 14px; color: #666;');
console.log('%c- devInsights.markComplete(sessionNum)', 'font-size: 12px; color: #888;');
console.log('%c- devInsights.reset()', 'font-size: 12px; color: #888;');
console.log('%c- devInsights.getProgress()', 'font-size: 12px; color: #888;');
