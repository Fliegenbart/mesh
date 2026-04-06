export const RANKED_MATCHES_TEMPLATE_URI = "ui://mesh/ranked-matches.html";

export function getRankedMatchesResource() {
  return {
    uri: RANKED_MATCHES_TEMPLATE_URI,
    mimeType: "text/html;profile=mcp-app",
    text: "<!doctype html><html><body><div id=\"root\"></div><script type=\"module\" src=\"/widget/dist/main.js\"></script></body></html>",
  };
}
