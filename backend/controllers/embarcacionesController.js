const pool = require('../config/db');

exports.getEmbarcaciones = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT e.*, 
             COALESCE(p.nombre_completo, p.razon_social) as propietario
      FROM embarcaciones e
      LEFT JOIN propietarios p ON e.propietario_id = p.id
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getEmbarcacion = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM embarcaciones WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'No encontrada' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createEmbarcacion = async (req, res) => {
  const { id, nombre, tipo, capacidad_pasajeros, caracteristicas, estado, propietario_id } = req.body;
  try {
    await pool.query(
      'INSERT INTO embarcaciones (id, nombre, tipo, capacidad_pasajeros, caracteristicas, estado, propietario_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, nombre, tipo, capacidad_pasajeros, caracteristicas, estado, propietario_id || null]
    );
    res.status(201).json({ message: 'Embarcación creada exitosamente', id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateEmbarcacion = async (req, res) => {
  const { nombre, tipo, capacidad_pasajeros, caracteristicas, estado, propietario_id } = req.body;
  try {
    await pool.query(
      'UPDATE embarcaciones SET nombre=?, tipo=?, capacidad_pasajeros=?, caracteristicas=?, estado=?, propietario_id=? WHERE id=?',
      [nombre, tipo, capacidad_pasajeros, caracteristicas, estado, propietario_id || null, req.params.id]
    );
    res.json({ message: 'Embarcación actualizada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteEmbarcacion = async (req, res) => {
  try {
    await pool.query('DELETE FROM embarcaciones WHERE id = ?', [req.params.id]);
    res.json({ message: 'Embarcación eliminada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
