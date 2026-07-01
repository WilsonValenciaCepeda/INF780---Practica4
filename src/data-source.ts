// src/data-source.ts
import { DataSource } from 'typeorm';
import { Movie } from './movies/entities/movie.entity'; // Ruta CORRECTA

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'valencia', // Tu contraseña
  database: 'prac4780',
  entities: [Movie],
  synchronize: true, // Crea la tabla automáticamente
  logging: true,
});