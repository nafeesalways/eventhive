import app from "./app.js";
import { env } from "./config/env.js";
import { initDB } from "./config/db.js";

const start = async (): Promise<void> => {
  await initDB();
  app.listen(env.port, () => console.log(`Server running on port ${env.port}`));
};
start();