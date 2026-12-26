export const WHATSAPP = "50375524443"; // +503 75524443

// USD (El Salvador is dollarized). Canvas on a wooden stretcher, edge-to-edge, ready to hang.
// Priced from local references (RAF 16x20 print $13.99, 16x20 canvas $15–38, 24x35 print $33.60, minimum wage $408.80/month):
// the 16x20 sits around a tenth of a minimum wage. Adjust freely, nothing else reads these numbers.
export const SIZES = [
  { id: "8x10", w: 8, h: 10, cm: "20 × 25 cm", price: 18 },
  { id: "12x16", w: 12, h: 16, cm: "30 × 41 cm", price: 28 },
  { id: "16x20", w: 16, h: 20, cm: "41 × 51 cm", price: 42 },
  { id: "24x36", w: 24, h: 36, cm: "61 × 91 cm", price: 79 },
];
export type Size = (typeof SIZES)[number];

// Estimates, not quotes: Correos de El Salvador charges $2.50 up to 3 kg nationwide (Nov 2025) and every canvas here weighs less,
// but a door-to-door courier costs more. Confirm with your carrier and adjust.
export const SHIPPING = [
  { id: "ssa", label: "Gran San Salvador", price: 3 },
  { id: "interior", label: "Resto del país", price: 5 },
];
export type Shipping = (typeof SHIPPING)[number];

// wa.me can only prefill text, not attach a file, so the portrait goes as a link.
// shortcut: that link is the clean image on fal's CDN, so anyone who reads the message can open it. Send an order code instead if that matters.
export const orderLink = (s: Size, ship: Shipping, style: string, image: string) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    `¡Hola! Quiero pedir mi cuadro de Pawtrait.\n\n` +
      `• Estilo: ${style}\n` +
      `• Tamaño: ${s.w}×${s.h} in (${s.cm}), lienzo\n` +
      `• Cuadro: $${s.price}\n` +
      `• Envío: ${ship.label} ($${ship.price})\n` +
      `• Total: $${s.price + ship.price}\n` +
      `• Imagen: ${image}\n\n` +
      `¿Cómo coordinamos el pago?`,
  )}`;
