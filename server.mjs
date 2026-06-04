import { createServer } from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createServer as createViteServer } from "vite";

const port = Number(process.env.PORT ?? 5173);
const exportRoot = path.join(tmpdir(), "icon-fall-exports");
const ffmpegPath = findFfmpeg();

await mkdir(exportRoot, { recursive: true });

const vite = await createViteServer({
  server: { middlewareMode: true },
  appType: "spa",
});

const server = createServer(async (req, res) => {
  try {
    if (req.url?.startsWith("/api/export/") || req.url === "/api/export/start") {
      await handleExportApi(req, res);
      return;
    }

    vite.middlewares(req, res, (error) => {
      if (error) {
        vite.ssrFixStacktrace(error);
        res.statusCode = 500;
        res.end(error.stack);
      }
    });
  } catch (error) {
    sendJson(res, 500, {
      error: error instanceof Error ? error.message : "Export failed.",
    });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Icon Fall dev server ready at http://localhost:${port}/`);
  console.log(`Native ffmpeg: ${ffmpegPath ?? "not found"}`);
});

async function handleExportApi(req, res) {
  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);

  if (req.method === "POST" && url.pathname === "/api/export/start") {
    if (!ffmpegPath) {
      sendJson(res, 503, { error: "Native ffmpeg was not found." });
      return;
    }

    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    await mkdir(getExportDir(id), { recursive: true });
    sendJson(res, 200, { id });
    return;
  }

  const match = url.pathname.match(/^\/api\/export\/([^/]+)\/(frame|finish|cancel)$/);
  if (!match) {
    sendJson(res, 404, { error: "Not found." });
    return;
  }

  const [, id, action] = match;
  const dir = getExportDir(id);

  if (req.method === "POST" && action === "frame") {
    const index = Number(url.searchParams.get("index"));
    if (!Number.isInteger(index) || index < 0) {
      sendJson(res, 400, { error: "Invalid frame index." });
      return;
    }

    const body = await readRequestBody(req);
    const frameName = `frame-${String(index).padStart(6, "0")}.jpg`;
    await writeFile(path.join(dir, frameName), body);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === "POST" && action === "finish") {
    if (!ffmpegPath) {
      sendJson(res, 503, { error: "Native ffmpeg was not found." });
      return;
    }

    const payload = JSON.parse((await readRequestBody(req)).toString("utf8") || "{}");
    const fps = clampNumber(Number(payload.fps), 1, 120, 60);
    const outputPath = path.join(dir, "output.mp4");

    await runFfmpeg([
      "-framerate",
      String(fps),
      "-i",
      path.join(dir, "frame-%06d.jpg"),
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "18",
      "-pix_fmt",
      "yuv420p",
      "-r",
      String(fps),
      "-movflags",
      "+faststart",
      outputPath,
    ]);

    const mp4 = await readFile(outputPath);
    await rm(dir, { recursive: true, force: true });
    res.writeHead(200, {
      "Content-Type": "video/mp4",
      "Content-Length": mp4.byteLength,
    });
    res.end(mp4);
    return;
  }

  if (req.method === "POST" && action === "cancel") {
    await rm(dir, { recursive: true, force: true });
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, 405, { error: "Method not allowed." });
}

function findFfmpeg() {
  const candidates = [
    process.env.FFMPEG_PATH,
    "/Applications/theme-workshop.app/Contents/depends/darwin/ffmpeg",
    "/opt/homebrew/bin/ffmpeg",
    "/usr/local/bin/ffmpeg",
    "/Applications/QQBrowser.app/Contents/Frameworks/QQBrowser Framework.framework/Versions/19.8.0.216/FFmpeg/bin/ffmpeg",
    "/Applications/iShot Pro.app/Contents/Resources/ARM/ffmpeg",
    "/Applications/iShot Pro.app/Contents/Resources/Intel/ffmpeg",
    "/Applications/VideoFusion-macOS.app/Contents/Resources/ffmpeg",
  ].filter(Boolean);

  const existing = candidates.filter((candidate) => existsSync(candidate));
  return existing.find(supportsLibx264) ?? existing[0] ?? null;
}

function supportsLibx264(candidate) {
  const result = spawnSync(candidate, ["-hide_banner", "-encoders"], {
    encoding: "utf8",
  });
  return result.status === 0 && result.stdout.includes("libx264");
}

function getExportDir(id) {
  return path.join(exportRoot, id.replace(/[^a-zA-Z0-9.-]/g, ""));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath, ["-y", ...args], {
      stdio: ["ignore", "ignore", "pipe"],
    });
    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(stderr || `ffmpeg exited with code ${code}`));
      }
    });
  });
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function clampNumber(value, min, max, fallback) {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}
