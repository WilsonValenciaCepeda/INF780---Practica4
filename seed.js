// seed-uuid.js
const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'valencia', // Cambia por tu contraseña
  database: 'prac4780',
});

const genres = ['action', 'comedy', 'drama', 'horror', 'sci-fi', 'thriller', 'romance', 'documentary', 'animation'];

async function seed() {
  try {
    await client.connect();
    console.log('✅ Conectado a PostgreSQL');

    // Limpiar tabla
    await client.query('DELETE FROM movies');
    console.log('🧹 Tabla limpiada');

    // Insertar 200 películas con UUID
    console.log('📝 Insertando 200 películas con UUID...');
    
    for (let i = 1; i <= 200; i++) {
      const uuid = require('crypto').randomUUID();
      await client.query(
        `INSERT INTO movies (id, title, director, genre, year, rating, synopsis, "createdAt", "updatedAt") 
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())`,
        [
          uuid,
          `Película ${i}`,
          `Director ${i}`,
          genres[i % genres.length],
          1990 + (i % 34),
          (Math.random() * 5 + 5).toFixed(1), // Rating entre 5.0 y 10.0
          `Sinopsis de la película ${i}`
        ]
      );
    }

    console.log('✅ 200 películas insertadas');

    // Verificar
    const result = await client.query('SELECT COUNT(*) FROM movies');
    console.log(`📊 Total: ${result.rows[0].count} películas`);

    // Obtener UUIDs para JMeter
    const ids = await client.query('SELECT id FROM movies LIMIT 50');
    console.log('🔢 IDs UUID de ejemplo:', ids.rows.slice(0, 3).map(r => r.id).join(', '));

    // Generar archivo CSV para JMeter (con UUIDs)
    const fs = require('fs');
    const csvContent = 'id\n' + ids.rows.map(r => r.id).join('\n');
    fs.writeFileSync('movies_ids.csv', csvContent);
    console.log('📄 movies_ids.csv creado con 50 UUIDs');

    await client.end();
    console.log('🎉 ¡TODO LISTO!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    await client.end();
  }
}

seed();