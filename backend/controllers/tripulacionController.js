const pool = require('../config/db');

exports.getTripulantes = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tripulacion');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createTripulante = async (req, res) => {
  const { nombre_completo, documento_identidad, rol, telefono, licencias } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO tripulacion (nombre_completo, documento_identidad, rol, telefono, licencias) VALUES (?, ?, ?, ?, ?)',
      [nombre_completo, documento_identidad, rol, telefono, licencias]
    );
    res.status(201).json({ message: 'Tripulante creado', id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateTripulante = async (req, res) => {
  const { nombre_completo, documento_identidad, rol, telefono, licencias } = req.body;
  try {
    await pool.query(
      'UPDATE tripulacion SET nombre_completo=?, documento_identidad=?, rol=?, telefono=?, licencias=? WHERE id=?',
      [nombre_completo, documento_identidad, rol, telefono, licencias, req.params.id]
    );
    res.json({ message: 'Tripulante actualizado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteTripulante = async (req, res) => {
  try {
    await pool.query('DELETE FROM tripulacion WHERE id = ?', [req.params.id]);
    res.json({ message: 'Tripulante eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
