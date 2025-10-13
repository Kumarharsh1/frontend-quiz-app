// Configuration - This is the key fix for backend connectivity
const API_BASE_URL = window.API_BASE_URL || 'https://quiz-qpwug8fwx-kumar-harshs-projects-1633cd03.vercel.app';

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
        
        console.log('API Base URL:', API_BASE_URL); // Debug log
        
        this.initializeEventListeners();
        this.loadTopics(); // This should load the topics
        this.initializeAudio();
        this.checkAPIHealth();
        
        // Add global loading
        this.showGlobalLoading();
        setTimeout(() => {
            this.hideGlobalLoading();
        }, 2000);
    }

    initializeEventListeners() {
        // Use proper event listener binding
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
        console.log('Loading topics...'); // Debug log
        
        // Define default topics in case API fails
        const defaultTopics = [
            "Python Programming",
            "Web Development", 
            "Machine Learning",
            "Data Science",
            "Artificial Intelligence",
            "JavaScript Programming",
            "Cloud Computing",
            "Cyber Security",
            "Database Systems",
            "Computer Networks",
            "Space Exploration",
            "World History",
            "Quantum Physics",
            "Renewable Energy",
            "Marine Biology"
        ];

        try {
            console.log('Fetching topics from API...'); // Debug log
            const response = await fetch(`${API_BASE_URL}/api/topics`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('API response:', data); // Debug log
            
            if (data.success && data.topics && data.topics.length > 0) {
                console.log('Using API topics:', data.topics); // Debug log
                this.populateTopics(data.topics);
            } else {
                throw new Error('No topics received from API');
            }
        } catch (error) {
            console.error('Error loading topics from API:', error);
            console.log('Using default topics:', defaultTopics); // Debug log
            // Use default topics if API fails
            this.populateTopics(defaultTopics);
        }
    }

    populateTopics(topics) {
        console.log('Populating topics:', topics); // Debug log
        
        const topicsContainer = document.getElementById('popular-topics');
        if (!topicsContainer) {
            console.error('Topics container not found!');
            return;
        }
        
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

        console.log(`Added ${topics.length} topics to the grid`); // Debug log
    }

    selectTopic(topic, event) {
        console.log('Topic selected:', topic); // Debug log
        
        // Remove selected class from all topics
        document.querySelectorAll('.topic-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        // Add selected class to clicked topic
        event.currentTarget.classList.add('selected');
        
        // Set custom topic input
        document.getElementById('custom-topic').value = topic;
        
        this.playClickSound();
    }

    useCustomTopic() {
        const customTopic = document.getElementById('custom-topic').value.trim();
        console.log('Using custom topic:', customTopic); // Debug log
        
        if (customTopic) {
            // Clear other selections
            document.querySelectorAll('.topic-btn').forEach(btn => {
                btn.classList.remove('selected');
            });
            
            // Auto-generate quiz if custom topic is entered
            this.generateQuiz();
        } else {
            this.showNotification('PLEASE ENTER A TOPIC', 'error');
        }
    }

    async generateQuiz() {
        const topic = document.getElementById('custom-topic').value.trim();
        const difficulty = document.getElementById('difficulty').value;
        const questionCount = parseInt(document.getElementById('question-count').value);
        
        console.log('Generate quiz called with:', { topic, difficulty, questionCount }); // Debug log
        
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
            console.log('Generating quiz with:', { topic, difficulty, questionCount });
            
            const response = await fetch(`${API_BASE_URL}/api/generate-quiz`, {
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
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Quiz generation response:', data);
            
            if (data.success) {
                this.questions = data.questions;
                this.currentQuizId = data.quiz_id;
                this.startQuiz();
            } else {
                throw new Error(data.error || 'Failed to generate quiz');
            }
        } catch (error) {
            console.error('Error generating quiz:', error);
            this.showNotification('FAILED TO GENERATE QUIZ. USING FALLBACK QUESTIONS.', 'warning');
            
            // Use fallback questions
            this.useFallbackQuestions(topic, questionCount);
        } finally {
            generateBtn.style.display = 'block';
            loading.style.display = 'none';
        }
    }

    useFallbackQuestions(topic, count) {
        console.log('Using fallback questions for:', topic);
        
        // Create simple fallback questions
        this.questions = [];
        for (let i = 0; i < count; i++) {
            this.questions.push({
                id: `fallback-${i}`,
                question_text: `${topic} - Question ${i + 1}: What is the main concept?`,
                options: {
                    a: "Basic Concept A",
                    b: "Advanced Concept B", 
                    c: "Intermediate Concept C",
                    d: "Fundamental Concept D"
                },
                correct_answer: "a"
            });
        }
        
        this.currentQuizId = `fallback-${Date.now()}`;
        this.startQuiz();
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
        
        console.log('Displaying question:', question);
        
        // Create option elements
        if (question.options && typeof question.options === 'object') {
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
                    console.log('Option clicked:', key);
                    this.selectOption(question.id, key);
                });
                
                optionsContainer.appendChild(optionDiv);
            });
        }
        
        this.updateNavigation();
        this.updateProgress();
    }

    selectOption(questionId, optionKey) {
        console.log('Selecting option:', questionId, optionKey);
        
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
        
        console.log('Current answers:', this.userAnswers);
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
            const confirmed = confirm(`YOU HAVE ${unansweredQuestions.length} UNANSWERED QUESTIONS. SUBMIT ANYWAY?`);
            if (!confirmed) return;
        }

        clearInterval(this.timer);
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/submit-quiz`, {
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
                throw new Error(data.error || 'Failed to submit quiz');
            }
        } catch (error) {
            console.error('Error submitting quiz:', error);
            this.showNotification('USING LOCAL RESULTS CALCULATION', 'info');
            // Fallback to showing results even if submission fails
            this.showResults();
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
        } else {
            // Calculate basic results if no result from backend
            const score = Object.keys(this.userAnswers).reduce((acc, questionId) => {
                const question = this.questions.find(q => q.id === questionId);
                return acc + (question && this.userAnswers[questionId] === question.correct_answer ? 1 : 0);
            }, 0);
            
            const basicResult = {
                score: score,
                total: this.questions.length,
                results: this.questions.map(question => ({
                    question_text: question.question_text,
                    user_answer: this.userAnswers[question.id],
                    correct_answer: question.correct_answer,
                    options: question.options,
                    is_correct: this.userAnswers[question.id] === question.correct_answer
                }))
            };
            
            this.displayScore(basicResult);
            this.displayDetailedResults(basicResult);
        }
        
        // Show confetti for good scores
        const scorePercent = result ? (result.score / result.total) * 100 : (basicResult.score / basicResult.total) * 100;
        if (scorePercent >= 80) {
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

    async checkAPIHealth() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/health`);
            const data = await response.json();
            
            if (data.api_available) {
                console.log("✅ Gemini API is available");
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
    console.log('Initializing AI Quiz App...');
    new AIQuizApp();
});

// Add CSS for notifications
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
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