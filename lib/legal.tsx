import type { ReactNode } from "react";

// Fill every [COMPLETAR: …] before publishing. List what is left: grep -rn "COMPLETAR" app lib components
export const LEGAL = {
  brand: "[COMPLETAR: marca comercial]",
  company: "[COMPLETAR: razón social]",
  taxIds: "[COMPLETAR: NIT y NRC]",
  address: "[COMPLETAR: dirección en El Salvador]",
  email: "[COMPLETAR: correo de contacto y de privacidad]",
  jurisdiction: "[COMPLETAR: ciudad o departamento, p. ej. San Salvador]",
  updated: "16 de diciembre de 2026",
  // privacy
  dpo: "[COMPLETAR: delegado de protección de datos, si aplica]",
  authority: "[COMPLETAR: autoridad de protección de datos personales; verificar en la ley vigente]",
  responseDays: "[COMPLETAR: plazo de respuesta a solicitudes; las fuentes hablan de 20 días hábiles tras la reforma de 2025, verificar]",
  retFal: "[COMPLETAR: cuánto tiempo conserva fal.ai las imágenes; verificar en su política]",
  retOrders: "[COMPLETAR: años que conservas datos de pedidos y facturación, según tus obligaciones tributarias]",
  retGenerations: "[COMPLETAR: días que conservas el historial de generaciones (estilo, fecha, enlace al retrato, huella de IP)]",
  retRequests: "[COMPLETAR: tiempo que conservas correos y solicitudes de soporte]",
  retLogs: "[COMPLETAR: días de registros técnicos de Vercel u otro hosting]",
  payments: "[COMPLETAR: procesador de pagos, si cobras]",
  carrier: "[COMPLETAR: empresa de envíos, si vendes productos físicos]",
  breachNotice: "[COMPLETAR: cómo y en qué plazo avisas de una brecha de seguridad]",
  // terms
  commercialUse: "[COMPLETAR: define si el cliente puede usar el retrato con fines comerciales; antes verifica los términos de fal.ai y del modelo]",
  digitalDelivery: "[COMPLETAR: formato, resolución y plazo de la descarga digital, si la vendes]",
  physicalDelivery: "[COMPLETAR: plazos de producción y envío dentro de El Salvador y al exterior, si vendes lienzos o impresos]",
  changes: "[COMPLETAR: cuántas regeneraciones o cambios de estilo incluye un pedido pagado]",
  refundDays: "[COMPLETAR: plazo de reembolso, p. ej. 15 días]",
  retractoNote: "[COMPLETAR: verificar con abogado cómo convive esta regla con el derecho de retracto de la Ley de Protección al Consumidor]",
};

// Highlights unfilled placeholders and turns a bare email into a link.
export function fill(s: string): ReactNode {
  if (s.startsWith("[COMPLETAR")) return <mark>{s}</mark>;
  return s.includes("@") && !s.includes(" ") ? <a href={`mailto:${s}`}>{s}</a> : s;
}
