const DatabaseConnection = require('../database/Connection');

class User {
    constructor(data) {
        this.id = data.id;
        this.username = data.username;
        this.email = data.email;
        this.password = data.password;
        this.role = data.role || 'user';
        this.created_at = data.created_at;
    }

    static async findByUsername(username) {
        const db = DatabaseConnection.getInstance();
        const row = await db.get('SELECT * FROM users WHERE username = ?', [username]);
        return row ? new User(row) : null;
    }

    static async findById(id) {
        const db = DatabaseConnection.getInstance();
        const row = await db.get('SELECT * FROM users WHERE id = ?', [id]);
        return row ? new User(row) : null;
    }

    static async findByEmail(email) {
        const db = DatabaseConnection.getInstance();
        const row = await db.get('SELECT * FROM users WHERE email = ?', [email]);
        return row ? new User(row) : null;
    }

    static async create(data) {
        const db = DatabaseConnection.getInstance();
        const result = await db.run(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            [data.username, data.email, data.password, data.role || 'user']
        );
        return { id: result.id, ...data };
    }

    static async findAll() {
        const db = DatabaseConnection.getInstance();
        const rows = await db.all('SELECT id, username, email, role, created_at FROM users');
        return rows;
    }

    toJSON() {
        return {
            id: this.id,
            username: this.username,
            email: this.email,
            role: this.role,
            created_at: this.created_at
        };
    }
}

module.exports = User;

