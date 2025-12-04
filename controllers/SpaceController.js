const Space = require('../models/Space');
const SpaceFactory = require('../models/SpaceFactory');
const ValidationService = require('../services/ValidationService');

class SpaceController {
    async getAllSpaces(req, res) {
        try {
            const { type, minCapacity } = req.query;
            const filters = {};

            if (type) filters.type = type;
            if (minCapacity) filters.minCapacity = minCapacity;

            const spaces = await Space.findAll(filters);
            res.json(spaces);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getSpaceById(req, res) {
        try {
            const { id } = req.params;
            const space = await Space.findById(id);

            if (!space) {
                return res.status(404).json({ error: 'Space not found' });
            }

            res.json(space);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async createSpace(req, res) {
        try {
            const role = req.session.role;
            if (role !== 'admin') {
                return res.status(403).json({ error: 'Admin access required' });
            }

            const { name, description, type, capacity, amenities, price_per_hour, location } = req.body;

            // Validate input
            if (!name || !type || !capacity) {
                return res.status(400).json({ error: 'Name, type, and capacity are required' });
            }

            if (!SpaceFactory.validateSpaceType(type)) {
                return res.status(400).json({ error: 'Invalid space type' });
            }

            const capacityValidation = ValidationService.validateCapacity(capacity);
            if (!capacityValidation.valid) {
                return res.status(400).json({ error: capacityValidation.message });
            }

            const priceValidation = ValidationService.validatePrice(price_per_hour);
            if (!priceValidation.valid) {
                return res.status(400).json({ error: priceValidation.message });
            }

            // Use Factory pattern to create space
            const spaceData = SpaceFactory.createSpace(type, {
                name,
                description,
                capacity,
                amenities,
                price_per_hour,
                location
            });

            const space = await Space.create(spaceData);
            res.status(201).json({ message: 'Space created successfully', space });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async updateSpace(req, res) {
        try {
            const role = req.session.role;
            if (role !== 'admin') {
                return res.status(403).json({ error: 'Admin access required' });
            }

            const { id } = req.params;
            const { name, description, type, capacity, amenities, price_per_hour, location } = req.body;

            if (capacity !== undefined) {
                const capacityValidation = ValidationService.validateCapacity(capacity);
                if (!capacityValidation.valid) {
                    return res.status(400).json({ error: capacityValidation.message });
                }
            }

            if (price_per_hour !== undefined) {
                const priceValidation = ValidationService.validatePrice(price_per_hour);
                if (!priceValidation.valid) {
                    return res.status(400).json({ error: priceValidation.message });
                }
            }

            const space = await Space.update(id, {
                name,
                description,
                type,
                capacity,
                amenities,
                price_per_hour,
                location
            });

            res.json({ message: 'Space updated successfully', space });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async deleteSpace(req, res) {
        try {
            const role = req.session.role;
            if (role !== 'admin') {
                return res.status(403).json({ error: 'Admin access required' });
            }

            const { id } = req.params;
            await Space.delete(id);
            res.json({ message: 'Space deleted successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getAvailableSpaces(req, res) {
        try {
            const { start_time, end_time } = req.query;

            if (!start_time || !end_time) {
                const spaces = await Space.findAll();
                return res.json(spaces);
            }

            const spaces = await Space.getAvailableSpaces(start_time, end_time);
            res.json(spaces);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new SpaceController();

