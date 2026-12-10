import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const NEXT_BIN = require.resolve("next/dist/bin/next");
const READY_TIMEOUT_MS = 30_000;

function startDatabase() {
  const result = spawnSync(
    "docker",
    ["compose", "-f", "infra/compose.yaml", "up", "-d", "--wait"],
    { stdio: "inherit" },
  );

  if (result.status !== 0) {
    throw new Error(
      `docker compose up falhou (código ${result.status}). O Docker está rodando?`,
    );
  }
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

function build() {
  const result = spawnSync(process.execPath, [NEXT_BIN, "build"], {
    stdio: "inherit",
  });

  if (result.status !== 0) {
    throw new Error(`next build falhou (código ${result.status}).`);
  }
}

async function waitForServer(url, server) {
  const deadline = Date.now() + READY_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(
        `next start encerrou antes de ficar pronto (código ${server.exitCode}).`,
      );
    }

    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  throw new Error(`Servidor não respondeu em ${READY_TIMEOUT_MS} ms.`);
}

function stopServer(server) {
  if (server.exitCode !== null) return Promise.resolve();

  return new Promise((resolve) => {
    server.once("exit", resolve);
    // Mata o grupo de processos inteiro para não deixar filhos órfãos.
    process.kill(-server.pid, "SIGTERM");
  });
}

export default async function setup(project) {
  // O servidor herda estas variáveis; `next start` não lê .env.development.
  process.loadEnvFile(".env.development");
  startDatabase();
  build();

  const port = await getFreePort();
  const baseUrl = `http://localhost:${port}`;

  const server = spawn(
    process.execPath,
    [NEXT_BIN, "start", "--port", String(port)],
    { stdio: "inherit", detached: true },
  );

  try {
    await waitForServer(baseUrl, server);
  } catch (error) {
    await stopServer(server);
    throw error;
  }

  project.provide("baseUrl", baseUrl);

  return () => stopServer(server);
}
