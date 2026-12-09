import type { StreamEvent } from "./agent-client";
import type { ChatResponse, Citation, Decision, GuardLayer, Intent, ToolCall, ToolStatus, Usage } from "./agent-types";

export interface ToolEntry {
  call: ToolCall;
  status?: ToolStatus; // vacío mientras la tool corre
  content?: string;
}

export type ActionState = "deciding" | "approved" | "rejected" | "failed";

export interface Turn {
  id: string;
  kind: "message" | "decision";
  prompt: string;
  decision?: Decision;
  status: "streaming" | "done" | "error";
  intent?: Intent;
  answer: string;
  tools: ToolEntry[];
  citations: Citation[];
  usage?: Usage;
  pendingAction: ToolCall | null;
  actionState?: ActionState;
  actionError?: string; // por qué no llegó la decisión del asesor
  blocked: GuardLayer | null;
  error?: string;
  startedAt: number;
  elapsedMs?: number;
}

export function newTurn(kind: Turn["kind"], prompt: string, decision?: Decision): Turn {
  return {
    id: crypto.randomUUID(),
    kind,
    prompt,
    decision,
    status: "streaming",
    answer: "",
    tools: [],
    citations: [],
    pendingAction: null,
    blocked: null,
    startedAt: performance.now(),
  };
}

export function fromResponse(turn: Turn, response: ChatResponse): Turn {
  return {
    ...turn,
    status: "done",
    intent: response.intent,
    answer: response.answer,
    // el end trae las tools con su resultado final; si no trae ninguna, quedan las que llegaron por streaming
    tools: response.tools.length ? response.tools.map(({ call, status, content }) => ({ call, status, content })) : turn.tools,
    citations: response.citations,
    usage: response.usage,
    pendingAction: response.pending_action,
    blocked: response.blocked,
    elapsedMs: performance.now() - turn.startedAt,
  };
}

/** Aplica un evento del streaming al turno en curso. */
export function applyEvent(turn: Turn, event: StreamEvent): Turn {
  switch (event.type) {
    case "tool_call":
      return { ...turn, tools: [...turn.tools, { call: event.call }] };
    case "tool_result":
      return {
        ...turn,
        tools: turn.tools.map((tool) =>
          tool.call.id === event.id ? { ...tool, status: event.status, content: event.content } : tool,
        ),
      };
    case "intent":
      return { ...turn, intent: event.intent };
    case "delta":
      return { ...turn, answer: turn.answer + event.text };
    case "end":
      return fromResponse(turn, event.response);
    case "error":
      return failed(turn, event.error.detail);
    default:
      return turn;
  }
}

export function failed(turn: Turn, detail: string): Turn {
  return { ...turn, status: "error", error: detail, elapsedMs: performance.now() - turn.startedAt };
}
