// Show admin dashboard
function showAdminDashboard() {
    const user = JSON.parse(localStorage.getItem('quiz_currentUser'));
    
    document.getElementById('auth-page').style.display = 'none';
    document.getElementById('user-dashboard').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'block';
    document.getElementById('quiz-page').style.display = 'none';
    document.getElementById('results-page').style.display = 'none';
    
    document.getElementById('admin-welcome').textContent = `Welcome, Admin ${user.username}!`;
    showAdminTab('manage-quizzes');
}

// Admin tab switching
function showAdminTab(tabName) {
    // Update active tab
    document.querySelectorAll('.admin-tabs .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Show selected tab
    document.querySelectorAll('.admin-tab-content').forEach(content => {
        content.style.display = 'none';
    });
    
    document.getElementById(tabName).style.display = 'block';
    
    // Load appropriate data
    if (tabName === 'manage-quizzes') {
        loadAdminQuizzes();
    } else if (tabName === 'view-results') {
        loadQuizResults();
    } else if (tabName === 'create-quiz') {
        resetQuizForm();
    }
}

// Load quizzes for admin
function loadAdminQuizzes() {
    const quizzes = JSON.parse(localStorage.getItem('quiz_quizzes'));
    const container = document.getElementById('admin-quizzes-list');
    
    container.innerHTML = '';
    
    if (quizzes.length === 0) {
        container.innerHTML = '<p>No quizzes created yet.</p>';
        return;
    }
    
    quizzes.forEach(quiz => {
        const results = JSON.parse(localStorage.getItem('quiz_results'));
        const quizResults = results.filter(r => r.quizId === quiz.id);
        const avgScore = quizResults.length > 0 ? 
            (quizResults.reduce((sum, r) => sum + parseFloat(r.percentage), 0) / quizResults.length).toFixed(2) : 0;
        
        container.innerHTML += `
            <div class="quiz-card">
                <h3>${quiz.title}</h3>
                <p>${quiz.description}</p>
                <div class="quiz-meta">
                    <span>Questions: ${quiz.questions.length}</span>
                    <span>Time: ${quiz.timeLimit} mins</span>
                    <span>Taken by: ${quizResults.length} users</span>
                    <span>Avg Score: ${avgScore}%</span>
                </div>
                <div class="button-group">
                    <button onclick="editQuiz('${quiz.id}')" class="btn btn-secondary">Edit</button>
                    <button onclick="deleteQuiz('${quiz.id}')" class="btn btn-danger">Delete</button>
                </div>
            </div>
        `;
    });
}

// Add question in quiz creation
function addQuestion() {
    const questionsList = document.getElementById('questions-list');
    const questionCount = questionsList.children.length;
    
    questionsList.innerHTML += `
        <div class="question-builder" data-index="${questionCount}">
            <h4>Question ${questionCount + 1}</h4>
            <div class="form-group">
                <input type="text" class="question-text-input" placeholder="Enter question text">
            </div>
            <div class="form-group">
                <h5>Options</h5>
                <div class="options-container">
                    <div class="option-builder">
                        <input type="radio" name="correct-${questionCount}" value="0" checked>
                        <input type="text" class="option-input" placeholder="Option A">
                    </div>
                    <div class="option-builder">
                        <input type="radio" name="correct-${questionCount}" value="1">
                        <input type="text" class="option-input" placeholder="Option B">
                    </div>
                    <div class="option-builder">
                        <input type="radio" name="correct-${questionCount}" value="2">
                        <input type="text" class="option-input" placeholder="Option C">
                    </div>
                    <div class="option-builder">
                        <input type="radio" name="correct-${questionCount}" value="3">
                        <input type="text" class="option-input" placeholder="Option D">
                    </div>
                </div>
            </div>
            <div class="form-group">
                <input type="text" class="explanation-input" placeholder="Explanation (optional)">
            </div>
            <button onclick="removeQuestion(${questionCount})" class="btn btn-danger">Remove Question</button>
        </div>
    `;
}

// Remove question
function removeQuestion(index) {
    const questionDiv = document.querySelector(`[data-index="${index}"]`);
    if (questionDiv) {
        questionDiv.remove();
        // Update indices
        const questions = document.querySelectorAll('.question-builder');
        questions.forEach((q, i) => {
            q.setAttribute('data-index', i);
            q.querySelector('h4').textContent = `Question ${i + 1}`;
            // Update radio button names
            q.querySelectorAll('input[type="radio"]').forEach(radio => {
                radio.name = `correct-${i}`;
            });
        });
    }
}

// Save quiz
function saveQuiz() {
    const title = document.getElementById('quiz-title-input').value;
    const description = document.getElementById('quiz-description').value;
    const timeLimit = parseInt(document.getElementById('quiz-time-limit').value);
    
    if (!title || !description || !timeLimit) {
        alert('Please fill all required fields!');
        return;
    }
    
    const questionDivs = document.querySelectorAll('.question-builder');
    if (questionDivs.length === 0) {
        alert('Please add at least one question!');
        return;
    }
    
    const questions = [];
    
    questionDivs.forEach((div, index) => {
        const questionText = div.querySelector('.question-text-input').value;
        const options = Array.from(div.querySelectorAll('.option-input')).map(input => input.value);
        const correctAnswer = parseInt(div.querySelector('input[type="radio"]:checked').value);
        const explanation = div.querySelector('.explanation-input').value;
        
        // Validate question
        if (!questionText || options.some(opt => !opt)) {
            alert(`Please fill all fields for Question ${index + 1}`);
            return;
        }
        
        questions.push({
            id: Date.now() + index,
            text: questionText,
            options: options,
            correctAnswer: correctAnswer,
            explanation: explanation
        });
    });
    
    const quizzes = JSON.parse(localStorage.getItem('quiz_quizzes'));
    
    quizzes.push({
        id: Date.now().toString(),
        title: title,
        description: description,
        timeLimit: timeLimit,
        questions: questions,
        createdAt: new Date().toISOString(),
        createdBy: JSON.parse(localStorage.getItem('quiz_currentUser')).username
    });
    
    localStorage.setItem('quiz_quizzes', JSON.stringify(quizzes));
    
    alert('Quiz created successfully!');
    showAdminTab('manage-quizzes');
}

// Reset quiz form
function resetQuizForm() {
    document.getElementById('quiz-title-input').value = '';
    document.getElementById('quiz-description').value = '';
    document.getElementById('quiz-time-limit').value = '30';
    document.getElementById('questions-list').innerHTML = '';
}

// Edit quiz
function editQuiz(quizId) {
    // Implementation for editing quiz
    alert('Edit functionality to be implemented');
}

// Delete quiz
function deleteQuiz(quizId) {
    if (confirm('Are you sure you want to delete this quiz?')) {
        const quizzes = JSON.parse(localStorage.getItem('quiz_quizzes'));
        const filteredQuizzes = quizzes.filter(q => q.id !== quizId);
        localStorage.setItem('quiz_quizzes', JSON.stringify(filteredQuizzes));
        
        // Also remove related results
        const results = JSON.parse(localStorage.getItem('quiz_results'));
        const filteredResults = results.filter(r => r.quizId !== quizId);
        localStorage.setItem('quiz_results', JSON.stringify(filteredResults));
        
        loadAdminQuizzes();
    }
}

// Load quiz results for admin
function loadQuizResults() {
    const results = JSON.parse(localStorage.getItem('quiz_results'));
    const container = document.getElementById('results-container');
    
    container.innerHTML = '';
    
    if (results.length === 0) {
        container.innerHTML = '<p>No results available.</p>';
        return;
    }
    
    // Group by quiz
    const quizzes = JSON.parse(localStorage.getItem('quiz_quizzes'));
    
    quizzes.forEach(quiz => {
        const quizResults = results.filter(r => r.quizId === quiz.id);
        
        if (quizResults.length > 0) {
            container.innerHTML += `
                <div class="quiz-card">
                    <h3>${quiz.title}</h3>
                    <p>Total attempts: ${quizResults.length}</p>
                    <div style="overflow-x: auto;">
                        <table style="width: 100%; margin-top: 10px; border-collapse: collapse;">
                            <thead>
                                <tr style="background: #f8f9fa;">
                                    <th style="padding: 10px; text-align: left;">User</th>
                                    <th style="padding: 10px; text-align: left;">Score</th>
                                    <th style="padding: 10px; text-align: left;">Percentage</th>
                                    <th style="padding: 10px; text-align: left;">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${quizResults.map(result => `
                                    <tr style="border-bottom: 1px solid #eee;">
                                        <td style="padding: 10px;">${result.username}</td>
                                        <td style="padding: 10px;">${result.score}/${result.total}</td>
                                        <td style="padding: 10px;">${result.percentage}%</td>
                                        <td style="padding: 10px;">${new Date(result.submittedAt).toLocaleDateString()}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        }
    });
}