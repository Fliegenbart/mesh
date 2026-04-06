export type AuthContext = {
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
    return {
      isError: true,
      content: [{ type: "text", text: "Authentication required." }],
      _meta: {
        "mcp/www_authenticate": [
          'Bearer resource_metadata="https://mesh.local/.well-known/oauth-protected-resource", error="insufficient_scope", error_description="Please link your account to save interest."',
        ],
      },
    };
  }

  return null;
}

