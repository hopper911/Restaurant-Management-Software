import express from 'express';
import cors from 'cors';
import { config } from './config';
import { createRouter } from './routes';
import { initDatabase } from './lib/database';

const app = express();

app.use(
  cors({
    origin: config.clientOrigins,
    credentials: true,
  })
);
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', createRouter());

app.use((_req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

initDatabase()
  .then(() => {
    app.listen(config.port, () => {
      console.log(`API server listening on port ${config.port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to initialize database', error);
    process.exit(1);
  });
