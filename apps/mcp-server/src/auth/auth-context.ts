export type AuthContext = {
  oauthResourceMetadataUrl?: string;
  userId?: string;
  scopes: string[];
};

type AuthErrorResponse = {
  isError: true;
  content: Array<{ type: "text"; text: string }>;
  _meta: {
    "mcp/www_authenticate": string[];
  };
};

export function requireScope(context: AuthContext, scope: string): AuthErrorResponse | null {
  if (!context.userId || !context.scopes.includes(scope)) {
    const resourceMetadataUrl = context.oauthResourceMetadataUrl ?? "http://localhost:3001/.well-known/oauth-protected-resource";

    return {
      isError: true,
      content: [{ type: "text", text: "Authentication required." }],
      _meta: {
        "mcp/www_authenticate": [
          `Bearer resource_metadata="${resourceMetadataUrl}", error="insufficient_scope", error_description="Please link your account to save interest."`,
        ],
      },
    };
  }

  return null;
}
