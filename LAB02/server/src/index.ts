import 'dotenv/config';
import { app } from './app.js';

const requiredEnv = ['DATABASE_URL'] as const;
for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(JSON.stringify({ level: 50, message: `Missing required environment variable: ${key}` }));
    process.exit(1);
  }
}

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(JSON.stringify({ level: 30, message: `DormFix server listening on http://localhost:${port}` }));
});
