/** Contrato HTTP del agente (src/agent/infrastructure/api/schemas.py). */

export type Intent = "product_question" | "data_query" | "sensitive_action" | "greeting" | "out_of_scope";
export type ToolStatus = "ok" | "error" | "pending_approval" | "rejected";
export type Decision = "approve" | "reject";
export type GuardLayer = "input" | "output";

export interface Usage {
  models: string[];
  llm_calls: number;
  latency_ms: number;
  prompt_tokens: number;
  completion_tokens: number;
}

export interface Citation {
  source: string;
  section: string;
  chunk_id: string;
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

export interface ToolResult {
  call: ToolCall;
  status: ToolStatus;
  content: string;
}

export interface ChatResponse {
  session_id: string;
  intent: Intent;
  answer: string;
  usage: Usage;
  citations: Citation[];
  tools: ToolResult[];
  pending_action: ToolCall | null;
  blocked: GuardLayer | null;
}

export interface ErrorResponse {
  error: string;
  detail: string;
}

export const INTENT_LABEL: Record<Intent, string> = {
  product_question: "Pregunta sobre un producto",
  data_query: "Consulta de datos del cliente",
  sensitive_action: "Acción que cambia algo en el banco",
  greeting: "Saludo",
  out_of_scope: "Fuera del alcance del agente",
};

export const TOOL_STATUS_LABEL: Record<ToolStatus, string> = {
  ok: "Respondió",
  error: "Respondió con error",
  pending_approval: "Espera tu aprobación",
  rejected: "Rechazada, no se ejecutó",
};

export const TOOL_LABEL: Record<string, string> = {
  get_cards: "Tarjetas del cliente",
  get_credit_line: "Línea de crédito",
  request_credit_line_increase: "Solicitud de aumento de línea",
};
