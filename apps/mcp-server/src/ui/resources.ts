export const RANKED_MATCHES_TEMPLATE_URI = "ui://mesh/ranked-matches.html";

export function getRankedMatchesResource() {
  return {
    description: "Ranked matches widget template for the Mesh comparison UI.",
    name: "Mesh Ranked Matches Widget",
    uri: RANKED_MATCHES_TEMPLATE_URI,
    mimeType: "text/html;profile=mcp-app",
    text: "<!doctype html><html><body><div id=\"root\"></div><script type=\"module\" src=\"/widget/dist/main.js\"></script></body></html>",
  };
}

export function listResources() {
  return [getRankedMatchesResource()];
}

export function readResource(uri: string) {
  if (uri === RANKED_MATCHES_TEMPLATE_URI) {
    return getRankedMatchesResource();
  }

  return null;
}
