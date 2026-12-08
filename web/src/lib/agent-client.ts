import type { ChatResponse, Decision, ErrorResponse, Intent, ToolCall, ToolStatus } from "./agent-types";

/** Eventos de POST /chat/stream, en el orden en que los emite el agente. */
export type StreamEvent =
  | { type: "start"; session_id: string }
  | { type: "tool_call"; call: ToolCall }
  | { type: "tool_result"; id: string; name: string; status: ToolStatus; content: string }
  | { type: "intent"; intent: Intent }
  | { type: "delta"; text: string }
  | { type: "end"; response: ChatResponse }
  | { type: "error"; error: ErrorResponse };

export class AgentRequestError extends Error {
  constructor(public readonly body: ErrorResponse, public readonly status: number) {
    super(body.detail);
  }
}

async function failure(response: Response): Promise<AgentRequestError> {
  let body: ErrorResponse = { error: "upstream", detail: `El servidor respondió ${response.status}.` };
  try {
    body = await response.json();
  } catch {
    // sin cuerpo JSON
  }
  return new AgentRequestError(body, response.status);
}

function toEvent(name: string, data: string): StreamEvent | null {
  const payload = JSON.parse(data);
  switch (name) {
    case "start":
      return { type: "start", session_id: payload.session_id };
    case "tool_call":
      return { type: "tool_call", call: payload };
    case "tool_result":
      return { type: "tool_result", ...payload };
    case "intent":
      return { type: "intent", intent: payload.intent };
    case "delta":
      return { type: "delta", text: payload.text };
    case "end":
      return { type: "end", response: payload };
    case "error":
      return { type: "error", error: payload };
    default:
      return null;
  }
}

/** Envía un mensaje y entrega cada evento SSE apenas llega. */
export async function* streamChat(
  message: string,
  sessionId: string | null,
  signal?: AbortSignal,
): AsyncGenerator<StreamEvent> {
  const response = await fetch("/api/chat/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, session_id: sessionId }),
    signal,
  });
  if (!response.ok || !response.body) throw await failure(response);

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value.replace(/\r\n/g, "\n");
    let boundary: number;
    while ((boundary = buffer.indexOf("\n\n")) !== -1) {
      const block = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      let name = "message";
      const data: string[] = [];
      for (const line of block.split("\n")) {
        if (line.startsWith("event:")) name = line.slice(6).trim();
        else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
      }
      const event = data.length ? toEvent(name, data.join("\n")) : null;
      if (event) yield event;
    }
  }
}

export async function decideAction(sessionId: string, actionId: string, decision: Decision): Promise<ChatResponse> {
  const response = await fetch("/api/chat/actions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, action_id: actionId, decision }),
  });
  if (!response.ok) throw await failure(response);
  return response.json();
}

export async function checkHealth(): Promise<{ status: string; host: string }> {
  const response = await fetch("/api/health", { cache: "no-store" });
  if (!response.ok) throw await failure(response);
  return response.json();
}
