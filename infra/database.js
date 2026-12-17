import { Client } from "pg";

async function query(queryObject) {
  const client = new Client(getConnectionConfig());

  await client.connect();

  try {
    return await client.query(queryObject);
  } finally {
    await client.end();
  }
}

function getConnectionConfig() {
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: true,
    };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };
}

const database = { query };

export default database;
