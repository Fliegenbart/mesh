import { resolve } from "node:path";
import { readFile } from "node:fs/promises";
import { ZodError } from "zod";

import type { AuthContext } from "../auth/auth-context.js";
import { createServerMetadata, getToolDescriptors, invokeTool, toolRegistry } from "../server.js";
import { listResources, readResource } from "../ui/resources.js";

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
const widgetBundlePath = resolve(process.cwd(), "apps/widget/dist/main.js");
const widgetBundleRoutes = new Set(["/widget/main.js", "/widget/dist/main.js"]);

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
      isError?: boolean;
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
        isError: candidate.isError,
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
    isError: false,
    structuredContent: result,
  };
}

function getAuthContext(headers: Headers): AuthContext {
  const userId = headers.get("x-mesh-user-id") ?? undefined;
  const scopesHeader = headers.get("x-mesh-scopes") ?? "";
  const scopes = scopesHeader
    .split(/[,\s]+/)
    .map((scope) => scope.trim())
    .filter((scope) => scope.length > 0);

  return {
    userId,
    scopes,
  };
}

function getBaseUrl(request: Request) {
  return new URL(request.url).origin;
}

function formatValidationError(error: ZodError) {
  const details = error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
      return `${path}${issue.message}`;
    })
    .join("; ");

  return details.length > 0 ? `Invalid tool arguments: ${details}` : "Invalid tool arguments.";
}

function getLocalOAuthProtectedResourceMetadata(baseUrl: string) {
  return {
    authorization_servers: [`${baseUrl}/dev/oauth`],
    resource: baseUrl,
    scopes_supported: ["mesh.interest.write"],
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
        resources: {
          listChanged: false,
        },
        tools: {
          listChanged: false,
        },
      },
    });
  }

  if (payload.method === "resources/list") {
    return successResponse(payload.id, {
      resources: listResources().map((resource) => ({
        name: resource.name,
        uri: resource.uri,
        mimeType: resource.mimeType,
        description: resource.description,
      })),
    });
  }

  if (payload.method === "resources/read") {
    const params = payload.params as { uri?: string } | undefined;

    if (!params?.uri) {
      return errorResponse(payload.id, -32602, "Missing resource uri.");
    }

    const resource = readResource(params.uri);

    if (!resource) {
      return errorResponse(payload.id, -32001, `Resource ${params.uri} was not found.`, 404);
    }

    return successResponse(payload.id, {
      contents: [
        {
          uri: resource.uri,
          mimeType: resource.mimeType,
          text: resource.text,
        },
      ],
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
      const result = await invokeTool(
        params.name as keyof typeof toolRegistry,
        params.arguments,
        {
          ...getAuthContext(request.headers),
          oauthResourceMetadataUrl: `${getBaseUrl(request)}/.well-known/oauth-protected-resource`,
        },
      );

      return successResponse(payload.id, normalizeToolResult(result));
    } catch (error) {
      if (error instanceof ZodError) {
        return errorResponse(payload.id, -32602, formatValidationError(error));
      }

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

async function handleWidgetAssetRequest() {
  try {
    const bundle = await readFile(widgetBundlePath, "utf8");

    return new Response(bundle, {
      status: 200,
      headers: {
        "content-type": "text/javascript; charset=utf-8",
      },
    });
  } catch {
    return new Response("widget bundle not found", {
      status: 404,
      headers: {
        "content-type": "text/plain; charset=utf-8",
      },
    });
  }
}

async function handleRequest(request: Request) {
  const { pathname } = new URL(request.url);

  if (pathname === "/.well-known/oauth-protected-resource") {
    return jsonResponse(getLocalOAuthProtectedResourceMetadata(getBaseUrl(request)));
  }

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

  if (widgetBundleRoutes.has(pathname)) {
    return handleWidgetAssetRequest();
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
