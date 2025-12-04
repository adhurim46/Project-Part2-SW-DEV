const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const DatabaseConnection = require('./Connection');

async function initializeDatabase() {
    const dbPath = path.join(__dirname, 'coworking.db');
    
    // Delete existing database for fresh start (only if not in use)
    if (fs.existsSync(dbPath)) {
        try {
            fs.unlinkSync(dbPath);
            console.log('Existing database deleted');
        } catch (error) {
            if (error.code === 'EBUSY') {
                console.error('ERROR: Database is currently in use. Please stop the server first.');
                console.error('Run: npm stop (or close the server) then run: npm run init-db');
                process.exit(1);
            } else {
                throw error;
            }
        }
    }

    // Create database and run schema
    const db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
            console.error('Error creating database:', err.message);
            return;
        }
        console.log('Database created successfully');
    });

    // Read and execute schema
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    
    db.exec(schema, async (err) => {
        if (err) {
            console.error('Error executing schema:', err.message);
            db.close();
        } else {
            console.log('Schema executed successfully');
            await insertSampleData(db);
            
            console.log('Sample data inserted successfully');
            console.log('\n=== Sample Login Credentials ===');
            console.log('Admin: username=admin, password=admin123');
            console.log('User: username=john_doe, password=user123');
            console.log('User: username=jane_smith, password=user123');
            console.log('==============================\n');
            
            db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err.message);
                } else {
                    console.log('Database initialization complete!');
                }
            });
        }
    });
}

async function insertSampleData(db) {
    const bcrypt = require('bcrypt');
    const saltRounds = 10;

    try {
        // Hash all passwords asynchronously
        const adminHash = await bcrypt.hash('admin123', saltRounds);
        const userHash1 = await bcrypt.hash('user123', saltRounds);
        const userHash2 = await bcrypt.hash('user123', saltRounds);
        
        const users = [
            ["admin", "admin@coworking.com", adminHash, "admin"],
            ["john_doe", "john@example.com", userHash1, "user"],
            ["jane_smith", "jane@example.com", userHash2, "user"]
        ];

        // Insert users one by one to ensure they're all inserted
        for (const user of users) {
            await new Promise((resolve, reject) => {
                db.run('INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)', user, (err) => {
                    if (err) {
                        console.error('Error inserting user:', err.message);
                        reject(err);
                    } else {
                        resolve();
                    }
                });
            });
        }
        
        console.log('Users inserted successfully');
    } catch (error) {
        console.error('Error hashing passwords or inserting users:', error);
    }

    // Insert sample spaces
    const spaces = [
        ["Private Office 1", "Quiet private office with desk and chair", "private", 1, "WiFi, Desk, Chair, Power Outlets", 25.00, "Floor 1"],
        ["Private Office 2", "Spacious private office with window view", "private", 2, "WiFi, Desk, Chairs, Power Outlets, Window", 35.00, "Floor 1"],
        ["Shared Space A", "Open shared workspace with hot-desks", "shared", 8, "WiFi, Multiple Desks, Community Area", 15.00, "Floor 2"],
        ["Meeting Room Alpha", "Conference room for 10 people", "meeting", 10, "WiFi, Projector, Whiteboard, Conference Table, Chairs", 50.00, "Floor 2"],
        ["Collaboration Hub", "Open collaboration space with couches", "shared", 12, "WiFi, Couches, Whiteboards, Coffee Area", 12.00, "Floor 3"],
        ["Meeting Room Beta", "Small meeting room for 4 people", "meeting", 4, "WiFi, Monitor, Whiteboard, Table", 30.00, "Floor 3"]
    ];

    // Insert spaces
    for (const space of spaces) {
        await new Promise((resolve, reject) => {
            db.run('INSERT INTO spaces (name, description, type, capacity, amenities, price_per_hour, location) VALUES (?, ?, ?, ?, ?, ?, ?)', 
                space, (err) => {
                    if (err) {
                        console.error('Error inserting space:', err.message);
                        reject(err);
                    } else {
                        resolve();
                    }
                });
        });
    }
    
    console.log('Spaces inserted successfully');
}

initializeDatabase();

