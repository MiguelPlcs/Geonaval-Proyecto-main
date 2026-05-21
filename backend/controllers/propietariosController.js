const pool = require('../config/db');

exports.getPropietarios = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM propietarios');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getPropietario = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM propietarios WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createPropietario = async (req, res) => {
  const { tipo_propietario, nombre_completo, numero_identificacion, razon_social, nit, telefono, direccion, registro_camara_comercio, numero_matricula, fecha_registro, estado_registro } = req.body;
  try {
    const [result] = await pool.query(
      `INSERT INTO propietarios 
      (tipo_propietario, nombre_completo, numero_identificacion, razon_social, nit, telefono, direccion, registro_camara_comercio, numero_matricula, fecha_registro, estado_registro) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [tipo_propietario, nombre_completo, numero_identificacion, razon_social, nit, telefono, direccion, registro_camara_comercio, numero_matricula, fecha_registro, estado_registro]
    );
    res.status(201).json({ message: 'Propietario creado', id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updatePropietario = async (req, res) => {
  const { tipo_propietario, nombre_completo, numero_identificacion, razon_social, nit, telefono, direccion, registro_camara_comercio, numero_matricula, fecha_registro, estado_registro } = req.body;
  try {
    await pool.query(
      `UPDATE propietarios SET 
      tipo_propietario=?, nombre_completo=?, numero_identificacion=?, razon_social=?, nit=?, telefono=?, direccion=?, registro_camara_comercio=?, numero_matricula=?, fecha_registro=?, estado_registro=? 
      WHERE id=?`,
      [tipo_propietario, nombre_completo, numero_identificacion, razon_social, nit, telefono, direccion, registro_camara_comercio, numero_matricula, fecha_registro, estado_registro, req.params.id]
    );
    res.json({ message: 'Propietario actualizado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deletePropietario = async (req, res) => {
  try {
    await pool.query('DELETE FROM propietarios WHERE id = ?', [req.params.id]);
    res.json({ message: 'Propietario eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
