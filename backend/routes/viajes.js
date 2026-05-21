const express = require('express');
const router = express.Router();
const viajesController = require('../controllers/viajesController');
const auth = require('../middlewares/auth');

router.get('/', auth, viajesController.getViajes);
router.get('/:id', auth, viajesController.getViaje);
router.post('/', auth, viajesController.createViaje);
router.put('/:id', auth, viajesController.updateViaje);
router.put('/:id/estado', auth, viajesController.updateEstado);
router.delete('/:id', auth, viajesController.deleteViaje);

module.exports = router;
