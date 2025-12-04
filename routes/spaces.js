const express = require('express');
const router = express.Router();
const SpaceController = require('../controllers/SpaceController');

router.get('/', (req, res) => SpaceController.getAllSpaces(req, res));
router.get('/available', (req, res) => SpaceController.getAvailableSpaces(req, res));
router.get('/:id', (req, res) => SpaceController.getSpaceById(req, res));
router.post('/', (req, res) => SpaceController.createSpace(req, res));
router.put('/:id', (req, res) => SpaceController.updateSpace(req, res));
router.delete('/:id', (req, res) => SpaceController.deleteSpace(req, res));

module.exports = router;

