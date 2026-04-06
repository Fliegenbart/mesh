import { getToolDescriptors } from "../server";

type AppResponse = {
  headers: Headers;
  json(): Promise<unknown>;
  status: number;
  text(): Promise<string>;
};

function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
    },
    ...init,
  });
}

async function handleRequest(request: Request) {
  const { pathname } = new URL(request.url);

  if (pathname === "/healthz") {
    return new Response("ok", {
      status: 200,
      headers: {
        "content-type": "text/plain; charset=utf-8",
      },
    });
  }

  if (pathname === "/debug/tools") {
    return jsonResponse({
      tools: getToolDescriptors(),
    });
  }

  if (pathname === "/mcp") {
    return jsonResponse({
      name: "mesh",
      status: "ready",
      tools: getToolDescriptors(),
    });
  }

  return new Response("not found", { status: 404 });
}

async function toAppResponse(response: Response): Promise<AppResponse> {
  const bodyText = await response.text();

  return {
    headers: response.headers,
    async json() {
      return JSON.parse(bodyText);
    },
    status: response.status,
    async text() {
      return bodyText;
    },
  };
}

export function createHttpApp(baseUrl = "http://localhost") {
  return {
    async handle(input: RequestInfo | URL, init?: RequestInit) {
      const request =
        input instanceof Request
          ? input
          : new Request(new URL(typeof input === "string" ? input : input.toString(), baseUrl), init);

      return handleRequest(request);
    },
    async request(input: RequestInfo | URL, init?: RequestInit) {
      return toAppResponse(await this.handle(input, init));
    },
  };
}
