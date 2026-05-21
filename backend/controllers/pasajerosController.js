const pool = require('../config/db');

exports.getPasajeros = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM pasajeros');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createPasajero = async (req, res) => {
  const { nombre_completo, documento_identidad, telefono } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO pasajeros (nombre_completo, documento_identidad, telefono) VALUES (?, ?, ?)',
      [nombre_completo, documento_identidad, telefono]
    );
    res.status(201).json({ message: 'Pasajero creado', id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updatePasajero = async (req, res) => {
  const { nombre_completo, documento_identidad, telefono } = req.body;
  try {
    await pool.query(
      'UPDATE pasajeros SET nombre_completo=?, documento_identidad=?, telefono=? WHERE id=?',
      [nombre_completo, documento_identidad, telefono, req.params.id]
    );
    res.json({ message: 'Pasajero actualizado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deletePasajero = async (req, res) => {
  try {
    await pool.query('DELETE FROM pasajeros WHERE id = ?', [req.params.id]);
    res.json({ message: 'Pasajero eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
