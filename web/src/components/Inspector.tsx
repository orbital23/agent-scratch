"use client";

import type { CSSProperties, ReactNode } from "react";

import { INTENT_LABEL, TOOL_LABEL, TOOL_STATUS_LABEL } from "@/lib/agent-types";
import type { ToolEntry, Turn } from "@/lib/turns";

import styles from "./Inspector.module.css";

type StepState =
  "idle" | "running" | "done" | "skipped" | "blocked" | "waiting" | "failed";

interface Step {
  title: string;
  state: StepState;
  body: ReactNode;
}

// el degradado del logo de Credicorp, de turquesa a magenta pasando por el violeta: el riel lo recorre paso a paso
const GRADIENT: [number, [number, number, number]][] = [
  [0, [0x2a, 0xd2, 0xc9]],
  [0.5, [0xaa, 0x6d, 0xb5]],
  [1, [0xe9, 0x3c, 0xac]],
];

function gradientAt(t: number): string {
  const upper = GRADIENT.findIndex(([stop]) => stop >= t);
  if (upper <= 0) return `rgb(${GRADIENT[0][1].join(" ")})`;
  const [s0, c0] = GRADIENT[upper - 1];
  const [s1, c1] = GRADIENT[upper];
  const f = (t - s0) / (s1 - s0);
  return `rgb(${c0.map((v, i) => Math.round(v + (c1[i] - v) * f)).join(" ")})`;
}

function railColors(index: number, total: number): CSSProperties {
  const last = Math.max(total - 1, 1);
  return {
    "--from": gradientAt(index / last),
    "--to": gradientAt(Math.min(index + 1, last) / last),
  } as CSSProperties;
}

function pretty(content: string): string {
  try {
    return JSON.stringify(JSON.parse(content), null, 2);
  } catch {
    return content;
  }
}

function ToolList({ tools }: { tools: ToolEntry[] }) {
  return (
    <ul className={styles.tools}>
      {tools.map(({ call, status, content }) => (
        <li
          key={call.id}
          className={styles.tool}
          data-status={status ?? "running"}
        >
          <div className={styles.toolHead}>
            <span className={styles.toolName}>
              {TOOL_LABEL[call.name] ?? call.name}
            </span>
            <span className={styles.toolStatus}>
              {status ? TOOL_STATUS_LABEL[status] : "Ejecutando…"}
            </span>
          </div>
          <code className={styles.toolCall}>
            {call.name}(
            {Object.entries(call.arguments)
              .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
              .join(", ")}
            )
          </code>
          {content && (
            <details className={styles.toolResult}>
              <summary>Ver respuesta del banco</summary>
              <pre>{pretty(content)}</pre>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}

function messageSteps(turn: Turn): Step[] {
  const ended = turn.status !== "streaming";
  const errored = turn.status === "error";
  const inputBlocked = turn.blocked === "input";
  const outputBlocked = turn.blocked === "output";
  const pastInput =
    turn.tools.length > 0 || (ended && !errored && !inputBlocked);

  const guardInput: StepState = inputBlocked
    ? "blocked"
    : pastInput
      ? "done"
      : errored
        ? "failed"
        : "running";
  const stopped = inputBlocked || errored;

  // con el mensaje bloqueado, la intención que llega es la de la negativa: el modelo nunca lo vio
  const intentState: StepState = inputBlocked
    ? "skipped"
    : turn.intent
      ? "done"
      : stopped
        ? "skipped"
        : guardInput === "done"
          ? "running"
          : "idle";

  const pending = turn.tools.some((tool) => tool.status === "pending_approval");
  const toolsState: StepState = turn.tools.some((tool) => !tool.status)
    ? "running"
    : pending
      ? "waiting"
      : turn.tools.length && turn.tools.every((tool) => tool.status === "error")
        ? "failed"
        : turn.tools.length
          ? "done"
          : ended
            ? "skipped"
            : "idle";

  const sourcesState: StepState = turn.citations.length
    ? "done"
    : ended
      ? "skipped"
      : "idle";
  const guardOutput: StepState = outputBlocked
    ? "blocked"
    : stopped
      ? "skipped"
      : ended
        ? "done"
        : turn.answer
          ? "running"
          : "idle";

  return [
    {
      title: "Revisión del mensaje",
      state: guardInput,
      body:
        guardInput === "blocked"
          ? "El guardrail lo marcó como un intento de manipulación. No se buscó en los documentos ni se llamó al modelo."
          : guardInput === "done"
            ? "El guardrail no encontró riesgo y dejó pasar el mensaje."
            : guardInput === "failed"
              ? "El turno falló antes de terminar la revisión."
              : "El guardrail revisa el mensaje antes de que llegue al modelo.",
    },
    {
      title: "Intención detectada",
      state: intentState,
      body: inputBlocked
        ? "No se clasificó: el mensaje no llegó al modelo."
        : turn.intent
          ? INTENT_LABEL[turn.intent]
          : intentState === "skipped"
            ? "No se clasificó."
            : "Esperando al modelo.",
    },
    {
      title: "Consultas al banco",
      state: toolsState,
      body: turn.tools.length ? (
        <ToolList tools={turn.tools} />
      ) : ended ? (
        "No necesitó datos del cliente."
      ) : (
        "Aún ninguna."
      ),
    },
    {
      title: "Fuentes consultadas",
      state: sourcesState,
      body: turn.citations.length ? (
        <ul className={styles.citations}>
          {turn.citations.map((citation) => (
            <li key={citation.chunk_id}>
              <span className={styles.citationFile}>{citation.source}</span>
              <span>{citation.section}</span>
            </li>
          ))}
        </ul>
      ) : ended ? (
        "No citó documentos del banco."
      ) : (
        "Aparecen al terminar la respuesta."
      ),
    },
    {
      title: "Revisión de la respuesta",
      state: guardOutput,
      body:
        guardOutput === "blocked"
          ? "El guardrail detuvo la respuesta del modelo y el cliente recibió un mensaje seguro."
          : guardOutput === "done"
            ? "El guardrail revisó la respuesta antes de entregarla."
            : guardOutput === "skipped"
              ? "No hubo respuesta del modelo que revisar."
              : "Se revisa cuando el modelo termina de escribir.",
    },
  ];
}

function decisionSteps(turn: Turn): Step[] {
  const ended = turn.status !== "streaming";
  return [
    {
      title: "Decisión del asesor",
      state: "done",
      body:
        turn.decision === "approve"
          ? "Aprobada."
          : "Rechazada: la acción no se ejecuta.",
    },
    {
      title: "Ejecución en el banco",
      state: turn.tools.length ? "done" : ended ? "skipped" : "running",
      body: turn.tools.length ? (
        <ToolList tools={turn.tools} />
      ) : ended ? (
        "No se ejecutó nada."
      ) : (
        "Ejecutando…"
      ),
    },
    {
      title: "Respuesta al cliente",
      state: turn.status === "error" ? "failed" : ended ? "done" : "running",
      body: ended
        ? "El modelo le cuenta al cliente qué pasó con su solicitud."
        : "El modelo está redactando.",
    },
  ];
}

export function Inspector({
  turn,
  sessionId,
  isLatest,
}: {
  turn: Turn | null;
  sessionId: string | null;
  isLatest: boolean;
}) {
  if (!turn) {
    const preview: [string, string][] = [
      [
        "Revisión del mensaje",
        "El guardrail decision-1 detiene los intentos de manipulación antes de que lleguen al modelo.",
      ],
      [
        "Intención detectada",
        "Pregunta sobre un producto, consulta de datos o una acción que cambia algo en el banco.",
      ],
      [
        "Consultas al banco",
        "Las tools del MCP: tarjetas del cliente, línea de crédito y solicitudes de aumento.",
      ],
      [
        "Fuentes consultadas",
        "Los documentos oficiales del banco que respaldan la respuesta.",
      ],
      [
        "Revisión de la respuesta",
        "El guardrail revisa lo que el modelo escribió antes de mostrarlo.",
      ],
    ];
    return (
      <div className={styles.panel}>
        <h2 className={styles.heading}>Recorrido del turno</h2>
        <p className={styles.lead}>
          Cuando envíes un mensaje, cada paso se marca aquí con lo que el agente
          hizo.
        </p>
        <ol className={styles.steps}>
          {preview.map(([title, text], index) => (
            <li
              key={title}
              className={styles.step}
              data-state="idle"
              style={railColors(index, preview.length)}
            >
              <span className={styles.node} aria-hidden="true" />
              <div className={styles.stepBody}>
                <h3 className={styles.stepTitle}>{title}</h3>
                <p className={styles.stepText}>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  const steps =
    turn.kind === "message" ? messageSteps(turn) : decisionSteps(turn);

  return (
    <div className={styles.panel}>
      <h2 className={styles.heading}>
        {isLatest
          ? "Recorrido del último turno"
          : "Recorrido del turno elegido"}
      </h2>
      <p className={styles.prompt}>{turn.prompt}</p>

      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li
            key={step.title}
            className={styles.step}
            data-state={step.state}
            style={railColors(index, steps.length)}
          >
            <span className={styles.node} aria-hidden="true" />
            <div className={styles.stepBody}>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <div className={styles.stepText}>{step.body}</div>
            </div>
          </li>
        ))}
      </ol>

      {turn.usage && (
        <dl className={styles.usage}>
          <div>
            <dt>Modelo</dt>
            <dd>{turn.usage.models.join(", ") || "Ninguno"}</dd>
          </div>
          <div>
            <dt>Llamadas al modelo</dt>
            <dd>{turn.usage.llm_calls}</dd>
          </div>
          <div>
            <dt>Tokens de entrada</dt>
            <dd>{turn.usage.prompt_tokens.toLocaleString("es-PE")}</dd>
          </div>
          <div>
            <dt>Tokens de salida</dt>
            <dd>{turn.usage.completion_tokens.toLocaleString("es-PE")}</dd>
          </div>
          <div>
            <dt>Tiempo del agente</dt>
            <dd>{(turn.usage.latency_ms / 1000).toFixed(1)} s</dd>
          </div>
          {turn.elapsedMs !== undefined && (
            <div>
              <dt>Tiempo total visto aquí</dt>
              <dd>{(turn.elapsedMs / 1000).toFixed(1)} s</dd>
            </div>
          )}
        </dl>
      )}

      {sessionId && <p className={styles.session}>Sesión {sessionId}</p>}
    </div>
  );
}
