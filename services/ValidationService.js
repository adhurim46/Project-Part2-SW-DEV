class ValidationService {
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    validatePassword(password) {
        if (password.length < 6) {
            return { valid: false, message: 'Password must be at least 6 characters' };
        }
        return { valid: true };
    }

    validateUsername(username) {
        if (username.length < 3) {
            return { valid: false, message: 'Username must be at least 3 characters' };
        }
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return { valid: false, message: 'Username can only contain letters, numbers, and underscores' };
        }
        return { valid: true };
    }

    validateTimeRange(startTime, endTime) {
        const start = new Date(startTime);
        const end = new Date(endTime);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return { valid: false, message: 'Invalid date format' };
        }

        if (end <= start) {
            return { valid: false, message: 'End time must be after start time' };
        }

        if (start < new Date()) {
            return { valid: false, message: 'Cannot book spaces in the past' };
        }

        return { valid: true };
    }

    validateCapacity(capacity) {
        if (capacity < 1) {
            return { valid: false, message: 'Capacity must be at least 1' };
        }
        if (capacity > 100) {
            return { valid: false, message: 'Capacity cannot exceed 100' };
        }
        return { valid: true };
    }

    validatePrice(price) {
        if (price < 0) {
            return { valid: false, message: 'Price cannot be negative' };
        }
        return { valid: true };
    }
}

module.exports = new ValidationService();

