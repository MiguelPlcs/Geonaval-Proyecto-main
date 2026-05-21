const mysql = require('mysql2/promise');

async function seedDatabase() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'geonaval'
  });

  try {
    console.log('Iniciando poblado de datos...');

    // Limpiar tablas para evitar duplicados en la semilla (desactivando temporalmente FKs)
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    await connection.query('TRUNCATE TABLE viaje_pasajeros');
    await connection.query('TRUNCATE TABLE viaje_tripulacion');
    await connection.query('TRUNCATE TABLE viajes');
    await connection.query('TRUNCATE TABLE pasajeros');
    await connection.query('TRUNCATE TABLE tripulacion');
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log('Tablas limpiadas.');

    // 1. Insertar Tripulación
    const [t1] = await connection.query("INSERT INTO tripulacion (nombre_completo, documento_identidad, rol, telefono, licencias) VALUES ('Juan Pérez García', '1234567890', 'capitan', '+57 300 1234567', 'Licencia A-123')");
    const [t2] = await connection.query("INSERT INTO tripulacion (nombre_completo, documento_identidad, rol, telefono, licencias) VALUES ('María González López', '0987654321', 'copiloto', '+57 301 9876543', 'Licencia B-456')");
    const [t3] = await connection.query("INSERT INTO tripulacion (nombre_completo, documento_identidad, rol, telefono, licencias) VALUES ('Carlos Ramírez', '5647382910', 'motorista', '+57 302 5647382', 'Licencia C-789')");
    const [t4] = await connection.query("INSERT INTO tripulacion (nombre_completo, documento_identidad, rol, telefono, licencias) VALUES ('Pedro Sánchez', '1122334455', 'auxiliar', '+57 303 1122334', '-')");

    // 2. Insertar Pasajeros
    const [p1] = await connection.query("INSERT INTO pasajeros (nombre_completo, documento_identidad, telefono) VALUES ('Roberto Sánchez', '1122334455', '+57 310 1122334')");
    const [p2] = await connection.query("INSERT INTO pasajeros (nombre_completo, documento_identidad, telefono) VALUES ('Laura Díaz', '2233445566', '+57 311 2233445')");
    const [p3] = await connection.query("INSERT INTO pasajeros (nombre_completo, documento_identidad, telefono) VALUES ('Pedro Morales', '3344556677', '+57 312 3344556')");
    const [p4] = await connection.query("INSERT INTO pasajeros (nombre_completo, documento_identidad, telefono) VALUES ('Sandra Torres', '4455667788', '+57 313 4455667')");

    // Obtener las embarcaciones registradas para asignar a los viajes
    const [embarcaciones] = await connection.query('SELECT id FROM embarcaciones LIMIT 2');
    if (embarcaciones.length === 0) {
      console.log('⚠️ No hay embarcaciones. Por favor crea una desde la interfaz antes de inyectar viajes.');
      return;
    }

    const emb1 = embarcaciones[0].id;
    const emb2 = embarcaciones.length > 1 ? embarcaciones[1].id : emb1;

    // 3. Insertar Viajes
    // Las fechas en datetime (AAAA-MM-DD HH:MM:SS)
    await connection.query("INSERT INTO viajes (id, fecha_salida, origen, destino, estado, embarcacion_id) VALUES ('V-001', '2026-05-09 08:30:00', 'Quibdó', 'Istmina', 'en_curso', ?)", [emb1]);
    await connection.query("INSERT INTO viajes (id, fecha_salida, origen, destino, estado, embarcacion_id) VALUES ('V-002', '2026-05-09 09:15:00', 'Quibdó', 'Tadó', 'finalizado', ?)", [emb2]);
    await connection.query("INSERT INTO viajes (id, fecha_salida, origen, destino, estado, embarcacion_id) VALUES ('V-003', '2026-05-10 10:00:00', 'Quibdó', 'Bellavista', 'programado', ?)", [emb1]);

    // 4. Asignar Tripulacion a Viajes
    await connection.query("INSERT INTO viaje_tripulacion (viaje_id, tripulacion_id) VALUES ('V-001', ?)", [t1.insertId]);
    await connection.query("INSERT INTO viaje_tripulacion (viaje_id, tripulacion_id) VALUES ('V-002', ?), ('V-002', ?)", [t2.insertId, t4.insertId]);
    await connection.query("INSERT INTO viaje_tripulacion (viaje_id, tripulacion_id) VALUES ('V-003', ?)", [t3.insertId]);

    // 5. Asignar Pasajeros a Viajes
    await connection.query("INSERT INTO viaje_pasajeros (viaje_id, pasajero_id) VALUES ('V-001', ?), ('V-001', ?)", [p1.insertId, p2.insertId]);
    await connection.query("INSERT INTO viaje_pasajeros (viaje_id, pasajero_id) VALUES ('V-003', ?), ('V-003', ?)", [p3.insertId, p4.insertId]);

    console.log('✅ Datos de prueba insertados con coherencia relacional.');

  } catch (error) {
    console.error('❌ Error poblando DB:', error.message);
  } finally {
    await connection.end();
  }
}

seedDatabase();
