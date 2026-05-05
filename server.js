import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const host = "127.0.0.1";
const port = Number(process.env.PORT || 4927);
const root = path.dirname(new URL(import.meta.url).pathname);
const publicDir = path.join(root, "public");

const commandMap = {
  status: () => ["status"],
  ping: () => ["ping", "--count", "3"],
  me: () => ["me"],
  today: () => ["today"],
  now: () => ["now"],
  changed: (body) => body.cursor ? ["changed", "--cursor", body.cursor] : ["changed"],
  facts: () => ["facts", "list", "--limit", "50"],
  todos: () => ["todos", "list", "--limit", "50"],
  conversations: () => ["conversations", "list", "--limit", "20"],
  search: (body) => {
    const args = ["search", "--query", body.query || "", "--limit", String(body.limit || 10)];
    if (body.neural) args.push("--neural");
    return args;
  },
  sync: (body) => {
    const args = ["sync", "--output", body.output || path.join(root, "bee-sync")];
    if (body.only) args.push("--only", body.only);
    return args;
  },
  loginQr: () => ["login", "--qr"]
};

function runBee(args, timeoutMs = 30000) {
  return new Promise((resolve) => {
    const child = spawn("bee", args, {
      cwd: root,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"]
    });

    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      stderr += `\nTimed out after ${timeoutMs}ms.`;
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ ok: code === 0, code, stdout, stderr, command: `bee ${args.join(" ")}` });
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      resolve({ ok: false, code: -1, stdout, stderr: error.message, command: `bee ${args.join(" ")}` });
    });
  });
}

async function parseBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return {};
  }
}

async function serveStatic(urlPath, response) {
  const safePath = urlPath === "/" ? "/index.html" : urlPath;
  const filePath = path.normalize(path.join(publicDir, safePath));
  if (!filePath.startsWith(publicDir) || !existsSync(filePath)) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const ext = path.extname(filePath);
  const contentType = ext === ".css" ? "text/css; charset=utf-8" :
    ext === ".js" ? "text/javascript; charset=utf-8" :
    "text/html; charset=utf-8";
  response.writeHead(200, { "Content-Type": contentType });
  response.end(await readFile(filePath));
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://${host}:${port}`);

  if (request.method === "POST" && url.pathname === "/api/bee") {
    const body = await parseBody(request);
    const buildArgs = commandMap[body.action];
    if (!buildArgs) {
      response.writeHead(400, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ ok: false, stderr: "Unknown action." }));
      return;
    }

    const timeout = body.action === "loginQr" ? 15000 : body.action === "sync" ? 120000 : 30000;
    const result = await runBee(buildArgs(body), timeout);
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify(result));
    return;
  }

  await serveStatic(url.pathname, response);
});

server.listen(port, host, () => {
  console.log(`Bee Desktop Tool: http://${host}:${port}`);
});
