const mysql = require('mysql2/promise');

async function insertMockData() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'geonaval'
    });

    console.log('Insertando propietarios de prueba...');

    await connection.query(`
      INSERT INTO propietarios (tipo_propietario, nombre_completo, numero_identificacion, razon_social, nit, telefono, estado_registro)
      VALUES 
      ('persona_natural', 'Juan Pérez García', '1234567890', NULL, NULL, '+57 300 1234567', 'activo'),
      ('empresa', NULL, NULL, 'Naviera del Chocó S.A.S.', '900123456-7', '+57 300 7654321', 'activo'),
      ('persona_natural', 'María González López', '0987654321', NULL, NULL, '+57 301 9876543', 'activo')
    `);

    console.log('¡Propietarios insertados con éxito!');
    await connection.end();
  } catch (error) {
    console.error('Error insertando datos:', error.message);
  }
}

insertMockData();
