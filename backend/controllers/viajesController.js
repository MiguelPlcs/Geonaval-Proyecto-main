const pool = require('../config/db');

exports.getViajes = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT v.*, e.nombre as embarcacion 
      FROM viajes v 
      LEFT JOIN embarcaciones e ON v.embarcacion_id = e.id
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getViaje = async (req, res) => {
  try {
    const [viajeRows] = await pool.query('SELECT * FROM viajes WHERE id = ?', [req.params.id]);
    if (viajeRows.length === 0) return res.status(404).json({ error: 'Viaje no encontrado' });
    
    // Fetch related data
    const [tripulacion] = await pool.query(
      'SELECT t.* FROM tripulacion t JOIN viaje_tripulacion vt ON t.id = vt.tripulacion_id WHERE vt.viaje_id = ?', 
      [req.params.id]
    );
    
    const [pasajeros] = await pool.query(
      'SELECT p.* FROM pasajeros p JOIN viaje_pasajeros vp ON p.id = vp.pasajero_id WHERE vp.viaje_id = ?', 
      [req.params.id]
    );

    const viaje = viajeRows[0];
    viaje.tripulacion = tripulacion;
    viaje.pasajeros = pasajeros;

    res.json(viaje);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createViaje = async (req, res) => {
  const { id, fecha_salida, origen, destino, estado, embarcacion_id, tripulacion_ids, pasajeros_ids } = req.body;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    await connection.query(
      'INSERT INTO viajes (id, fecha_salida, origen, destino, estado, embarcacion_id) VALUES (?, ?, ?, ?, ?, ?)',
      [id, fecha_salida, origen, destino, estado || 'programado', embarcacion_id]
    );

    if (tripulacion_ids && tripulacion_ids.length > 0) {
      for (let t_id of tripulacion_ids) {
        await connection.query('INSERT INTO viaje_tripulacion (viaje_id, tripulacion_id) VALUES (?, ?)', [id, t_id]);
      }
    }

    if (pasajeros_ids && pasajeros_ids.length > 0) {
      for (let p_id of pasajeros_ids) {
        await connection.query('INSERT INTO viaje_pasajeros (viaje_id, pasajero_id) VALUES (?, ?)', [id, p_id]);
      }
    }

    await connection.commit();
    res.status(201).json({ message: 'Viaje creado exitosamente', id });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
};

exports.updateEstado = async (req, res) => {
  const { estado } = req.body;
  try {
    await pool.query('UPDATE viajes SET estado = ? WHERE id = ?', [estado, req.params.id]);
    res.json({ message: 'Estado actualizado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateViaje = async (req, res) => {
  const { fecha_salida, origen, destino, estado, embarcacion_id, tripulacion_ids, pasajeros_ids } = req.body;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    await connection.query(
      'UPDATE viajes SET fecha_salida=?, origen=?, destino=?, estado=?, embarcacion_id=? WHERE id=?',
      [fecha_salida, origen, destino, estado, embarcacion_id, req.params.id]
    );

    await connection.query('DELETE FROM viaje_tripulacion WHERE viaje_id=?', [req.params.id]);
    await connection.query('DELETE FROM viaje_pasajeros WHERE viaje_id=?', [req.params.id]);

    if (tripulacion_ids && tripulacion_ids.length > 0) {
      for (let t_id of tripulacion_ids) {
        await connection.query('INSERT INTO viaje_tripulacion (viaje_id, tripulacion_id) VALUES (?, ?)', [req.params.id, t_id]);
      }
    }

    if (pasajeros_ids && pasajeros_ids.length > 0) {
      for (let p_id of pasajeros_ids) {
        await connection.query('INSERT INTO viaje_pasajeros (viaje_id, pasajero_id) VALUES (?, ?)', [req.params.id, p_id]);
      }
    }

    await connection.commit();
    res.json({ message: 'Viaje actualizado exitosamente' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
};

exports.deleteViaje = async (req, res) => {
  try {
    await pool.query('DELETE FROM viajes WHERE id = ?', [req.params.id]);
    res.json({ message: 'Viaje eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
