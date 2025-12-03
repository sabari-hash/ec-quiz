// Initialize localStorage data structure
function initializeStorage() {
    if (!localStorage.getItem('quiz_users')) {
        localStorage.setItem('quiz_users', JSON.stringify([]));
    }
    if (!localStorage.getItem('quiz_quizzes')) {
        localStorage.setItem('quiz_quizzes', JSON.stringify([]));
    }
    if (!localStorage.getItem('quiz_results')) {
        localStorage.setItem('quiz_results', JSON.stringify([]));
    }
    if (!localStorage.getItem('quiz_currentUser')) {
        localStorage.setItem('quiz_currentUser', JSON.stringify(null));
    }
}

// Check if user is logged in
function checkAuth() {
    const user = JSON.parse(localStorage.getItem('quiz_currentUser'));
    if (user) {
        if (user.role === 'admin') {
            showAdminDashboard();
        } else {
            showUserDashboard();
        }
    }
}

// Login function
function login() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const role = document.getElementById('login-role').value;
    
    const users = JSON.parse(localStorage.getItem('quiz_users'));
    const user = users.find(u => u.username === username && u.password === password && u.role === role);
    
    if (user) {
        localStorage.setItem('quiz_currentUser', JSON.stringify(user));
        if (role === 'admin') {
            showAdminDashboard();
        } else {
            showUserDashboard();
        }
    } else {
        alert('Invalid credentials or role!');
    }
}

// Signup function
function signup() {
    const username = document.getElementById('signup-username').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;
    const role = document.getElementById('signup-role').value;
    
    if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('quiz_users'));
    
    if (users.some(u => u.username === username)) {
        alert('Username already exists!');
        return;
    }
    
    const newUser = {
        id: Date.now(),
        username,
        email,
        password,
        role,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('quiz_users', JSON.stringify(users));
    localStorage.setItem('quiz_currentUser', JSON.stringify(newUser));
    
    alert('Account created successfully!');
    if (role === 'admin') {
        showAdminDashboard();
    } else {
        showUserDashboard();
    }
}

// Logout function
function logout() {
    localStorage.removeItem('quiz_currentUser');
    showAuthPage();
}

// Show auth page
function showAuthPage() {
    document.getElementById('auth-page').style.display = 'block';
    document.getElementById('user-dashboard').style.display = 'none';
    document.getElementById('admin-dashboard').style.display = 'none';
    document.getElementById('quiz-page').style.display = 'none';
    document.getElementById('results-page').style.display = 'none';
}

// Tab switching for auth forms
document.addEventListener('DOMContentLoaded', function() {
    initializeStorage();
    checkAuth();
    
    // Auth tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            
            // Update active tab
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Show selected form
            document.getElementById('login-form').style.display = tab === 'login' ? 'block' : 'none';
            document.getElementById('signup-form').style.display = tab === 'signup' ? 'block' : 'none';
        });
    });
});