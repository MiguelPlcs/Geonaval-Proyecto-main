const pool = require('../config/db');

// Coordenadas base (Aproximadas de Quibdó, Río Atrato)
const BASE_LAT = 5.6947;
const BASE_LNG = -76.6611;

// Simulador GPS en segundo plano
let simuladorActivo = false;

const moverEmbarcaciones = async () => {
  try {
    // Buscar viajes en curso
    const [viajes] = await pool.query("SELECT id FROM viajes WHERE estado = 'en_curso'");
    
    for (let viaje of viajes) {
      // Modificamos un poco la latitud/longitud para simular movimiento en el río
      const latOffset = (Math.random() - 0.5) * 0.001; // Movimiento aleatorio
      const lngOffset = (Math.random() - 0.5) * 0.001;
      
      const newLat = BASE_LAT + latOffset;
      const newLng = BASE_LNG + lngOffset;
      const speed = Math.floor(Math.random() * 20) + 10; // Velocidad aleatoria 10-30

      await pool.query(
        'INSERT INTO gps_logs (viaje_id, latitud, longitud, velocidad) VALUES (?, ?, ?, ?)',
        [viaje.id, newLat, newLng, speed]
      );
    }
  } catch (error) {
    console.error('Error en simulador GPS:', error.message);
  }
};

exports.iniciarSimulador = (req, res) => {
  if (!simuladorActivo) {
    setInterval(moverEmbarcaciones, 10000); // Mueve las embarcaciones cada 10 segundos
    simuladorActivo = true;
    res.json({ message: 'Simulador GPS iniciado' });
  } else {
    res.json({ message: 'El simulador ya está activo' });
  }
};

exports.getUbicacion = async (req, res) => {
  try {
    // Obtener la última posición registrada
    const [rows] = await pool.query(
      'SELECT * FROM gps_logs WHERE viaje_id = ? ORDER BY fecha_hora DESC LIMIT 1',
      [req.params.viajeId]
    );
    if (rows.length === 0) return res.json({ latitud: BASE_LAT, longitud: BASE_LNG, velocidad: 0 });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getHistorialRuta = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM gps_logs WHERE viaje_id = ? ORDER BY fecha_hora ASC',
      [req.params.viajeId]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
