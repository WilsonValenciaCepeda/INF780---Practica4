// server.js
const express = require('express');
const { Client } = require('pg');
const { randomUUID } = require('crypto');

const app = express();
app.use(express.json());

const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'valencia',
  database: 'prac4780',
});

client.connect()
  .then(() => console.log('✅ Conectado a PostgreSQL'))
  .catch(err => console.error('❌ Error:', err.message));

// GET /movies
app.get('/movies', async (req, res) => {
  try {
    const result = await client.query('SELECT * FROM movies LIMIT 100');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /movies/:id
app.get('/movies/:id', async (req, res) => {
  try {
    const result = await client.query('SELECT * FROM movies WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /movies
app.post('/movies', async (req, res) => {
  try {
    const { title, director, genre, year, rating, synopsis } = req.body;
    const id = randomUUID();
    const result = await client.query(
      `INSERT INTO movies (id, title, director, genre, year, rating, synopsis, "createdAt", "updatedAt") 
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW()) RETURNING *`,
      [id, title, director, genre, year, rating, synopsis]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /movies/:id
app.patch('/movies/:id', async (req, res) => {
  try {
    const { title, director, genre, year, rating, synopsis } = req.body;
    const result = await client.query(
      `UPDATE movies SET title = $1, director = $2, genre = $3, year = $4, rating = $5, synopsis = $6, "updatedAt" = NOW() 
       WHERE id = $7 RETURNING *`,
      [title, director, genre, year, rating, synopsis, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /movies/:id
app.delete('/movies/:id', async (req, res) => {
  try {
    await client.query('DELETE FROM movies WHERE id = $1', [req.params.id]);
    res.json({ message: 'Movie deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => {
  console.log('✅ API Express corriendo en http://localhost:3000');
  console.log('📊 Base de datos: prac4780 con 200 películas');
});