const express = require('express');
const router = express.Router();
const tripulacionController = require('../controllers/tripulacionController');
const auth = require('../middlewares/auth');

router.get('/', auth, tripulacionController.getTripulantes);
router.post('/', auth, tripulacionController.createTripulante);
router.put('/:id', auth, tripulacionController.updateTripulante);
router.delete('/:id', auth, tripulacionController.deleteTripulante);

module.exports = router;
