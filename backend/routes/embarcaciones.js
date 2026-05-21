const express = require('express');
const router = express.Router();
const embarcacionesController = require('../controllers/embarcacionesController');
const auth = require('../middlewares/auth');

router.get('/', auth, embarcacionesController.getEmbarcaciones);
router.get('/:id', auth, embarcacionesController.getEmbarcacion);
router.post('/', auth, embarcacionesController.createEmbarcacion);
router.put('/:id', auth, embarcacionesController.updateEmbarcacion);
router.delete('/:id', auth, embarcacionesController.deleteEmbarcacion);

module.exports = router;
