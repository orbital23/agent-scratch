import "server-only";

import { AzureCliCredential, ChainedTokenCredential, DefaultAzureCredential, type AccessToken } from "@azure/identity";

/**
 * Proxy hacia el agente desplegado. El token de Entra se pide aquí, en el servidor: nunca llega al navegador.
 * En la laptop lo da `az login` (AzureCliCredential); desplegado, la identidad administrada (DefaultAzureCredential).
 */

const AGENT_URL = (process.env.AGENT_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
const AGENT_SCOPE = process.env.AGENT_SCOPE; // sin scope: agente local con uvicorn, sin token

const credential = new ChainedTokenCredential(new AzureCliCredential(), new DefaultAzureCredential());
const REFRESH_MARGIN_MS = 5 * 60 * 1000;
let cached: AccessToken | null = null;

async function bearer(): Promise<string | null> {
  if (!AGENT_SCOPE) return null;
  if (cached && cached.expiresOnTimestamp - REFRESH_MARGIN_MS > Date.now()) return cached.token;
  cached = await credential.getToken(AGENT_SCOPE);
  return cached.token;
}

export class AgentAuthError extends Error {}

export async function agentFetch(path: string, init: RequestInit = {}): Promise<Response> {
  let token: string | null;
  try {
    token = await bearer();
  } catch (error) {
    throw new AgentAuthError(`No se pudo obtener un token para ${AGENT_SCOPE}. Ejecuta az login y vuelve a intentar.`, {
      cause: error,
    });
  }
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(`${AGENT_URL}${path}`, { ...init, headers, cache: "no-store" });
}

export const agentHost = new URL(AGENT_URL).host;

/** El agente responde sus errores como {error, detail}; el 401 y el 403 de Azure llegan antes, sin cuerpo. */
export async function upstreamError(response: Response): Promise<Response> {
  const text = await response.text();
  try {
    const body = JSON.parse(text);
    if (body && typeof body.detail === "string") return Response.json(body, { status: response.status });
  } catch {
    // no es JSON: lo describimos abajo
  }
  const detail =
    response.status === 401 || response.status === 403
      ? "Azure rechazó el token. Revisa AGENT_SCOPE y tu az login."
      : `El agente respondió ${response.status} ${response.statusText}.`;
  return Response.json({ error: "upstream", detail }, { status: response.status });
}

export function proxyFailure(error: unknown): Response {
  if (error instanceof AgentAuthError) return Response.json({ error: "auth", detail: error.message }, { status: 401 });
  if (error instanceof Error && error.name === "AbortError") return new Response(null, { status: 499 });
  console.error("proxy hacia el agente falló", error);
  return Response.json(
    { error: "upstream", detail: `No hay respuesta del agente en ${agentHost}. Puede estar arrancando: espera unos segundos.` },
    { status: 502 },
  );
}
