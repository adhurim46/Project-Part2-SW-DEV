const AuthService = require('../services/AuthService');
const ValidationService = require('../services/ValidationService');

class AuthController {
    async register(req, res) {
        try {
            const { username, email, password } = req.body;

            // Validate input
            const usernameValidation = ValidationService.validateUsername(username);
            if (!usernameValidation.valid) {
                return res.status(400).json({ error: usernameValidation.message });
            }

            const emailValidation = ValidationService.validateEmail(email);
            if (!emailValidation) {
                return res.status(400).json({ error: 'Invalid email format' });
            }

            const passwordValidation = ValidationService.validatePassword(password);
            if (!passwordValidation.valid) {
                return res.status(400).json({ error: passwordValidation.message });
            }

            const user = await AuthService.register(username, email, password);
            res.status(201).json({ message: 'User registered successfully', user });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async login(req, res) {
        try {
            const { username, password } = req.body;

            if (!username || !password) {
                return res.status(400).json({ error: 'Username and password are required' });
            }

            const user = await AuthService.login(username, password);
            
            // Store in session
            req.session.userId = user.id;
            req.session.username = user.username;
            req.session.role = user.role;

            res.json({ message: 'Login successful', user });
        } catch (error) {
            res.status(401).json({ error: error.message });
        }
    }

    async logout(req, res) {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({ error: 'Could not log out' });
            }
            res.json({ message: 'Logged out successfully' });
        });
    }

    async getCurrentUser(req, res) {
        try {
            const user = await AuthService.verifyUser(req.session.userId);
            res.json(user);
        } catch (error) {
            res.status(401).json({ error: error.message });
        }
    }
}

module.exports = new AuthController();

