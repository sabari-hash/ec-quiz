let currentQuiz = null;
let currentQuestionIndex = 0;
let userAnswers = {};
let quizTimer = null;
let timeRemaining = 0;

// Show user dashboard
function showUserDashboard() {
    const user = JSON.parse(localStorage.getItem('quiz_currentUser'));
    
    document.getElementById('auth-page').style.display = 'none';
    document.getElementById('user-dashboard').style.display = 'block';
    document.getElementById('admin-dashboard').style.display = 'none';
    document.getElementById('quiz-page').style.display = 'none';
    document.getElementById('user-profile').style.display = 'none';
    document.getElementById('user-quizzes').style.display = 'block';
    document.getElementById('results-page').style.display = 'none';
    
    document.getElementById('user-welcome').textContent = `Welcome, ${user.username}!`;
    loadAvailableQuizzes();
}

// Load available quizzes
function loadAvailableQuizzes() {
    const quizzes = JSON.parse(localStorage.getItem('quiz_quizzes'));
    const user = JSON.parse(localStorage.getItem('quiz_currentUser'));
    const results = JSON.parse(localStorage.getItem('quiz_results'));
    
    const container = document.getElementById('quizzes-list');
    container.innerHTML = '';
    
    quizzes.forEach(quiz => {
        // Check if user has already taken this quiz
        const hasTaken = results.some(r => r.userId === user.id && r.quizId === quiz.id);
        
        const quizCard = document.createElement('div');
        quizCard.className = 'quiz-card';
        quizCard.innerHTML = `
            <h3>${quiz.title}</h3>
            <p>${quiz.description}</p>
            <div class="quiz-meta">
                <span>Questions: ${quiz.questions.length}</span>
                <span>Time: ${quiz.timeLimit} mins</span>
            </div>
            <p>Status: ${hasTaken ? '<span style="color:green">Completed</span>' : '<span style="color:orange">Not Started</span>'}</p>
            <button onclick="startQuiz('${quiz.id}')" class="btn btn-primary" ${hasTaken ? 'disabled' : ''}>
                ${hasTaken ? 'Completed' : 'Start Quiz'}
            </button>
        `;
        container.appendChild(quizCard);
    });
}

// Start quiz
function startQuiz(quizId) {
    const quizzes = JSON.parse(localStorage.getItem('quiz_quizzes'));
    currentQuiz = quizzes.find(q => q.id === quizId);
    
    if (!currentQuiz) return;
    
    currentQuestionIndex = 0;
    userAnswers = {};
    timeRemaining = currentQuiz.timeLimit * 60; // Convert to seconds
    
    // Show quiz page
    document.getElementById('user-dashboard').style.display = 'none';
    document.getElementById('quiz-page').style.display = 'block';
    
    document.getElementById('quiz-title').textContent = currentQuiz.title;
    startTimer();
    loadQuestion();
}

// Load question
function loadQuestion() {
    const question = currentQuiz.questions[currentQuestionIndex];
    const container = document.getElementById('quiz-questions');
    
    container.innerHTML = `
        <div class="question-card">
            <div class="question-text">${currentQuestionIndex + 1}. ${question.text}</div>
            <ul class="options-list">
                ${question.options.map((option, index) => `
                    <li class="option-item ${userAnswers[currentQuestionIndex] === index ? 'selected' : ''}" 
                        onclick="selectAnswer(${index})">
                        ${String.fromCharCode(65 + index)}. ${option}
                    </li>
                `).join('')}
            </ul>
        </div>
    `;
    
    document.getElementById('question-counter').textContent = 
        `Question ${currentQuestionIndex + 1} of ${currentQuiz.questions.length}`;
}

// Select answer
function selectAnswer(answerIndex) {
    userAnswers[currentQuestionIndex] = answerIndex;
    loadQuestion();
}

// Navigation
function nextQuestion() {
    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
        currentQuestionIndex++;
        loadQuestion();
    }
}

function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        loadQuestion();
    }
}

// Timer
function startTimer() {
    updateTimerDisplay();
    
    quizTimer = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();
        
        if (timeRemaining <= 0) {
            submitQuiz();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    document.getElementById('quiz-timer').textContent = 
        `Time: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Submit quiz
function submitQuiz() {
    clearInterval(quizTimer);
    
    // Calculate score
    let score = 0;
    currentQuiz.questions.forEach((question, index) => {
        if (userAnswers[index] === question.correctAnswer) {
            score++;
        }
    });
    
    const percentage = (score / currentQuiz.questions.length) * 100;
    
    // Save result
    const user = JSON.parse(localStorage.getItem('quiz_currentUser'));
    const results = JSON.parse(localStorage.getItem('quiz_results'));
    
    results.push({
        id: Date.now(),
        userId: user.id,
        username: user.username,
        quizId: currentQuiz.id,
        quizTitle: currentQuiz.title,
        score: score,
        total: currentQuiz.questions.length,
        percentage: percentage.toFixed(2),
        answers: userAnswers,
        submittedAt: new Date().toISOString()
    });
    
    localStorage.setItem('quiz_results', JSON.stringify(results));
    
    // Show results
    showQuizResults(currentQuiz.id, score);
}

// Show quiz results
function showQuizResults(quizId, score) {
    document.getElementById('quiz-page').style.display = 'none';
    document.getElementById('results-page').style.display = 'block';
    
    const results = JSON.parse(localStorage.getItem('quiz_results'));
    const user = JSON.parse(localStorage.getItem('quiz_currentUser'));
    const quizzes = JSON.parse(localStorage.getItem('quiz_quizzes'));
    
    const quiz = quizzes.find(q => q.id === quizId);
    const result = results.find(r => r.userId === user.id && r.quizId === quizId);
    
    document.getElementById('score-display').innerHTML = `
        <div class="score-circle">
            <div>${result.percentage}%</div>
            <div>${result.score}/${result.total}</div>
        </div>
        <h3 style="text-align: center; margin: 20px 0;">${result.score === result.total ? 'Excellent!' : result.percentage >= 70 ? 'Good Job!' : 'Keep Practicing!'}</h3>
    `;
    
    // Show answer review
    const reviewContainer = document.getElementById('answers-review');
    reviewContainer.innerHTML = '<h3>Review Answers:</h3>';
    
    quiz.questions.forEach((question, index) => {
        const userAnswer = result.answers[index];
        const isCorrect = userAnswer === question.correctAnswer;
        
        reviewContainer.innerHTML += `
            <div class="question-card">
                <div class="question-text">${index + 1}. ${question.text}</div>
                <p>Your Answer: <span class="${isCorrect ? 'correct-answer' : 'wrong-answer'}">
                    ${userAnswer !== undefined ? String.fromCharCode(65 + userAnswer) : 'Not answered'}
                </span></p>
                <p>Correct Answer: <span class="correct-answer">
                    ${String.fromCharCode(65 + question.correctAnswer)}
                </span></p>
                ${!isCorrect ? `<p>Explanation: ${question.explanation || 'No explanation provided'}</p>` : ''}
            </div>
        `;
    });
}

// User profile functions
function showUserProfile() {
    const user = JSON.parse(localStorage.getItem('quiz_currentUser'));
    
    document.getElementById('user-quizzes').style.display = 'none';
    document.getElementById('user-profile').style.display = 'block';
    
    document.getElementById('profile-username').value = user.username;
    document.getElementById('profile-email').value = user.email;
}

function updateProfile() {
    const users = JSON.parse(localStorage.getItem('quiz_users'));
    const currentUser = JSON.parse(localStorage.getItem('quiz_currentUser'));
    const email = document.getElementById('profile-email').value;
    const password = document.getElementById('profile-password').value;
    
    // Update user in users array
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    users[userIndex].email = email;
    if (password) {
        users[userIndex].password = password;
    }
    
    // Update current user
    currentUser.email = email;
    if (password) {
        currentUser.password = password;
    }
    
    localStorage.setItem('quiz_users', JSON.stringify(users));
    localStorage.setItem('quiz_currentUser', JSON.stringify(currentUser));
    
    alert('Profile updated successfully!');
    showUserDashboard();
}