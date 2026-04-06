import { createServer } from "node:http";

import { createHttpApp } from "./http/app";

const app = createHttpApp();
const port = Number(process.env.PORT ?? 3001);

const server = createServer(async (req, res) => {
  const origin = `http://${req.headers.host ?? `localhost:${port}`}`;
  const request = new Request(new URL(req.url ?? "/", origin), {
    method: req.method,
    headers: req.headers as HeadersInit,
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
