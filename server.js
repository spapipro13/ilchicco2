const fs = require("fs/promises");
const http = require("http");
const path = require("path");

const rootDir = __dirname;
const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(rootDir, "data");
const articlesFile = path.join(dataDir, "articles.json");
const port = Number(process.env.PORT || 8001);
const host = process.env.HOST || "0.0.0.0";

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".zip": "application/zip",
};

const send = (response, statusCode, body, contentType = "text/plain; charset=utf-8") => {
  response.writeHead(statusCode, {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
  });
  response.end(body);
};

const readBody = (request) => {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;

      if (body.length > 1_000_000) {
        request.destroy();
        reject(new Error("Payload troppo grande"));
      }
    });

    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
};

const readArticles = async () => {
  try {
    const raw = await fs.readFile(articlesFile, "utf8");
    const articles = JSON.parse(raw);
    return Array.isArray(articles) ? articles : [];
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }

    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(articlesFile, "[]", "utf8");
    return [];
  }
};

const writeArticles = async (articles) => {
  if (!Array.isArray(articles)) {
    throw new Error("Gli articoli devono essere una lista");
  }

  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(articlesFile, JSON.stringify(articles, null, 2), "utf8");
};

const serveStaticFile = async (requestPath, response) => {
  const pathname = requestPath === "/" ? "/index.html" : requestPath;
  const filePath = path.resolve(rootDir, `.${decodeURIComponent(pathname)}`);
  const relativePath = path.relative(rootDir, filePath);

  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    send(response, 403, "Accesso negato");
    return;
  }

  try {
    const content = await fs.readFile(filePath);
    const contentType = mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    send(response, 200, content, contentType);
  } catch (error) {
    send(response, 404, "File non trovato");
  }
};

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  try {
    if (url.pathname === "/api/articles") {
      if (request.method === "GET") {
        send(response, 200, JSON.stringify(await readArticles()), "application/json; charset=utf-8");
        return;
      }

      if (request.method === "POST") {
        const body = await readBody(request);
        const articles = JSON.parse(body || "[]");
        await writeArticles(articles);
        send(response, 200, JSON.stringify({ ok: true }), "application/json; charset=utf-8");
        return;
      }

      send(response, 405, "Metodo non consentito");
      return;
    }

    await serveStaticFile(url.pathname, response);
  } catch (error) {
    send(response, 500, "Errore server");
  }
});

server.listen(port, host, () => {
  console.log(`Il Chicco disponibile sulla porta ${port}`);
});
