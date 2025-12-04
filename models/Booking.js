const DatabaseConnection = require('../database/Connection');

class Booking {
    constructor(data) {
        this.id = data.id;
        this.user_id = data.user_id;
        this.space_id = data.space_id;
        this.start_time = data.start_time;
        this.end_time = data.end_time;
        this.status = data.status || 'pending';
        this.payment_intent_id = data.payment_intent_id;
        this.payment_status = data.payment_status || 'pending';
        this.amount_paid = data.amount_paid;
        this.calendar_event_id = data.calendar_event_id;
        this.created_at = data.created_at;
        this.space_name = data.space_name;
        this.location = data.location;
        this.space_type = data.space_type;
        this.user_name = data.user_name;
        this.user_email = data.user_email;
        this.space = data.space;
        this.user = data.user;
    }

    static async findById(id) {
        const db = DatabaseConnection.getInstance();
        const row = await db.get(`
            SELECT b.*, s.name as space_name, s.location, s.type as space_type,
                   u.username as user_name, u.email as user_email
            FROM bookings b
            LEFT JOIN spaces s ON b.space_id = s.id
            LEFT JOIN users u ON b.user_id = u.id
            WHERE b.id = ?
        `, [id]);
        return row ? new Booking(row) : null;
    }

    static async findByUserId(userId) {
        const db = DatabaseConnection.getInstance();
        const rows = await db.all(`
            SELECT b.*, s.name as space_name, s.location, s.type as space_type, s.price_per_hour
            FROM bookings b
            LEFT JOIN spaces s ON b.space_id = s.id
            WHERE b.user_id = ?
            ORDER BY b.start_time DESC
        `, [userId]);
        return rows.map(row => new Booking(row));
    }

    static async findAll(status = null) {
        const db = DatabaseConnection.getInstance();
        let query = `
            SELECT b.*, s.name as space_name, s.location, s.type as space_type,
                   u.username as user_name
            FROM bookings b
            LEFT JOIN spaces s ON b.space_id = s.id
            LEFT JOIN users u ON b.user_id = u.id
        `;
        const params = [];

        if (status) {
            query += ' WHERE b.status = ?';
            params.push(status);
        }

        query += ' ORDER BY b.start_time DESC';

        const rows = await db.all(query, params);
        return rows.map(row => new Booking(row));
    }

    static async create(data) {
        const db = DatabaseConnection.getInstance();
        const result = await db.run(
            `INSERT INTO bookings (user_id, space_id, start_time, end_time, status, payment_intent_id, payment_status, amount_paid, calendar_event_id) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                data.user_id, 
                data.space_id, 
                data.start_time, 
                data.end_time, 
                data.status || 'pending',
                data.payment_intent_id || null,
                data.payment_status || 'pending',
                data.amount_paid || null,
                data.calendar_event_id || null
            ]
        );
        return await Booking.findById(result.id);
    }

    static async updateStatus(id, status) {
        const db = DatabaseConnection.getInstance();
        await db.run('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);
        return await Booking.findById(id);
    }

    static async updatePaymentInfo(id, paymentInfo) {
        const db = DatabaseConnection.getInstance();
        const updates = [];
        const params = [];

        if (paymentInfo.payment_intent_id !== undefined) {
            updates.push('payment_intent_id = ?');
            params.push(paymentInfo.payment_intent_id);
        }
        if (paymentInfo.payment_status !== undefined) {
            updates.push('payment_status = ?');
            params.push(paymentInfo.payment_status);
        }
        if (paymentInfo.amount_paid !== undefined) {
            updates.push('amount_paid = ?');
            params.push(paymentInfo.amount_paid);
        }
        if (paymentInfo.status !== undefined) {
            updates.push('status = ?');
            params.push(paymentInfo.status);
        }

        if (updates.length > 0) {
            params.push(id);
            await db.run(
                `UPDATE bookings SET ${updates.join(', ')} WHERE id = ?`,
                params
            );
        }
        return await Booking.findById(id);
    }

    static async updateCalendarEvent(id, calendarEventId) {
        const db = DatabaseConnection.getInstance();
        await db.run('UPDATE bookings SET calendar_event_id = ? WHERE id = ?', [calendarEventId, id]);
        return await Booking.findById(id);
    }

    static async delete(id) {
        const db = DatabaseConnection.getInstance();
        await db.run('DELETE FROM bookings WHERE id = ?', [id]);
    }

    static async checkConflict(spaceId, startTime, endTime, excludeBookingId = null) {
        const db = DatabaseConnection.getInstance();
        let query = `
            SELECT COUNT(*) as count FROM bookings 
            WHERE space_id = ? AND status = 'confirmed'
            AND ((start_time <= ? AND end_time > ?) OR (start_time < ? AND end_time >= ?))
        `;
        const params = [spaceId, startTime, startTime, endTime, endTime];

        if (excludeBookingId) {
            query += ' AND id != ?';
            params.push(excludeBookingId);
        }

        const result = await db.get(query, params);
        return result.count > 0;
    }

    toJSON() {
        return {
            id: this.id,
            user_id: this.user_id,
            space_id: this.space_id,
            start_time: this.start_time,
            end_time: this.end_time,
            status: this.status,
            payment_intent_id: this.payment_intent_id,
            payment_status: this.payment_status,
            amount_paid: this.amount_paid,
            calendar_event_id: this.calendar_event_id,
            created_at: this.created_at,
            space_name: this.space_name,
            location: this.location,
            space_type: this.space_type,
            user_name: this.user_name,
            user_email: this.user_email
        };
    }
}

module.exports = Booking;

