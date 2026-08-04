import dotenv from 'dotenv';

dotenv.config();

const fallbackDatabaseUrl = 'postgres://postgres:postgres@localhost:5433/restaurant';

export const config = {
  databaseUrl: process.env.DATABASE_URL ?? fallbackDatabaseUrl,
  clientOrigins: (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  port: process.env.PORT ? Number(process.env.PORT) : 4000,
};
