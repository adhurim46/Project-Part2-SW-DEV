/**
 * Script to reset user passwords in the database
 * Run: node database/reset-passwords.js
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');
const fs = require('fs');

const dbPath = path.join(__dirname, 'coworking.db');

if (!fs.existsSync(dbPath)) {
    console.error('Database file not found. Please run: npm run init-db');
    process.exit(1);
}

console.log('Opening database...');
const db = new sqlite3.Database(dbPath);

const saltRounds = 10;

async function resetPasswords() {
    try {
        // Hash passwords
        console.log('Hashing passwords...');
        const adminHash = await bcrypt.hash('admin123', saltRounds);
        const userHash = await bcrypt.hash('user123', saltRounds);

        // Update admin password
        await new Promise((resolve, reject) => {
            db.run(
                'UPDATE users SET password = ? WHERE username = ?',
                [adminHash, 'admin'],
                function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        if (this.changes > 0) {
                            console.log('✓ Admin password reset (admin / admin123)');
                        } else {
                            console.log('⚠ Admin user not found - creating...');
                            // Create admin user if doesn't exist
                            db.run(
                                'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
                                ['admin', 'admin@coworking.com', adminHash, 'admin'],
                                function(insertErr) {
                                    if (insertErr) {
                                        console.error('Error creating admin:', insertErr.message);
                                    } else {
                                        console.log('✓ Admin user created');
                                    }
                                    resolve();
                                }
                            );
                            return;
                        }
                        resolve();
                    }
                }
            );
        });

        // Update john_doe password
        await new Promise((resolve, reject) => {
            db.run(
                'UPDATE users SET password = ? WHERE username = ?',
                [userHash, 'john_doe'],
                function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        if (this.changes > 0) {
                            console.log('✓ john_doe password reset (john_doe / user123)');
                        } else {
                            console.log('⚠ john_doe user not found - creating...');
                            db.run(
                                'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
                                ['john_doe', 'john@example.com', userHash, 'user'],
                                function(insertErr) {
                                    if (insertErr) {
                                        console.error('Error creating john_doe:', insertErr.message);
                                    } else {
                                        console.log('✓ john_doe user created');
                                    }
                                    resolve();
                                }
                            );
                            return;
                        }
                        resolve();
                    }
                }
            );
        });

        // Update jane_smith password
        await new Promise((resolve, reject) => {
            db.run(
                'UPDATE users SET password = ? WHERE username = ?',
                [userHash, 'jane_smith'],
                function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        if (this.changes > 0) {
                            console.log('✓ jane_smith password reset (jane_smith / user123)');
                        } else {
                            console.log('⚠ jane_smith user not found - creating...');
                            db.run(
                                'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
                                ['jane_smith', 'jane@example.com', userHash, 'user'],
                                function(insertErr) {
                                    if (insertErr) {
                                        console.error('Error creating jane_smith:', insertErr.message);
                                    } else {
                                        console.log('✓ jane_smith user created');
                                    }
                                    resolve();
                                }
                            );
                            return;
                        }
                        resolve();
                    }
                }
            );
        });

        console.log('\n=== Updated Credentials ===');
        console.log('Admin: username=admin, password=admin123');
        console.log('User: username=john_doe, password=user123');
        console.log('User: username=jane_smith, password=user123');
        console.log('===========================\n');
        console.log('You can now login with these credentials!');

    } catch (error) {
        console.error('Error resetting passwords:', error);
    } finally {
        db.close((err) => {
            if (err) {
                console.error('Error closing database:', err.message);
            } else {
                console.log('Database closed');
            }
            process.exit(0);
        });
    }
}

// Wait a moment for database to be ready, then run
setTimeout(() => {
    resetPasswords();
}, 100);
