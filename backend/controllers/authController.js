const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'geonaval_super_secret_key_2026';

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Verificar si el usuario existe
    const [rows] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(400).json({ error: 'Credenciales inválidas' });
    }

    const usuario = rows[0];

    // 2. Verificar contraseña
    const isMatch = await bcrypt.compare(password, usuario.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Credenciales inválidas' });
    }

    // 3. Crear Payload del JWT
    const payload = {
      usuario: {
        id: usuario.id,
        rol: usuario.rol,
        nombre: usuario.nombre
      }
    };

    // 4. Firmar el Token
    jwt.sign(
      payload,
      JWT_SECRET,
      { expiresIn: '12h' },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          usuario: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol, email: usuario.email }
        });
      }
    );
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Error en el servidor');
  }
};

exports.getUsuario = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, nombre, email, rol, fecha_creacion FROM usuarios WHERE id = ?', [req.usuario.id]);
    res.json(rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Error en el servidor');
  }
};
