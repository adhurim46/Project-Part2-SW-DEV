# Installation and Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

## Step-by-Step Installation

### 1. Install Dependencies
```bash
npm install
```

This will install all required packages:
- `express` - Web framework
- `sqlite3` - Database
- `bcrypt` - Password hashing
- `express-session` - Session management
- `cookie-parser` - Cookie parser middleware

### 2. Initialize Database
```bash
npm run init-db
```

This will:
- Create a new SQLite database file
- Run the schema to create tables
- Insert sample data (users and spaces)

### 3. Start the Server
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

The server will start at `http://localhost:3000`

### 4. Access the Application

Open your browser and navigate to:
- `http://localhost:3000` - Landing page
- `http://localhost:3000/login.html` - Login page

## Test Credentials

After initializing the database, you can use these credentials:

### Admin User:
- **Username**: `admin`
- **Password**: `admin123`

### Regular Users:
- **Username**: `john_doe`
- **Password**: `user123`

- **Username**: `jane_smith`
- **Password**: `user123`

## Project Structure

```
├── server.js              # Main server file
├── package.json           # Project dependencies
├── database/
│   ├── Connection.js      # Database singleton
│   ├── schema.sql        # Database schema
│   └── init.js           # Database initialization
├── models/               # Data models
├── controllers/          # Request handlers
├── services/             # Business logic
├── routes/               # API routes
├── views/                # Frontend pages
├── public/               # Static files (CSS, JS)
└── docs/                 # Documentation
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Spaces
- `GET /api/spaces` - Get all spaces
- `GET /api/spaces/:id` - Get space by ID
- `GET /api/spaces/available` - Get available spaces
- `POST /api/spaces` - Create new space (admin only)
- `PUT /api/spaces/:id` - Update space (admin only)
- `DELETE /api/spaces/:id` - Delete space (admin only)

### Bookings
- `POST /api/bookings` - Create new booking
- `GET /api/bookings/my` - Get user's bookings
- `GET /api/bookings/all` - Get all bookings (admin only)
- `PUT /api/bookings/:id/cancel` - Cancel booking
- `GET /api/bookings/:id` - Get booking by ID

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, change the port in `server.js`:
```javascript
const PORT = 3001; // Change to available port
```

### Database Connection Error
Make sure the `database/` directory exists and run:
```bash
npm run init-db
```

### Module Not Found Error
Delete `node_modules` and reinstall:
```bash
rm -rf node_modules
npm install
```

## Development Tips

1. **Check Logs**: Server logs will show errors and database operations
2. **Database File**: The SQLite database is at `database/coworking.db`
3. **Session Storage**: Sessions are stored in memory (in production, use Redis)
4. **Reset Database**: Delete `coworking.db` and run `npm run init-db`

## Next Steps

1. Explore the code to understand the design patterns
2. Read the documentation in the `docs/` folder
3. Review the UML diagrams
4. Test all features (login, browse spaces, create bookings)
5. Prepare your presentation!

