const bcrypt = require('bcrypt');
const User = require('../models/User');

class AuthService {
    async hashPassword(password) {
        const saltRounds = 10;
        return await bcrypt.hash(password, saltRounds);
    }

    async comparePassword(password, hash) {
        return await bcrypt.compare(password, hash);
    }

    async register(username, email, password, role = 'user') {
        // Check if user already exists
        const existingUser = await User.findByUsername(username);
        if (existingUser) {
            throw new Error('Username already exists');
        }

        const existingEmail = await User.findByEmail(email);
        if (existingEmail) {
            throw new Error('Email already exists');
        }

        // Hash password
        const hashedPassword = await this.hashPassword(password);

        // Create user
        const userData = {
            username,
            email,
            password: hashedPassword,
            role
        };

        return await User.create(userData);
    }

    async login(username, password) {
        // Find user
        const user = await User.findByUsername(username);
        if (!user) {
            throw new Error('Invalid username or password');
        }

        // Verify password
        const isValid = await this.comparePassword(password, user.password);
        if (!isValid) {
            console.error(`Password mismatch for user: ${username}`);
            throw new Error('Invalid username or password');
        }

        return {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role
        };
    }

    async verifyUser(userId) {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error('User not found');
        }
        return user.toJSON();
    }
}

module.exports = new AuthService();

