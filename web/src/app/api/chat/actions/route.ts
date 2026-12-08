import { agentFetch, proxyFailure, upstreamError } from "@/lib/agent-server";

/** El asesor aprueba o rechaza la acción sensible pendiente. */
export async function POST(request: Request) {
  try {
    const response = await agentFetch("/chat/actions", { method: "POST", body: await request.text() });
    if (!response.ok) return upstreamError(response);
    return Response.json(await response.json());
  } catch (error) {
    return proxyFailure(error);
  }
}
