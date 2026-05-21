const express = require('express');
const cors = require('cors');
const pool = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Configuración de Middlewares básicos
app.use(cors());
app.use(express.json());

// Probar la conexión a la base de datos al inicio
async function checkDbConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('⚓ Conexión exitosa a la base de datos MySQL (Geonaval)');
    connection.release();
  } catch (error) {
    console.error('Error al conectar a MySQL:', error.message);
  }
}
checkDbConnection();

// Rutas de la API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/embarcaciones', require('./routes/embarcaciones'));
app.use('/api/propietarios', require('./routes/propietarios'));
app.use('/api/tripulacion', require('./routes/tripulacion'));
app.use('/api/pasajeros', require('./routes/pasajeros'));
app.use('/api/viajes', require('./routes/viajes'));
app.use('/api/gps', require('./routes/gps'));

// Ruta de prueba inicial para la API
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Microservicio de Geonaval operando correctamente' });
});

// Inicio del servidor
app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});