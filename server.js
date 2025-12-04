require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Enhanced session configuration with security improvements
app.use(session({
    secret: process.env.SESSION_SECRET || 'coworking-space-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    name: 'sessionId', // Don't use default 'connect.sid'
    cookie: { 
        secure: process.env.NODE_ENV === 'production', // HTTPS only in production
        httpOnly: true, // Prevent XSS attacks
        maxAge: 2 * 60 * 60 * 1000, // 2 hours (reduced from 24 hours)
        sameSite: 'strict' // CSRF protection
    },
    rolling: true // Reset expiration on activity
}));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/spaces', require('./routes/spaces'));
app.use('/api/users', require('./routes/users'));

// Stripe publishable key endpoint (for frontend)
app.get('/api/config/stripe-key', (req, res) => {
    res.json({
        publishable_key: process.env.STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder'
    });
});

// Helper function to inject Stripe key into HTML
function injectStripeKey(html) {
    const stripeKey = process.env.STRIPE_PUBLISHABLE_KEY || '';
    return html.replace('{{STRIPE_PUBLISHABLE_KEY}}', stripeKey);
}

// Serve frontend pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'dashboard.html'));
});

app.get('/dashboard.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'dashboard.html'));
});

app.get('/spaces', (req, res) => {
    const fs = require('fs');
    const htmlPath = path.join(__dirname, 'views', 'spaces.html');
    let html = fs.readFileSync(htmlPath, 'utf8');
    html = injectStripeKey(html);
    res.send(html);
});

app.get('/spaces.html', (req, res) => {
    const fs = require('fs');
    const htmlPath = path.join(__dirname, 'views', 'spaces.html');
    let html = fs.readFileSync(htmlPath, 'utf8');
    html = injectStripeKey(html);
    res.send(html);
});

app.get('/bookings', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'bookings.html'));
});

app.get('/bookings.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'bookings.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'register.html'));
});

app.get('/register.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'register.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Database initialized at ${path.join(__dirname, 'database', 'coworking.db')}`);
});

