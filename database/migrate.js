/**
 * Database Migration Script
 * Updates existing database schema to include payment and calendar fields
 */
const DatabaseConnection = require('./Connection');

async function migrate() {
    const db = DatabaseConnection.getInstance();

    try {
        console.log('Starting database migration...');

        // Check if new columns exist
        const tableInfo = await db.all("PRAGMA table_info(bookings)");
        const columns = tableInfo.map(col => col.name);

        // Add payment_intent_id if it doesn't exist
        if (!columns.includes('payment_intent_id')) {
            await db.run('ALTER TABLE bookings ADD COLUMN payment_intent_id VARCHAR(255)');
            console.log('✓ Added payment_intent_id column');
        }

        // Add payment_status if it doesn't exist
        if (!columns.includes('payment_status')) {
            await db.run('ALTER TABLE bookings ADD COLUMN payment_status VARCHAR(50) DEFAULT "pending"');
            console.log('✓ Added payment_status column');
        }

        // Add amount_paid if it doesn't exist
        if (!columns.includes('amount_paid')) {
            await db.run('ALTER TABLE bookings ADD COLUMN amount_paid DECIMAL(10, 2)');
            console.log('✓ Added amount_paid column');
        }

        // Add calendar_event_id if it doesn't exist
        if (!columns.includes('calendar_event_id')) {
            await db.run('ALTER TABLE bookings ADD COLUMN calendar_event_id VARCHAR(255)');
            console.log('✓ Added calendar_event_id column');
        }

        // Create new indexes if they don't exist
        try {
            await db.run('CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status)');
            console.log('✓ Created index on bookings.status');
        } catch (e) {
            // Index might already exist
        }

        try {
            await db.run('CREATE INDEX IF NOT EXISTS idx_bookings_payment ON bookings(payment_intent_id)');
            console.log('✓ Created index on bookings.payment_intent_id');
        } catch (e) {
            // Index might already exist
        }

        try {
            await db.run('CREATE INDEX IF NOT EXISTS idx_spaces_type ON spaces(type)');
            console.log('✓ Created index on spaces.type');
        } catch (e) {
            // Index might already exist
        }

        try {
            await db.run('CREATE INDEX IF NOT EXISTS idx_spaces_active ON spaces(is_active)');
            console.log('✓ Created index on spaces.is_active');
        } catch (e) {
            // Index might already exist
        }

        console.log('✓ Database migration completed successfully!');
    } catch (error) {
        console.error('Migration error:', error);
        throw error;
    }
}

// Run migration if called directly
if (require.main === module) {
    migrate()
        .then(() => {
            console.log('Migration script completed');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Migration failed:', error);
            process.exit(1);
        });
}

module.exports = { migrate };

