const API_BASE_URL = 'https://quiz-app-jet-six-73.vercel.app';
// At the top of your script.js
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

class AIQuizApp {
    constructor() {
        this.API_BASE_URL = API_BASE_URL;
        console.log('Using API URL:', this.API_BASE_URL);
        // ... rest of your code
    }

    async loadTopics() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/api/topics`);
            // ... rest of your code
        } catch (error) {
            console.error('Error loading topics:', error);
        }
    }

    async generateQuiz() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/api/generate-quiz`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    topic: topic,
                    difficulty: difficulty,
                    num_questions: questionCount
                })
            });
            // ... rest of your code
        } catch (error) {
            console.error('Error generating quiz:', error);
        }
    }

    // Update all other API calls similarly
}
class AIQuizApp {
    constructor() {
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.userAnswers = {};
        this.timer = null;
        this.timeLeft = 600; // 10 minutes
        this.quizStarted = false;
        this.currentQuizId = null;
        this.currentTopic = '';
        this.currentDifficulty = 'medium';
        this.startTime = null;
        
        this.initializeEventListeners();
        this.loadTopics();
        this.initializeAudio();
        this.checkAPIHealth();
        
        // Add global loading
        this.showGlobalLoading();
        setTimeout(() => {
            this.hideGlobalLoading();
        }, 2000);
    }
    

    initializeEventListeners() {
        document.getElementById('generate-quiz').addEventListener('click', () => this.generateQuiz());
        document.getElementById('search-topic').addEventListener('click', () => this.useCustomTopic());
        document.getElementById('custom-topic').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.useCustomTopic();
        });
        document.getElementById('next-btn').addEventListener('click', () => this.nextQuestion());
        document.getElementById('prev-btn').addEventListener('click', () => this.previousQuestion());
        document.getElementById('submit-btn').addEventListener('click', () => this.submitQuiz());
        document.getElementById('restart-btn').addEventListener('click', () => this.restartQuiz());
        document.getElementById('review-btn').addEventListener('click', () => this.reviewAnswers());

        // Add hover sound to interactive elements
        this.addHoverSounds();
    }

    initializeAudio() {
        this.hoverSound = document.getElementById('hover-sound');
        this.clickSound = document.getElementById('click-sound');
    }

    addHoverSounds() {
        const interactiveElements = document.querySelectorAll('button, .topic-btn, .cyber-option, .cyber-action-btn');
        interactiveElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                this.playHoverSound();
            });
            element.addEventListener('click', () => {
                this.playClickSound();
            });
        });
    }

    playHoverSound() {
        if (this.hoverSound) {
            this.hoverSound.currentTime = 0;
            this.hoverSound.volume = 0.1;
            this.hoverSound.play().catch(e => console.log('Audio play failed:', e));
        }
    }

    playClickSound() {
        if (this.clickSound) {
            this.clickSound.currentTime = 0;
            this.clickSound.volume = 0.2;
            this.clickSound.play().catch(e => console.log('Audio play failed:', e));
        }
    }

    showGlobalLoading() {
        document.getElementById('global-loading').style.display = 'flex';
    }

    hideGlobalLoading() {
        document.getElementById('global-loading').style.display = 'none';
    }

    async loadTopics() {
        try {
            const response = await fetch('http://localhost:5000/api/topics');
            const data = await response.json();
            
            if (data.success) {
                this.populateTopics(data.topics);
            }
        } catch (error) {
            console.error('Error loading topics:', error);
            // Use default topics if API fails
            this.populateTopics([
                "Python Programming",
                "Web Development", 
                "Machine Learning",
                "Data Science",
                "Artificial Intelligence",
                "JavaScript Programming",
                "Cloud Computing",
                "Cyber Security",
                "Database Systems",
                "Computer Networks"
            ]);
        }
    }

    populateTopics(topics) {
        const topicsContainer = document.getElementById('popular-topics');
        topicsContainer.innerHTML = '';
        
        topics.forEach(topic => {
            const topicBtn = document.createElement('button');
            topicBtn.className = 'topic-btn';
            topicBtn.innerHTML = `
                <i class="fas fa-microchip"></i>
                ${topic}
            `;
            topicBtn.addEventListener('click', (e) => this.selectTopic(topic, e));
            topicsContainer.appendChild(topicBtn);
        });
    }

    selectTopic(topic, event) {
        // Remove selected class from all topics
        document.querySelectorAll('.topic-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Add selected class to clicked topic
        event.target.closest('.topic-btn').classList.add('selected');
        
        // Set custom topic input
        document.getElementById('custom-topic').value = topic;
    }

    useCustomTopic() {
        const customTopic = document.getElementById('custom-topic').value.trim();
        if (customTopic) {
            // Find and select the custom topic button if it exists
            let topicFound = false;
            document.querySelectorAll('.topic-btn').forEach(btn => {
                if (btn.textContent.trim() === customTopic) {
                    btn.classList.add('selected');
                    topicFound = true;
                }
            });
            
            if (!topicFound) {
                // Clear other selections
                document.querySelectorAll('.topic-btn').forEach(btn => {
                    btn.classList.remove('selected');
                });
            }
        }
    }

    async generateQuiz() {
        const topic = document.getElementById('custom-topic').value.trim();
        const difficulty = document.getElementById('difficulty').value;
        const questionCount = parseInt(document.getElementById('question-count').value);
        
        if (!topic) {
            this.showNotification('PLEASE SELECT OR ENTER A TOPIC', 'error');
            return;
        }

        this.currentTopic = topic;
        this.currentDifficulty = difficulty;

        // Show loading
        const generateBtn = document.getElementById('generate-quiz');
        const loading = document.getElementById('generating-loading');
        generateBtn.style.display = 'none';
        loading.style.display = 'block';

        try {
            const response = await fetch('http://localhost:5000/api/generate-quiz', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    topic: topic,
                    difficulty: difficulty,
                    num_questions: questionCount
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.questions = data.questions;
                this.currentQuizId = data.quiz_id;
                this.startQuiz();
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            console.error('Error generating quiz:', error);
            this.showNotification('FAILED TO GENERATE QUIZ. PLEASE TRY AGAIN.', 'error');
        } finally {
            generateBtn.style.display = 'block';
            loading.style.display = 'none';
        }
    }

    startQuiz() {
        this.quizStarted = true;
        this.currentQuestionIndex = 0;
        this.userAnswers = {};
        this.timeLeft = 600; // 10 minutes
        this.startTime = new Date();
        
        // Update UI with quiz info
        document.getElementById('current-topic').textContent = this.currentTopic;
        document.getElementById('current-difficulty').textContent = this.currentDifficulty;
        document.getElementById('current-difficulty').className = `cyber-badge difficulty-badge ${this.currentDifficulty}`;
        
        this.showScreen('quiz-screen');
        this.startTimer();
        this.displayQuestion();
        
        this.showNotification('QUIZ STARTED! GOOD LUCK!', 'success');
    }

    startTimer() {
        this.updateTimerDisplay();
        
        this.timer = setInterval(() => {
            this.timeLeft--;
            this.updateTimerDisplay();
            
            if (this.timeLeft <= 0) {
                this.timeUp();
            }
        }, 1000);
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        const timerElement = document.getElementById('timer');
        
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        if (this.timeLeft <= 60) {
            timerElement.style.color = '#ff0088';
            timerElement.parentElement.parentElement.style.borderColor = 'rgba(255, 0, 136, 0.5)';
        } else {
            timerElement.style.color = 'var(--text-primary)';
            timerElement.parentElement.parentElement.style.borderColor = 'rgba(0, 255, 136, 0.2)';
        }
    }

    timeUp() {
        clearInterval(this.timer);
        this.showNotification('TIME IS UP! SUBMITTING YOUR QUIZ...', 'warning');
        this.submitQuiz();
    }

    displayQuestion() {
        if (this.currentQuestionIndex >= this.questions.length) {
            this.showResults();
            return;
        }

        const question = this.questions[this.currentQuestionIndex];
        const questionText = document.getElementById('question-text');
        const optionsContainer = document.getElementById('options-container');
        const currentQuestionNum = document.getElementById('current-question-num');
        
        currentQuestionNum.textContent = this.currentQuestionIndex + 1;
        questionText.textContent = question.question_text;
        optionsContainer.innerHTML = '';
        
        console.log('Displaying question:', question); // Debug log
        
        // Create option elements
        Object.entries(question.options).forEach(([key, value]) => {
            const optionDiv = document.createElement('div');
            optionDiv.className = 'cyber-option';
            
            // Check if this option is selected
            if (this.userAnswers[question.id] === key) {
                optionDiv.classList.add('selected');
            }
            
            optionDiv.innerHTML = `
                <div class="option-label">${key.toUpperCase()}</div>
                <div class="option-text">${value}</div>
            `;
            
            // Add click event listener
            optionDiv.addEventListener('click', () => {
                console.log('Option clicked:', key); // Debug log
                this.selectOption(question.id, key);
            });
            
            optionsContainer.appendChild(optionDiv);
        });
        
        this.updateNavigation();
        this.updateProgress();
    }

    selectOption(questionId, optionKey) {
        console.log('Selecting option:', questionId, optionKey); // Debug log
        
        // Store the answer
        this.userAnswers[questionId] = optionKey;
        
        // Update the UI to show selection
        const options = document.querySelectorAll('.cyber-option');
        options.forEach(option => {
            option.classList.remove('selected');
        });
        
        // Find and select the clicked option
        const optionsArray = Array.from(options);
        const clickedOption = optionsArray.find(option => {
            const label = option.querySelector('.option-label');
            return label && label.textContent.trim() === optionKey.toUpperCase();
        });
        
        if (clickedOption) {
            clickedOption.classList.add('selected');
        }
        
        console.log('Current answers:', this.userAnswers); // Debug log
    }

    updateNavigation() {
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const submitBtn = document.getElementById('submit-btn');
        const navIndicator = document.getElementById('nav-indicator-text');
        
        prevBtn.disabled = this.currentQuestionIndex === 0;
        
        navIndicator.textContent = `QUESTION ${this.currentQuestionIndex + 1} OF ${this.questions.length}`;
        
        if (this.currentQuestionIndex === this.questions.length - 1) {
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'flex';
        } else {
            nextBtn.style.display = 'flex';
            submitBtn.style.display = 'none';
        }
    }

    updateProgress() {
        const progressFill = document.getElementById('progress-fill');
        const progressText = document.getElementById('progress-text');
        const progressPercent = document.querySelector('.progress-percent');
        
        const progress = ((this.currentQuestionIndex + 1) / this.questions.length) * 100;
        progressFill.style.width = `${progress}%`;
        progressText.textContent = `QUESTION ${this.currentQuestionIndex + 1} OF ${this.questions.length}`;
        progressPercent.textContent = `${Math.round(progress)}%`;
    }

    nextQuestion() {
        if (this.currentQuestionIndex < this.questions.length - 1) {
            this.currentQuestionIndex++;
            this.displayQuestion();
            this.animateQuestionTransition('next');
        }
    }

    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.displayQuestion();
            this.animateQuestionTransition('prev');
        }
    }

    animateQuestionTransition(direction) {
        const questionCard = document.querySelector('.question-card');
        questionCard.style.animation = 'none';
        setTimeout(() => {
            questionCard.style.animation = 'fadeIn 0.5s ease-out';
        }, 10);
    }

    async submitQuiz() {
        // Check if all questions are answered
        const unansweredQuestions = this.questions.filter(question => !this.userAnswers[question.id]);
        
        if (unansweredQuestions.length > 0) {
            const confirmed = await this.showConfirmation(
                `YOU HAVE ${unansweredQuestions.length} UNANSWERED QUESTIONS. SUBMIT ANYWAY?`,
                'warning'
            );
            if (!confirmed) return;
        }

        clearInterval(this.timer);
        
        try {
            const response = await fetch('http://localhost:5000/api/submit-quiz', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    quiz_id: this.currentQuizId,
                    answers: this.userAnswers
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showResults(data.result);
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            console.error('Error submitting quiz:', error);
            this.showNotification('FAILED TO SUBMIT QUIZ. PLEASE TRY AGAIN.', 'error');
        }
    }

    showResults(result) {
        this.showScreen('results-screen');
        
        // Update results header
        document.getElementById('results-topic').textContent = this.currentTopic;
        document.getElementById('results-difficulty').textContent = this.currentDifficulty;
        document.getElementById('results-difficulty').className = `cyber-badge difficulty-badge ${this.currentDifficulty}`;
        
        if (result) {
            this.displayScore(result);
            this.displayDetailedResults(result);
        }
        
        // Show confetti for good scores
        if (result.score / result.total >= 0.8) {
            this.createConfetti();
        }
    }

    displayScore(result) {
        const scorePercent = Math.round((result.score / result.total) * 100);
        const scoreCircle = document.getElementById('score-circle');
        const scorePercentElement = document.getElementById('score-percent');
        const finalScoreElement = document.getElementById('final-score');
        const totalQuestionsElement = document.getElementById('total-questions');
        const scoreMessageElement = document.getElementById('score-message');
        const correctAnswersElement = document.getElementById('correct-answers');
        const incorrectAnswersElement = document.getElementById('incorrect-answers');
        const timeTakenElement = document.getElementById('time-taken');
        
        // Calculate circle animation
        const circumference = 2 * Math.PI * 105;
        const offset = circumference - (scorePercent / 100) * circumference;
        
        scoreCircle.style.strokeDashoffset = offset;
        
        // Animate percentage counter
        this.animateValue(scorePercentElement, 0, scorePercent, 1500);
        
        finalScoreElement.textContent = result.score;
        totalQuestionsElement.textContent = result.total;
        correctAnswersElement.textContent = result.score;
        incorrectAnswersElement.textContent = result.total - result.score;
        timeTakenElement.textContent = this.formatTimeTaken();
        
        // Set score message and color
        let message = 'EXCELLENT PERFORMANCE!';
        let color = '#00ff88';
        
        if (scorePercent < 60) {
            message = 'KEEP PRACTICING!';
            color = '#ff0088';
        } else if (scorePercent < 80) {
            message = 'GOOD JOB!';
            color = '#ffc107';
        }
        
        scoreMessageElement.textContent = message;
        scoreCircle.style.stroke = color;
        
        // Animate stats
        this.animateValue(correctAnswersElement, 0, result.score, 1000);
        this.animateValue(incorrectAnswersElement, 0, result.total - result.score, 1000);
    }

    formatTimeTaken() {
        if (!this.startTime) return '00:00';
        
        const endTime = new Date();
        const timeDiff = (endTime - this.startTime) / 1000; // in seconds
        const minutes = Math.floor(timeDiff / 60);
        const seconds = Math.floor(timeDiff % 60);
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    animateValue(element, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const value = Math.floor(progress * (end - start) + start);
            if (element.id === 'score-percent') {
                element.textContent = value + '%';
            } else {
                element.textContent = value;
            }
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    displayDetailedResults(result) {
        const resultsContainer = document.getElementById('results-details');
        resultsContainer.innerHTML = '';
        
        result.results.forEach((item, index) => {
            const resultItem = document.createElement('div');
            resultItem.className = `cyber-result-item ${item.is_correct ? 'correct' : 'incorrect'} fade-in`;
            resultItem.style.animationDelay = `${index * 0.1}s`;
            
            const userAnswerClass = item.is_correct ? 'correct' : 'incorrect';
            const userAnswerText = item.user_answer ? 
                `${item.user_answer.toUpperCase()}. ${item.options[item.user_answer]}` : 
                'NOT ANSWERED';
            
            resultItem.innerHTML = `
                <div class="result-question-text">${index + 1}. ${item.question_text}</div>
                <div class="result-answers-grid">
                    <div class="result-answer-row">
                        <span class="answer-type-label">YOUR ANSWER:</span>
                        <span class="user-answer-text ${userAnswerClass}">
                            ${userAnswerText}
                        </span>
                    </div>
                    ${!item.is_correct ? `
                    <div class="result-answer-row">
                        <span class="answer-type-label">CORRECT ANSWER:</span>
                        <span class="correct-answer-text">
                            ${item.correct_answer.toUpperCase()}. ${item.options[item.correct_answer]}
                        </span>
                    </div>
                    ` : ''}
                    ${item.explanation ? `
                    <div class="result-explanation-box">
                        <strong>EXPLANATION:</strong> ${item.explanation}
                    </div>
                    ` : ''}
                </div>
            `;
            
            resultsContainer.appendChild(resultItem);
        });
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
        
        // Add fade-in animation
        const activeScreen = document.getElementById(screenId);
        activeScreen.style.animation = 'screenFadeIn 0.5s ease-out';
    }

    restartQuiz() {
        this.showScreen('start-screen');
        this.quizStarted = false;
        clearInterval(this.timer);
        
        // Reset form
        document.getElementById('custom-topic').value = '';
        document.querySelectorAll('.topic-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        this.showNotification('READY TO CREATE A NEW QUIZ!', 'info');
    }

    reviewAnswers() {
        // Scroll to results details
        document.getElementById('results-details').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }

    createConfetti() {
        const container = document.getElementById('confetti-container');
        const colors = ['#00ff88', '#0088ff', '#ff0088', '#ffcc00', '#8844ff'];
        
        for (let i = 0; i < 150; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.cssText = `
                left: ${Math.random() * 100}%;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                width: ${Math.random() * 8 + 4}px;
                height: ${Math.random() * 8 + 4}px;
                animation-duration: ${Math.random() * 3 + 2}s;
                animation-delay: ${Math.random() * 2}s;
            `;
            container.appendChild(confetti);
            
            // Remove confetti after animation
            setTimeout(() => {
                if (confetti.parentNode) {
                    confetti.remove();
                }
            }, 5000);
        }
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.cyber-notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `cyber-notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${this.getNotificationColor(type)};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            border: 1px solid rgba(0, 255, 136, 0.3);
            box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
            z-index: 1000;
            transform: translateX(400px);
            transition: transform 0.3s ease;
            backdrop-filter: blur(10px);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-size: 0.9rem;
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);

        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    getNotificationColor(type) {
        const colors = {
            success: 'rgba(0, 255, 136, 0.9)',
            error: 'rgba(255, 0, 136, 0.9)',
            warning: 'rgba(255, 193, 7, 0.9)',
            info: 'rgba(0, 136, 255, 0.9)'
        };
        return colors[type] || colors.info;
    }

    showConfirmation(message, type = 'warning') {
        return new Promise((resolve) => {
            // Create confirmation modal
            const modal = document.createElement('div');
            modal.className = 'cyber-confirmation-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-icon">
                        <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                    </div>
                    <div class="modal-message">${message}</div>
                    <div class="modal-buttons">
                        <button class="cyber-action-btn secondary-action modal-cancel">CANCEL</button>
                        <button class="cyber-action-btn primary-action modal-confirm">SUBMIT ANYWAY</button>
                    </div>
                </div>
            `;

            // Add styles
            modal.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 2000;
                backdrop-filter: blur(10px);
            `;

            const modalContent = modal.querySelector('.modal-content');
            modalContent.style.cssText = `
                background: rgba(26, 26, 26, 0.95);
                padding: 40px;
                border-radius: 20px;
                text-align: center;
                max-width: 500px;
                width: 90%;
                border: 1px solid rgba(0, 255, 136, 0.3);
                box-shadow: 0 0 50px rgba(0, 255, 136, 0.2);
            `;

            document.body.appendChild(modal);

            // Add event listeners
            modal.querySelector('.modal-cancel').addEventListener('click', () => {
                modal.remove();
                resolve(false);
            });

            modal.querySelector('.modal-confirm').addEventListener('click', () => {
                modal.remove();
                resolve(true);
            });

            // Close on background click
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.remove();
                    resolve(false);
                }
            });
        });
    }

    async checkAPIHealth() {
        try {
            const response = await fetch('http://localhost:5000/api/health');
            const data = await response.json();
            
            if (data.api_available) {
                console.log("✅ Groq API is available");
                this.showNotification('AI QUIZ GENERATOR IS READY!', 'success');
            } else {
                console.log("⚠️ Using fallback question mode");
                this.showNotification('USING ENHANCED FALLBACK QUESTIONS', 'info');
            }
        } catch (error) {
            console.log("❌ API connection failed");
            this.showNotification('RUNNING IN OFFLINE MODE WITH FALLBACK QUESTIONS', 'warning');
        }
    }
}

// Initialize the quiz app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new AIQuizApp();
});

// Add CSS for notifications and modals
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 600;
    }
    
    .cyber-confirmation-modal .modal-icon {
        font-size: 3rem;
        margin-bottom: 20px;
        background: linear-gradient(135deg, #00ff88, #0088ff);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
    }
    
    .cyber-confirmation-modal .modal-message {
        font-size: 1.2rem;
        margin-bottom: 30px;
        color: var(--text-primary);
        line-height: 1.5;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    
    .cyber-confirmation-modal .modal-buttons {
        display: flex;
        gap: 15px;
        justify-content: center;
    }
    
    .cyber-confirmation-modal .modal-buttons button {
        padding: 15px 25px;
        border-radius: 10px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 1px;
        min-width: 150px;
    }
    
    @media (max-width: 768px) {
        .cyber-confirmation-modal .modal-buttons {
            flex-direction: column;
        }
        
        .cyber-confirmation-modal .modal-buttons button {
            width: 100%;
        }
    }
        
`;
document.head.appendChild(additionalStyles);
// Custom topic search functionality
document.addEventListener('DOMContentLoaded', function() {
    const customTopicInput = document.getElementById('custom-topic');
    const searchTopicButton = document.getElementById('search-topic');
    const topicsGrid = document.querySelector('.topics-grid');

    // Function to create a new topic card
    function createTopicCard(topicName) {
        const topicCard = document.createElement('div');
        topicCard.className = 'topic-card';
        topicCard.innerHTML = `
            <div class="card-content">
                <div class="topic-icon">
                    <i class="fas fa-microchip"></i>
                </div>
                <h3 class="topic-name">${topicName.toUpperCase()}</h3>
                <div class="topic-meta">
                    <span class="difficulty">CUSTOM</span>
                    <span class="questions">10 Qs</span>
                </div>
            </div>
            <div class="card-glow"></div>
        `;

        // Add click event to the new card
        topicCard.addEventListener('click', function() {
            selectTopic(topicName);
        });

        return topicCard;
    }

    // Function to handle topic selection
    function selectTopic(topic) {
        // Remove active class from all cards
        document.querySelectorAll('.topic-card').forEach(card => {
            card.classList.remove('active');
        });

        // Add active class to clicked card (if it exists in grid)
        const existingCard = Array.from(document.querySelectorAll('.topic-card'))
            .find(card => card.querySelector('.topic-name').textContent === topic.toUpperCase());
        
        if (existingCard) {
            existingCard.classList.add('active');
        }

        // Store selected topic
        localStorage.setItem('selectedTopic', topic);
        
        // Show loading state
        showLoadingState();
        
        // Generate questions for the topic
        generateQuestions(topic);
    }

    // Function to show loading state
    function showLoadingState() {
        searchTopicButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>GENERATING...</span>';
        searchTopicButton.disabled = true;
        
        // Add loading animation to button
        const buttonGlow = searchTopicButton.querySelector('.button-glow');
        if (buttonGlow) {
            buttonGlow.style.animation = 'pulse 1s infinite';
        }
    }

    // Function to reset button state
    function resetButtonState() {
        searchTopicButton.innerHTML = '<i class="fas fa-bolt"></i><span>GENERATE</span>';
        searchTopicButton.disabled = false;
        
        const buttonGlow = searchTopicButton.querySelector('.button-glow');
        if (buttonGlow) {
            buttonGlow.style.animation = '';
        }
    }

    // Function to generate questions
    function generateQuestions(topic) {
        // Simulate API call or question generation
        setTimeout(() => {
            // Reset button state
            resetButtonState();
            
            // Show success message
            showNotification(`Questions generated for: ${topic}`, 'success');
            
            // Enable writing options (make sure your writing options section is visible)
            enableWritingOptions();
            
        }, 2000);
    }

    // Function to enable writing options
    function enableWritingOptions() {
        const writingOptions = document.querySelector('.writing-options');
        if (writingOptions) {
            writingOptions.style.display = 'block';
            writingOptions.style.opacity = '0';
            writingOptions.style.transform = 'translateY(20px)';
            
            // Animate in
            setTimeout(() => {
                writingOptions.style.transition = 'all 0.5s ease';
                writingOptions.style.opacity = '1';
                writingOptions.style.transform = 'translateY(0)';
            }, 100);
        }
    }

    // Function to show notifications
    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.cyber-notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `cyber-notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <div class="notification-glow"></div>
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    }

    // Event listener for search button
    searchTopicButton.addEventListener('click', function() {
        const topic = customTopicInput.value.trim();
        
        if (!topic) {
            showNotification('Please enter a topic first!', 'error');
            customTopicInput.focus();
            return;
        }

        // Create and add new topic card
        const newTopicCard = createTopicCard(topic);
        topicsGrid.appendChild(newTopicCard);
        
        // Select the new topic
        selectTopic(topic);
        
        // Clear input
        customTopicInput.value = '';
    });

    // Event listener for Enter key in input
    customTopicInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchTopicButton.click();
        }
    });

    // Add CSS for notification
    const notificationStyles = `
        <style>
            .cyber-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
                border: 1px solid rgba(0, 255, 136, 0.3);
                border-radius: 8px;
                padding: 15px 20px;
                color: #00ff88;
                font-family: 'Courier New', monospace;
                font-weight: bold;
                z-index: 1000;
                transform: translateX(100%);
                opacity: 0;
                transition: all 0.3s ease;
                box-shadow: 0 0 20px rgba(0, 255, 136, 0.2);
                max-width: 300px;
            }

            .cyber-notification.show {
                transform: translateX(0);
                opacity: 1;
            }

            .cyber-notification.success {
                border-color: rgba(0, 255, 136, 0.5);
                color: #00ff88;
            }

            .cyber-notification.error {
                border-color: rgba(255, 50, 50, 0.5);
                color: #ff3232;
            }

            .cyber-notification.info {
                border-color: rgba(0, 150, 255, 0.5);
                color: #0096ff;
            }

            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
            }

            .notification-glow {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: radial-gradient(circle at center, rgba(0, 255, 136, 0.1) 0%, transparent 70%);
                border-radius: inherit;
                z-index: -1;
            }

            @keyframes pulse {
                0%, 100% { opacity: 0.5; }
                50% { opacity: 1; }
            }
        </style>
    `;

    document.head.insertAdjacentHTML('beforeend', notificationStyles);
});
