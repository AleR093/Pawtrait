"use client";
import { useState } from "react";
import { orderLink, SHIPPING, SIZES } from "@/lib/order";
import Protected from "./Protected";

export default function OrderPanel({ url, style }: { url: string; style: string }) {
  const [id, setId] = useState("12x16");
  const [shipId, setShipId] = useState(SHIPPING[0].id);
  const size = SIZES.find((s) => s.id === id)!;
  const ship = SHIPPING.find((s) => s.id === shipId)!;
  const widest = Math.max(...SIZES.map((s) => s.w));

  return (
    <section className="order" aria-labelledby="order-h">
      <h2 id="order-h">Llévalo a tu pared</h2>
      <p className="sub">Impreso en lienzo con bastidor de madera, listo para colgar.</p>

      <div className="wall">
        {/* width follows the real size, so 24×36 looks bigger than 8×10 */}
        <div className="canvas" style={{ aspectRatio: `${size.w}/${size.h}`, width: `${38 + (62 * size.w) / widest}%` }}>
          <Protected src={url} alt={`Vista previa del cuadro de ${size.w}×${size.h} pulgadas`} />
        </div>
      </div>

      <div className="sizes" role="radiogroup" aria-label="Tamaño del cuadro">
        {SIZES.map((s) => (
          <button key={s.id} role="radio" aria-checked={s.id === id} className={s.id === id ? "on" : ""} onClick={() => setId(s.id)}>
            <b>{s.w}×{s.h} in</b>
            <small>{s.cm}</small>
            <span>${s.price}</span>
          </button>
        ))}
      </div>

      <div className="sizes ship" role="radiogroup" aria-label="Zona de envío">
        {SHIPPING.map((s) => (
          <button key={s.id} role="radio" aria-checked={s.id === shipId} className={s.id === shipId ? "on" : ""} onClick={() => setShipId(s.id)}>
            <b>{s.label}</b>
            <small>Envío</small>
            <span>${s.price}</span>
          </button>
        ))}
      </div>

      <a className="btn" href={orderLink(size, ship, style, url)} target="_blank" rel="noreferrer">
        Pedir por WhatsApp · ${size.price + ship.price}
      </a>
      <p className="fine">Total con envío. Se abre WhatsApp con tu pedido listo y ahí coordinamos el pago y la entrega. La marca de agua no sale en el cuadro.</p>
    </section>
  );
}
