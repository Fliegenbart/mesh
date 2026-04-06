import { createServer } from "node:http";
import { Buffer } from "node:buffer";

import { createHttpApp } from "./http/app";

const app = createHttpApp();
const port = Number(process.env.PORT ?? 3001);

const server = createServer(async (req, res) => {
  const origin = `http://${req.headers.host ?? `localhost:${port}`}`;
  const bodyChunks: Buffer[] = [];

  for await (const chunk of req) {
    bodyChunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }

  const request = new Request(new URL(req.url ?? "/", origin), {
    method: req.method,
    headers: req.headers as HeadersInit,
    body: bodyChunks.length > 0 ? Buffer.concat(bodyChunks) : undefined,
    duplex: "half",
  });
  const response = await app.handle(request);

  res.statusCode = response.status;

  response.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });

  res.end(await response.text());
});

server.listen(port, () => {
  console.log(`Mesh MCP server ready on http://localhost:${port}`);
});
