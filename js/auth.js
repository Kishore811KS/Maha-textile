// Register new user
function registerUser() {
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    // Validate form
    if (!name || !email || !password || !confirmPassword) {
        alert('Please fill all fields');
        return;
    }
    
    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }
    
    // Check if user already exists (in a real app, this would be a server check)
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const existingUser = users.find(user => user.email === email);
    
    if (existingUser) {
        alert('User already exists with this email');
        return;
    }
    
    // Create new user (in a real app, password would be hashed)
    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
        favorites: [],
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Log the user in
    localStorage.setItem('token', 'sample-token');
    localStorage.setItem('user', JSON.stringify({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
    }));
    
    // Redirect to home page or intended page
    const redirect = new URLSearchParams(window.location.search).get('redirect');
    window.location.href = redirect || 'index.html';
}

// Login user
function loginUser() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    // Validate form
    if (!email || !password) {
        alert('Please fill all fields');
        return;
    }
    
    // Check user credentials (in a real app, this would be a server check)
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(user => user.email === email && user.password === password);
    
    if (!user) {
        alert('Invalid email or password');
        return;
    }
    
    // Log the user in
    localStorage.setItem('token', 'sample-token');
    localStorage.setItem('user', JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
    }));
    
    // Redirect to home page or intended page
    const redirect = new URLSearchParams(window.location.search).get('redirect');
    window.location.href = redirect || 'index.html';
}

// Logout user
function logoutUser() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Initialize auth forms
document.addEventListener('DOMContentLoaded', () => {
    // Registration form
    if (document.getElementById('register-form')) {
        document.getElementById('register-form').addEventListener('submit', (e) => {
            e.preventDefault();
            registerUser();
        });
    }
    
    // Login form
    if (document.getElementById('login-form')) {
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            loginUser();
        });
    }
    
    // Logout button
    if (document.getElementById('logout-btn')) {
        document.getElementById('logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            logoutUser();
        });
    }
});