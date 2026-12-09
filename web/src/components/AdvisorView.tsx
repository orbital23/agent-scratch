"use client";

import { actionFields } from "@/lib/actions";
import type { Decision } from "@/lib/agent-types";
import { TOOL_LABEL } from "@/lib/agent-types";
import type { Turn } from "@/lib/turns";

import styles from "./AdvisorView.module.css";

const STATUS_LABEL = {
  pending: "Por revisar",
  deciding: "Enviando decisión",
  failed: "Por revisar",
  approved: "Aprobada",
  rejected: "Rechazada",
} as const;

/** Los mensajes del cliente que llevaron a la solicitud: el pedido suele venir un turno antes de confirmarlo con un "sí". */
function context(turns: Turn[], request: Turn): string[] {
  const upTo = turns.slice(0, turns.indexOf(request) + 1);
  return upTo
    .filter((turn) => turn.kind === "message")
    .slice(-2)
    .map((turn) => turn.prompt);
}

/** La bandeja del asesor: las acciones sensibles de la conversación esperan aquí su decisión. */
export function AdvisorView({
  turns,
  canDecide,
  onDecide,
}: {
  turns: Turn[];
  canDecide: boolean;
  onDecide: (turn: Turn, decision: Decision) => void;
}) {
  const requests = turns.filter((turn) => turn.pendingAction).reverse();
  const pending = requests.filter(
    (turn) => !turn.actionState || turn.actionState === "failed",
  ).length;

  return (
    <div className={styles.panel}>
      <h2 className={styles.heading}>Vista del asesor</h2>
      <p className={styles.lead}>
        {requests.length === 0
          ? "Cuando el cliente pida un cambio en su tarjeta, como un aumento de línea, la solicitud llega aquí. El agente no la ejecuta hasta que un asesor decida."
          : pending === 0
            ? "No quedan solicitudes por revisar."
            : pending === 1
              ? "Una solicitud espera tu decisión. El agente no la ejecuta hasta que decidas."
              : `${pending} solicitudes esperan tu decisión. El agente no las ejecuta hasta que decidas.`}
      </p>

      {requests.length > 0 && (
        <ul className={styles.requests}>
          {requests.map((turn) => {
            const action = turn.pendingAction!;
            const state = turn.actionState ?? "pending";
            const open = state === "pending" || state === "failed";
            return (
              <li key={turn.id} className={styles.request} data-state={state}>
                <div className={styles.requestHead}>
                  <h3 className={styles.requestTitle}>
                    {TOOL_LABEL[action.name] ?? action.name}
                  </h3>
                  <span className={styles.status}>{STATUS_LABEL[state]}</span>
                </div>

                <figure className={styles.quote}>
                  <figcaption>Lo que escribió el cliente</figcaption>
                  {context(turns, turn).map((message, index) => (
                    <blockquote key={index}>{message}</blockquote>
                  ))}
                </figure>

                <dl className={styles.fields}>
                  {actionFields(action.arguments).map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>

                {open && (
                  <>
                    <p className={styles.consequence}>
                      Al aprobar, la solicitud se registra en el banco de prueba
                      del taller. Al rechazar, no se ejecuta nada.
                    </p>
                    {state === "failed" && (
                      <p className={styles.error} role="alert">
                        No llegó tu decisión: {turn.actionError}. Vuelve a
                        intentarlo.
                      </p>
                    )}
                    <div className={styles.actions}>
                      <button
                        type="button"
                        className={styles.approve}
                        disabled={!canDecide}
                        onClick={() => onDecide(turn, "approve")}
                      >
                        Aprobar solicitud
                      </button>
                      <button
                        type="button"
                        className={styles.reject}
                        disabled={!canDecide}
                        onClick={() => onDecide(turn, "reject")}
                      >
                        Rechazar
                      </button>
                    </div>
                  </>
                )}
                {state === "deciding" && (
                  <p className={styles.consequence} role="status">
                    Enviando tu decisión al agente…
                  </p>
                )}
                {(state === "approved" || state === "rejected") && (
                  <p className={styles.consequence}>
                    {state === "approved"
                      ? "Aprobaste la solicitud y el agente le respondió al cliente."
                      : "Rechazaste la solicitud: no se ejecutó nada y el agente le respondió al cliente."}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
