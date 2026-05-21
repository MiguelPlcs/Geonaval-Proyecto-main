const jwt = require('jsonwebtoken');

const JWT_SECRET = 'geonaval_super_secret_key_2026'; // En producción esto debería estar en un .env

module.exports = function (req, res, next) {
  // Obtener el token del header
  const token = req.header('Authorization')?.split(' ')[1];

  // Chequear si no hay token
  if (!token) {
    return res.status(401).json({ error: 'No hay token, autorización denegada' });
  }

  // Verificar el token
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.usuario = decoded.usuario;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token no es válido' });
  }
};
