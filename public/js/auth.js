// Authentication functions
(function() {
    'use strict';
    
    // Wait for both DOM and fetchAPI to be available
    function initAuth() {
        // Check if fetchAPI is available
        if (typeof fetchAPI === 'undefined') {
            console.error('fetchAPI is not defined. Make sure app.js is loaded first.');
            return;
        }
        
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm && !loginForm.dataset.listenerAttached) {
            loginForm.dataset.listenerAttached = 'true';
            
            loginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                
                const usernameInput = loginForm.querySelector('#username');
                const passwordInput = loginForm.querySelector('#password');
                const errorMessage = document.getElementById('errorMessage');
                
                if (!usernameInput || !passwordInput) {
                    console.error('Form inputs not found');
                    return false;
                }
                
                const username = usernameInput.value.trim();
                const password = passwordInput.value;
                
                // Hide previous error
                if (errorMessage) {
                    errorMessage.style.display = 'none';
                }
                
                // Basic validation
                if (!username || !password) {
                    if (errorMessage) {
                        errorMessage.textContent = 'Please enter both username and password';
                        errorMessage.style.display = 'block';
                    }
                    return false;
                }

                // Disable submit button to prevent double submission
                const submitBtn = loginForm.querySelector('button[type="submit"]');
                const originalBtnText = submitBtn ? submitBtn.textContent : 'Login';
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Logging in...';
                }

                fetchAPI('/auth/login', {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username, password })
                })
                .then(result => {
                    // Success - redirect to dashboard
                    window.location.href = '/dashboard.html';
                })
                .catch(error => {
                    console.error('Login error:', error);
                    if (errorMessage) {
                        errorMessage.textContent = error.message || 'Login failed. Please check your credentials and try again.';
                        errorMessage.style.display = 'block';
                    }
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = originalBtnText;
                    }
                });
                
                return false;
            });
        }
        
        // Register form
        const registerForm = document.getElementById('registerForm');
        if (registerForm && !registerForm.dataset.listenerAttached) {
            registerForm.dataset.listenerAttached = 'true';
            
            registerForm.addEventListener('submit', function(e) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                
                const usernameInput = registerForm.querySelector('#username');
                const emailInput = registerForm.querySelector('#email');
                const passwordInput = registerForm.querySelector('#password');
                const confirmPasswordInput = registerForm.querySelector('#confirmPassword');
                
                if (!usernameInput || !emailInput || !passwordInput || !confirmPasswordInput) {
                    console.error('Form inputs not found');
                    return false;
                }
                
                const username = usernameInput.value.trim();
                const email = emailInput.value.trim();
                const password = passwordInput.value;
                const confirmPassword = confirmPasswordInput.value;
                const errorMessage = document.getElementById('errorMessage');
                const successMessage = document.getElementById('successMessage');

                // Hide previous messages
                if (errorMessage) errorMessage.style.display = 'none';
                if (successMessage) successMessage.style.display = 'none';

                // Client-side validation
                if (password !== confirmPassword) {
                    if (errorMessage) {
                        errorMessage.textContent = 'Passwords do not match';
                        errorMessage.style.display = 'block';
                    }
                    return false;
                }

                if (password.length < 6) {
                    if (errorMessage) {
                        errorMessage.textContent = 'Password must be at least 6 characters';
                        errorMessage.style.display = 'block';
                    }
                    return false;
                }

                // Disable submit button
                const submitBtn = registerForm.querySelector('button[type="submit"]');
                const originalBtnText = submitBtn ? submitBtn.textContent : 'Register';
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Registering...';
                }

                fetchAPI('/auth/register', {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username, email, password })
                })
                .then(result => {
                    if (successMessage) {
                        successMessage.textContent = 'Registration successful! Redirecting to login...';
                        successMessage.style.display = 'block';
                    }
                    
                    // Redirect to login after 2 seconds
                    setTimeout(() => {
                        window.location.href = '/login.html';
                    }, 2000);
                })
                .catch(error => {
                    console.error('Registration error:', error);
                    if (errorMessage) {
                        errorMessage.textContent = error.message || 'Registration failed. Please try again.';
                        errorMessage.style.display = 'block';
                    }
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = originalBtnText;
                    }
                });
                
                return false;
            });
        }

        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function() {
                fetchAPI('/auth/logout', { method: 'POST', credentials: 'include' })
                .then(() => {
                    window.location.href = '/index.html';
                })
                .catch(error => {
                    console.error('Logout failed:', error);
                });
            });
        }

        // Update username in dashboard
        const usernameSpan = document.getElementById('username');
        if (usernameSpan) {
            fetchAPI('/auth/me', { credentials: 'include' })
            .then(user => {
                usernameSpan.textContent = user.username || 'User';
            })
            .catch(error => {
                console.error('Failed to get user:', error);
                // Don't redirect if we're already on login page
                if (!window.location.pathname.includes('login')) {
                    window.location.href = '/login.html';
                }
            });
        }
    }
    
    // Try to initialize immediately if DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAuth);
    } else {
        // DOM is already ready, but wait a bit for app.js to load
        setTimeout(initAuth, 100);
    }
})();

