const mysql = require('mysql2/promise');

async function setupDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: '127.0.0.1',
      user: 'root',
      password: 'qweasd123'
    });

    await connection.query('CREATE DATABASE IF NOT EXISTS membership;');
    console.log('Database "membership" created or already exists.');
    await connection.end();
  } catch (error) {
    console.error('Error creating database:', error);
    process.exit(1);
  }
}

setupDatabase();
