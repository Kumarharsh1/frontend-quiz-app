// Frontend Configuration for AI QuizMaster
// This file contains all configuration settings for the frontend application

window.APP_CONFIG = {
    // Backend API URL - Replace with your actual backend URL
    API_BASE_URL: 'https://quiz-qpwug8fwx-kumar-harshs-projects-1633cd03.vercel.app',
    
    // Application Settings
    APP_NAME: 'AI QuizMaster',
    VERSION: '1.0.0',
    
    // Feature Flags
    ENABLE_SOUNDS: true,
    ENABLE_ANIMATIONS: true,
    ENABLE_CONFETTI: true,
    
    // Quiz Default Settings
    DEFAULT_QUESTION_COUNT: 5,
    DEFAULT_DIFFICULTY: 'medium',
    DEFAULT_TIME_LIMIT: 600, // 10 minutes in seconds
    MAX_QUESTIONS: 15,
    
    // API Endpoints
    ENDPOINTS: {
        GENERATE_QUIZ: '/api/generate-quiz',
        SUBMIT_QUIZ: '/api/submit-quiz',
        GET_TOPICS: '/api/topics',
        HEALTH_CHECK: '/api/health'
    },
    
    // UI Settings
    THEME: {
        PRIMARY: '#00ff88',
        SECONDARY: '#0088ff',
        ACCENT: '#ff0088',
        BACKGROUND_DARK: '#0a0a0a'
    },
    
    // Animation Durations
    ANIMATION_DURATION: {
        SHORT: 300,
        MEDIUM: 500,
        LONG: 1000
    }
};

// Fallback configuration for development
window.CONFIG = window.APP_CONFIG;

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = window.APP_CONFIG;
}

console.log('🔄 AI QuizMaster Configuration Loaded:', window.APP_CONFIG.APP_NAME);
console.log('🌐 API Base URL:', window.APP_CONFIG.API_BASE_URL);
