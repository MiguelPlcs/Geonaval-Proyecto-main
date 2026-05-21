const mysql = require('mysql2/promise');

async function setupDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'geonaval',
      multipleStatements: true // Permite ejecutar múltiples queries a la vez
    });

    console.log('Conectado a MySQL. Creando tablas...');

    const schema = `
      -- 1. Usuarios (Autenticación y Roles)
      CREATE TABLE IF NOT EXISTS usuarios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        rol ENUM('administrador', 'operador', 'cliente', 'autoridad') NOT NULL,
        fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- 2. Propietarios (RF-005)
      CREATE TABLE IF NOT EXISTS propietarios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tipo_propietario ENUM('persona_natural', 'empresa') NOT NULL,
        nombre_completo VARCHAR(150),
        numero_identificacion VARCHAR(50) UNIQUE,
        razon_social VARCHAR(150),
        nit VARCHAR(50) UNIQUE,
        telefono VARCHAR(20),
        direccion VARCHAR(200),
        registro_camara_comercio VARCHAR(100),
        numero_matricula VARCHAR(100),
        fecha_registro DATE,
        estado_registro ENUM('activo', 'inactivo') DEFAULT 'activo'
      );

      -- 3. Embarcaciones (RF-014, RF-016)
      CREATE TABLE IF NOT EXISTS embarcaciones (
        id VARCHAR(20) PRIMARY KEY, -- Identificador único (NIC)
        nombre VARCHAR(100) NOT NULL,
        tipo ENUM('lancha', 'bote', 'ferry') NOT NULL,
        capacidad_pasajeros INT NOT NULL,
        caracteristicas TEXT,
        estado ENUM('operativa', 'mantenimiento', 'fuera-servicio', 'inspeccion') DEFAULT 'operativa',
        propietario_id INT,
        FOREIGN KEY (propietario_id) REFERENCES propietarios(id) ON DELETE SET NULL
      );

      -- 4. Tripulación (RF-010, RF-031)
      CREATE TABLE IF NOT EXISTS tripulacion (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre_completo VARCHAR(150) NOT NULL,
        documento_identidad VARCHAR(50) UNIQUE NOT NULL,
        rol ENUM('capitan', 'copiloto', 'ayudante', 'motorista', 'auxiliar') NOT NULL,
        telefono VARCHAR(20),
        licencias TEXT,
        usuario_id INT NULL, -- Opcional: si la tripulación tiene acceso al sistema como 'operador'
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
      );

      -- 5. Pasajeros (RF-018)
      CREATE TABLE IF NOT EXISTS pasajeros (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre_completo VARCHAR(150) NOT NULL,
        documento_identidad VARCHAR(50) UNIQUE NOT NULL,
        telefono VARCHAR(20)
      );

      -- 6. Viajes (Zarpes) (RF-023)
      CREATE TABLE IF NOT EXISTS viajes (
        id VARCHAR(20) PRIMARY KEY, -- Ej: V-001
        fecha_salida DATETIME NOT NULL,
        origen VARCHAR(100) NOT NULL,
        destino VARCHAR(100) NOT NULL,
        estado ENUM('programado', 'en_curso', 'finalizado', 'cancelado') DEFAULT 'programado',
        embarcacion_id VARCHAR(20),
        FOREIGN KEY (embarcacion_id) REFERENCES embarcaciones(id) ON DELETE RESTRICT
      );

      -- 7. Tripulacion asignada al Viaje
      CREATE TABLE IF NOT EXISTS viaje_tripulacion (
        viaje_id VARCHAR(20),
        tripulacion_id INT,
        PRIMARY KEY (viaje_id, tripulacion_id),
        FOREIGN KEY (viaje_id) REFERENCES viajes(id) ON DELETE CASCADE,
        FOREIGN KEY (tripulacion_id) REFERENCES tripulacion(id) ON DELETE CASCADE
      );

      -- 8. Pasajeros asignados al Viaje (Planilla)
      CREATE TABLE IF NOT EXISTS viaje_pasajeros (
        viaje_id VARCHAR(20),
        pasajero_id INT,
        PRIMARY KEY (viaje_id, pasajero_id),
        FOREIGN KEY (viaje_id) REFERENCES viajes(id) ON DELETE CASCADE,
        FOREIGN KEY (pasajero_id) REFERENCES pasajeros(id) ON DELETE CASCADE
      );

      -- 9. Historial GPS (RF-008)
      CREATE TABLE IF NOT EXISTS gps_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        viaje_id VARCHAR(20),
        latitud DECIMAL(10, 8) NOT NULL,
        longitud DECIMAL(11, 8) NOT NULL,
        velocidad DECIMAL(5,2),
        fecha_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (viaje_id) REFERENCES viajes(id) ON DELETE CASCADE
      );
    `;

    await connection.query(schema);
    console.log('✅ Tablas creadas exitosamente.');

    // Insertar un usuario administrador por defecto
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    const checkAdmin = await connection.query('SELECT * FROM usuarios WHERE email = ?', ['admin@geonaval.com']);
    if (checkAdmin[0].length === 0) {
      await connection.query(
        'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
        ['Administrador Principal', 'admin@geonaval.com', hashedPassword, 'administrador']
      );
      console.log('✅ Usuario administrador creado (admin@geonaval.com / admin123)');
    }

    await connection.end();
  } catch (error) {
    console.error('❌ Error configurando la base de datos:', error);
  }
}

setupDatabase();
