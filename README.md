# Mesh

## Mesh auf dem Mac weiterbauen

**[Start, Arbeitsstand und Übergabe an Codex](WEITERBAUEN.md)** · [Live-Pilot](https://mesh.labpulse.de/) · [KI und Teams](atelier/pilot/TEAMS.md) · [Prüfung und Betrieb](atelier/pilot/ERSTER-KREIS.md)

Auf dem Branch `codex/mesh-prototypen` liegt die aktuelle App in [atelier/pilot](atelier/pilot). Im geklonten Projekt mit Node.js ab 20 und Python ab 3.9 starten.

```sh
"./atelier/pilot/Mesh lokal starten.command"
```

Die lokale Probe öffnet drei Testplätze und einen getrennten Teamzugang. Sie läuft ohne Modellverbindung und ohne echte Einladungen. Die folgenden Ordner zeigen frühere Entwicklungsstände.

## Eigenständige Beispiele

[Eine Woche im Stream](erlebnis/README.md) · [Teamfall mit zwei Perspektiven](werkstatt/README.md)

## Lokale App mit echten Gastantworten

[Anleitung und geprüfter Stand](atelier/README.md) · Auf dem Mac die Datei `atelier/Mesh starten.command` öffnen. Die übrigen Versionen bleiben separat erhalten.

## Erste Entwürfe des sozialen Netzwerks

[Hier starten](prototypes/UEBERGABE.md) · [Produktstand](prototypes/PRODUKT.md) · [Konzept als PDF](prototypes/Mesh-Produktkonzept.pdf)

Nach dem Klonen auf dem Mac `open prototypes/index.html` ausführen. Die vier Demos laufen offline. Sie zeigen unter anderem den Erstbesuch mit Fremdbild und den Stream mit persönlichen Vorstellungen.

## Original ChatGPT prototype

Mesh is a small local ChatGPT app prototype for building a career graph, ranking missions, explaining fit, saving interest, and rendering a ranked-match widget.

### Local development for the original ChatGPT prototype

1. Install dependencies with `pnpm install`.
2. Start the MCP server with `pnpm dev:mcp`.
3. Start the widget dev server with `pnpm dev:widget`.
4. Check the local server:
   - `http://localhost:3001/healthz`
   - `http://localhost:3001/debug/tools`
   - `http://localhost:3001/mcp` with a `POST` JSON body

## HTTPS tunneling for ChatGPT

ChatGPT needs an HTTPS URL for the MCP endpoint.

This project currently exposes a small MCP-style JSON-RPC endpoint on `/mcp` for local development. It supports `initialize`, `tools/list`, `tools/call`, `resources/list`, and `resources/read`.

Local auth is intentionally simulated for development.
- `save_interest` can be exercised by sending `x-mesh-user-id` and `x-mesh-scopes` headers.
- `/.well-known/oauth-protected-resource` exposes local resource metadata so clients can understand the auth requirement.
- This is not a full production OAuth authorization flow.

1. Keep `pnpm dev:mcp` running on port `3001`.
2. Open a tunnel:
   - `ngrok http 3001`
   - or `cloudflared tunnel --url http://localhost:3001`
3. Copy the public HTTPS host.
4. In ChatGPT, enable Developer Mode and add the app with `https://<your-host>/mcp`.
5. Use `https://<your-host>/debug/tools` if you want a quick check that the exposed tool list looks right.
6. Use `https://<your-host>/.well-known/oauth-protected-resource` if you want to inspect the local auth metadata exposed by the server.

## First prompts

- Use Mesh to build my career graph from this resume and these notes.
- Use Mesh to rank these 5 missions against my career graph.
- Use Mesh to explain why mission 2 fits me better than mission 4.
- Use Mesh to save mission 3 as interested.
- Use Mesh to show the ranked matches widget for these results.

## Test commands

- `pnpm exec vitest run tests/mcp-server/http-app.test.ts`
- `pnpm test`
