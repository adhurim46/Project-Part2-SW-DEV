// Utility functions
const API_BASE = 'http://localhost:3000/api';

async function fetchAPI(url, options = {}) {
    try {
        const response = await fetch(`${API_BASE}${url}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }
        
        return data;
    } catch (error) {
        // If it's already an Error object, re-throw it
        if (error instanceof Error) {
            throw error;
        }
        // Otherwise, wrap it in an Error
        throw new Error(error.message || 'Network error occurred');
    }
}

// Check authentication
async function checkAuth() {
    try {
        const user = await fetchAPI('/auth/me', { credentials: 'include' });
        return user;
    } catch (error) {
        return null;
    }
}

// Initialize app - delay to avoid interfering with form submission
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit before checking auth to let form handlers attach first
    setTimeout(() => {
        const currentPath = window.location.pathname;
        const isLoginPage = currentPath.includes('login') || currentPath === '/login';
        const isRegisterPage = currentPath.includes('register') || currentPath === '/register';
        const isAuthPage = isLoginPage || isRegisterPage || currentPath === '/';
        
        if (isAuthPage) {
            // If on login/register page and already logged in, redirect to dashboard
            checkAuth().then(user => {
                if (user) {
                    window.location.href = '/dashboard.html';
                }
            }).catch(() => {
                // Silently fail - user is not logged in, which is fine for login/register pages
            });
        } else {
            // Check if user is logged in for protected pages
            checkAuth().then(user => {
                if (!user) {
                    window.location.href = '/login.html';
                }
            }).catch(() => {
                // If check fails, redirect to login
                window.location.href = '/login.html';
            });
        }
    }, 500);
});

