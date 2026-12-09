/** Cómo se leen los datos de una acción sensible, igual en el chat y en la vista del asesor. */
const ARGUMENT_LABEL: Record<string, string> = {
  card_id: "Tarjeta",
  customer_id: "Cliente",
  requested_limit: "Nueva línea solicitada",
};

function formatArgument(key: string, value: unknown): string {
  if (key === "requested_limit" && typeof value === "number") {
    return `S/ ${value.toLocaleString("es-PE", { minimumFractionDigits: 2 })}`;
  }
  return typeof value === "string" ? value : JSON.stringify(value);
}

export function actionFields(args: Record<string, unknown>): [string, string][] {
  return Object.entries(args).map(([key, value]) => [ARGUMENT_LABEL[key] ?? key, formatArgument(key, value)]);
}
