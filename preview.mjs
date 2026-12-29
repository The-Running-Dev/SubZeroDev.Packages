// Serves dist/ on this computer only.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const types = { html: "text/html", xml: "application/xml", txt: "text/plain" };
const port = Number(process.env.PORT ?? 4173);

createServer(async (request, response) => {
  const name = new URL(request.url, "http://localhost").pathname.slice(1) || "index.html";
  const file = /^[\w-]+\.(html|xml|txt)$/.test(name) ? name : "404.html";
  const body = await readFile(new URL(`dist/${file}`, import.meta.url)).catch(() => null);
  const found = body !== null && file === name;
  response.writeHead(found ? 200 : 404, { "content-type": `${types[file.split(".").pop()]}; charset=utf-8` });
  response.end(body ?? await readFile(new URL("dist/404.html", import.meta.url)));
}).listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}/`));
