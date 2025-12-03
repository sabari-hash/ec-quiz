// Initialize sample data if empty
function initializeSampleData() {
    const quizzes = JSON.parse(localStorage.getItem('quiz_quizzes'));
    if (quizzes.length === 0) {
        const sampleQuizzes = [
            {
                id: '1',
                title: 'JavaScript Basics',
                description: 'Test your knowledge of fundamental JavaScript concepts',
                timeLimit: 10,
                questions: [
                    {
                        id: 1,
                        text: 'Which company developed JavaScript?',
                        options: ['Microsoft', 'Netscape', 'Google', 'Oracle'],
                        correctAnswer: 1,
                        explanation: 'JavaScript was created by Netscape in 1995'
                    },
                    {
                        id: 2,
                        text: 'What does DOM stand for?',
                        options: ['Document Object Model', 'Data Object Model', 'Digital Output Module', 'Display Object Management'],
                        correctAnswer: 0,
                        explanation: 'DOM stands for Document Object Model'
                    },
                    {
                        id: 3,
                        text: 'Which keyword is used to declare a variable in JavaScript?',
                        options: ['var', 'let', 'const', 'All of the above'],
                        correctAnswer: 3,
                        explanation: 'JavaScript supports var, let, and const for variable declaration'
                    }
                ],
                createdAt: new Date().toISOString(),
                createdBy: 'system'
            },
            {
                id: '2',
                title: 'HTML & CSS Fundamentals',
                description: 'Basic concepts of web development with HTML and CSS',
                timeLimit: 15,
                questions: [
                    {
                        id: 1,
                        text: 'What does HTML stand for?',
                        options: [
                            'Hyper Text Markup Language',
                            'High Tech Modern Language',
                            'Hyper Transfer Markup Language',
                            'Home Tool Markup Language'
                        ],
                        correctAnswer: 0,
                        explanation: 'HTML stands for Hyper Text Markup Language'
                    },
                    {
                        id: 2,
                        text: 'Which property is used to change the text color in CSS?',
                        options: ['text-color', 'font-color', 'color', 'text-style'],
                        correctAnswer: 2,
                        explanation: 'The "color" property is used to change text color in CSS'
                    }
                ],
                createdAt: new Date().toISOString(),
                createdBy: 'system'
            }
        ];
        
        localStorage.setItem('quiz_quizzes', JSON.stringify(sampleQuizzes));
    }
}

// Add admin user if not exists
function addDefaultAdmin() {
    const users = JSON.parse(localStorage.getItem('quiz_users'));
    const adminExists = users.some(u => u.username === 'admin');
    
    if (!adminExists) {
        users.push({
            id: 1,
            username: 'admin',
            email: 'admin@quizapp.com',
            password: 'admin123',
            role: 'admin',
            createdAt: new Date().toISOString()
        });
        
        localStorage.setItem('quiz_users', JSON.stringify(users));
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeStorage();
    initializeSampleData();
    addDefaultAdmin();
    
    // Show login page by default
    showAuthPage();
    
    console.log('Quiz Application Initialized!');
    console.log('Default Admin: username: admin, password: admin123');
});