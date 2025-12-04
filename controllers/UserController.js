const User = require('../models/User');

class UserController {
    async getAllUsers(req, res) {
        try {
            const role = req.session.role;
            if (role !== 'admin') {
                return res.status(403).json({ error: 'Admin access required' });
            }

            const users = await User.findAll();
            res.json(users);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getUserById(req, res) {
        try {
            const { id } = req.params;
            
            const role = req.session.role;
            const userId = req.session.userId;

            if (role !== 'admin' && userId !== parseInt(id)) {
                return res.status(403).json({ error: 'Access denied' });
            }

            const user = await User.findById(id);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            res.json(user.toJSON());
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new UserController();

