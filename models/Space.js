const DatabaseConnection = require('../database/Connection');

class Space {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.description = data.description;
        this.type = data.type;
        this.capacity = data.capacity;
        this.amenities = data.amenities;
        this.price_per_hour = data.price_per_hour;
        this.location = data.location;
        this.is_active = data.is_active !== undefined ? data.is_active : 1;
        this.created_at = data.created_at;
    }

    static async findById(id) {
        const db = DatabaseConnection.getInstance();
        const row = await db.get('SELECT * FROM spaces WHERE id = ?', [id]);
        return row ? new Space(row) : null;
    }

    static async findAll(filters = {}) {
        const db = DatabaseConnection.getInstance();
        let query = 'SELECT * FROM spaces WHERE is_active = 1';
        const params = [];

        if (filters.type) {
            query += ' AND type = ?';
            params.push(filters.type);
        }

        if (filters.minCapacity) {
            query += ' AND capacity >= ?';
            params.push(filters.minCapacity);
        }

        query += ' ORDER BY created_at DESC';

        const rows = await db.all(query, params);
        return rows.map(row => new Space(row));
    }

    static async create(data) {
        const db = DatabaseConnection.getInstance();
        const result = await db.run(
            'INSERT INTO spaces (name, description, type, capacity, amenities, price_per_hour, location) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [data.name, data.description, data.type, data.capacity, data.amenities, data.price_per_hour, data.location]
        );
        return new Space({ id: result.id, ...data, is_active: 1 });
    }

    static async update(id, data) {
        const db = DatabaseConnection.getInstance();
        await db.run(
            'UPDATE spaces SET name = ?, description = ?, type = ?, capacity = ?, amenities = ?, price_per_hour = ?, location = ? WHERE id = ?',
            [data.name, data.description, data.type, data.capacity, data.amenities, data.price_per_hour, data.location, id]
        );
        return await Space.findById(id);
    }

    static async delete(id) {
        const db = DatabaseConnection.getInstance();
        await db.run('UPDATE spaces SET is_active = 0 WHERE id = ?', [id]);
    }

    static async getAvailableSpaces(startTime, endTime) {
        const db = DatabaseConnection.getInstance();
        const query = `
            SELECT s.* FROM spaces s
            WHERE s.is_active = 1
            AND s.id NOT IN (
                SELECT space_id FROM bookings 
                WHERE status = 'confirmed'
                AND (
                    (start_time <= ? AND end_time > ?)
                    OR (start_time < ? AND end_time >= ?)
                )
            )
        `;
        const rows = await db.all(query, [startTime, startTime, endTime, endTime]);
        return rows.map(row => new Space(row));
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            type: this.type,
            capacity: this.capacity,
            amenities: this.amenities,
            price_per_hour: this.price_per_hour,
            location: this.location,
            created_at: this.created_at
        };
    }
}

module.exports = Space;

