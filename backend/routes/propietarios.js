const express = require('express');
const router = express.Router();
const propietariosController = require('../controllers/propietariosController');
const auth = require('../middlewares/auth');

router.get('/', auth, propietariosController.getPropietarios);
router.get('/:id', auth, propietariosController.getPropietario);
router.post('/', auth, propietariosController.createPropietario);
router.put('/:id', auth, propietariosController.updatePropietario);
router.delete('/:id', auth, propietariosController.deletePropietario);

module.exports = router;
