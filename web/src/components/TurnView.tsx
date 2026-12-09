"use client";

import Image from "next/image";

import { actionFields } from "@/lib/actions";
import { TOOL_LABEL } from "@/lib/agent-types";
import type { Turn } from "@/lib/turns";

import styles from "./TurnView.module.css";

interface Props {
  turn: Turn;
  selected: boolean;
  onSelect: () => void;
  onOpenAdvisor: () => void;
}

export function TurnView({
  turn,
  selected,
  onSelect,
  onOpenAdvisor,
}: Props) {
  const action = turn.pendingAction;
  const waiting = turn.status === "streaming" && !turn.answer;

  return (
    <article className={styles.turn}>
      {turn.kind === "message" ? (
        <p className={styles.user}>{turn.prompt}</p>
      ) : (
        <p className={styles.decisionNote} data-decision={turn.decision}>
          {turn.prompt}
        </p>
      )}

      <div className={styles.agentRow}>
        <Image
          className={styles.avatar}
          src="/credicorp-logo.png"
          alt=""
          width={26}
          height={26}
        />
        <div
          className={styles.agent}
          data-selected={selected}
          data-blocked={!!turn.blocked}
        >
          {waiting && (
            <p className={styles.thinking} role="status">
              {turn.tools.length
                ? "Consultando al banco…"
                : turn.kind === "decision"
                  ? "Ejecutando la decisión del asesor…"
                  : "Pensando…"}
            </p>
          )}

          {turn.blocked && (
            <p className={styles.blockedNote}>
              <ShieldIcon />
              {turn.blocked === "input"
                ? "El guardrail detuvo este mensaje antes de que llegara al modelo."
                : "El guardrail detuvo la respuesta del modelo antes de mostrarla."}
            </p>
          )}

          {turn.answer && (
            <p
              className={styles.answer}
              aria-live={turn.status === "streaming" ? "polite" : undefined}
            >
              {turn.answer}
              {turn.status === "streaming" && (
                <span className={styles.caret} aria-hidden="true" />
              )}
            </p>
          )}

          {turn.status === "error" && (
            <p className={styles.error} role="alert">
              {turn.error}
            </p>
          )}

          {turn.citations.length > 0 && (
            <ol className={styles.sources} aria-label="Fuentes">
              {turn.citations.map((citation) => (
                <li key={citation.chunk_id}>
                  <span className={styles.sourceSection}>
                    {citation.section}
                  </span>
                  <span className={styles.sourceFile}>{citation.source}</span>
                </li>
              ))}
            </ol>
          )}

          {action && (
            <div
              className={styles.approval}
              data-state={turn.actionState ?? "pending"}
            >
              <h3 className={styles.approvalTitle}>
                {turn.actionState === "approved"
                  ? "Un asesor aprobó tu solicitud"
                  : turn.actionState === "rejected"
                    ? "Un asesor rechazó tu solicitud"
                    : "Tu solicitud está en revisión"}
              </h3>
              <p className={styles.approvalLead}>
                {TOOL_LABEL[action.name] ?? action.name}.{" "}
                {turn.actionState === "approved" ||
                turn.actionState === "rejected"
                  ? "Abajo te contamos qué pasó."
                  : "Un asesor del banco la revisa antes de ejecutarla; el agente no la ejecuta solo."}
              </p>
              <dl className={styles.arguments}>
                {actionFields(action.arguments).map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              {turn.actionState !== "approved" &&
                turn.actionState !== "rejected" && (
                  <button
                    type="button"
                    className={styles.advisorLink}
                    onClick={onOpenAdvisor}
                  >
                    Abrir la vista del asesor
                  </button>
                )}
            </div>
          )}

          {turn.status !== "streaming" && (
            <button
              type="button"
              className={styles.trace}
              onClick={onSelect}
              aria-pressed={selected}
            >
              {selected ? "Mostrando su recorrido" : "Ver qué hizo el agente"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function ShieldIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="shield"
    >
      <path
        d="M8 1.5 2.75 3.5v4c0 3.2 2.2 5.6 5.25 7 3.05-1.4 5.25-3.8 5.25-7v-4L8 1.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M6 6l4 4M10 6l-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
