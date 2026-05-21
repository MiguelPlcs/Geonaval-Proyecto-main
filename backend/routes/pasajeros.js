const express = require('express');
const router = express.Router();
const pasajerosController = require('../controllers/pasajerosController');
const auth = require('../middlewares/auth');

router.get('/', auth, pasajerosController.getPasajeros);
router.post('/', auth, pasajerosController.createPasajero);
router.put('/:id', auth, pasajerosController.updatePasajero);
router.delete('/:id', auth, pasajerosController.deletePasajero);

module.exports = router;
