const express = require('express');
const router = express.Router();
const gpsController = require('../controllers/gpsController');
const auth = require('../middlewares/auth');

router.post('/simulador/iniciar', auth, gpsController.iniciarSimulador);
router.get('/:viajeId/actual', auth, gpsController.getUbicacion);
router.get('/:viajeId/historial', auth, gpsController.getHistorialRuta);

module.exports = router;
