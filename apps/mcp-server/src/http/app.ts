import { createServerMetadata, getToolDescriptors, toolRegistry } from "../server";

type AppResponse = {
  headers: Headers;
  json(): Promise<unknown>;
  status: number;
  text(): Promise<string>;
};

type JsonRpcRequest = {
  id?: number | string | null;
  jsonrpc?: string;
  method?: string;
  params?: unknown;
};

const MCP_PROTOCOL_VERSION = "2024-11-05";

function errorResponse(id: JsonRpcRequest["id"], code: number, message: string, status = 400) {
  return jsonResponse(
    {
      jsonrpc: "2.0",
      id: id ?? null,
      error: {
        code,
        message,
      },
    },
    { status },
  );
}

function successResponse(id: JsonRpcRequest["id"], result: unknown) {
  return jsonResponse({
    jsonrpc: "2.0",
    id: id ?? null,
    result,
  });
}

function normalizeToolResult(result: unknown) {
  if (typeof result === "object" && result !== null) {
    const candidate = result as {
      _meta?: unknown;
      content?: unknown;
      structuredContent?: unknown;
    };

    if ("structuredContent" in candidate || "_meta" in candidate || "content" in candidate) {
      return {
        content:
          candidate.content ??
          [
            {
              type: "json",
              text: JSON.stringify(candidate.structuredContent ?? result, null, 2),
            },
          ],
        structuredContent: candidate.structuredContent,
        _meta: candidate._meta,
      };
    }
  }

  return {
    content: [
      {
        type: "json",
        text: JSON.stringify(result, null, 2),
      },
    ],
    structuredContent: result,
  };
}

async function handleMcpRequest(request: Request) {
  if (request.method !== "POST") {
    return new Response("method not allowed", {
      status: 405,
      headers: {
        allow: "POST",
        "content-type": "text/plain; charset=utf-8",
      },
    });
  }

  let payload: JsonRpcRequest;

  try {
    payload = (await request.json()) as JsonRpcRequest;
  } catch {
    return errorResponse(null, -32700, "Invalid JSON body.");
  }

  if (payload.jsonrpc !== "2.0" || typeof payload.method !== "string") {
    return errorResponse(payload.id, -32600, "Invalid JSON-RPC request.");
  }

  if (payload.method === "initialize") {
    const server = createServerMetadata();

    return successResponse(payload.id, {
      protocolVersion: MCP_PROTOCOL_VERSION,
      serverInfo: server,
      capabilities: {
        tools: {
          listChanged: false,
        },
      },
    });
  }

  if (payload.method === "tools/list") {
    return successResponse(payload.id, {
      tools: getToolDescriptors(),
    });
  }

  if (payload.method === "tools/call") {
    const params = payload.params as { arguments?: unknown; name?: string } | undefined;

    if (!params?.name || !(params.name in toolRegistry)) {
      return errorResponse(payload.id, -32602, "Unknown tool name.");
    }

    try {
      const result = toolRegistry[params.name as keyof typeof toolRegistry](params.arguments);

      return successResponse(payload.id, normalizeToolResult(result));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Tool call failed.";

      return errorResponse(payload.id, -32000, message, 500);
    }
  }

  return errorResponse(payload.id, -32601, `Method ${payload.method} is not supported.`, 404);
}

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
    return handleMcpRequest(request);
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
