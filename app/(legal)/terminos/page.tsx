import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL as L, fill } from "@/lib/legal";

export const metadata: Metadata = { title: "Términos y condiciones — Pawtrait" };

export default function Terminos() {
  return (
    <>
      <h1>Términos y condiciones</h1>
      <p className="upd">Última actualización: {L.updated}</p>
      <p>
        Al usar {fill(L.brand)} aceptas estos términos. Son cortos a propósito. Si algo no te queda claro, escríbenos a {fill(L.email)}.
      </p>

      <h2>1. Quién ofrece el servicio</h2>
      <p>
        {fill(L.brand)} lo opera {fill(L.company)} ({fill(L.taxIds)}), con domicilio en {fill(L.address)}. Generamos retratos
        artísticos de mascotas con inteligencia artificial a partir de la foto que subes.
      </p>

      <h2>2. Tus fotos: tu responsabilidad</h2>
      <ul>
        <li>Sube solo fotos de tus mascotas, o de mascotas cuyo dueño te dio permiso.</li>
        <li>Debes tener derecho a usar la foto (la tomaste tú o tienes permiso de quien la tomó).</li>
        <li>Evita fotos donde salgan personas. Si salen, necesitas permiso de cada una (y de su madre, padre o tutor si son menores).</li>
        <li>No subas contenido ilegal, sexual, violento, de odio, ni que viole derechos de otras personas.</li>
        <li>Debes tener 18 años o más, o usar el servicio con autorización de tu madre, padre o tutor.</li>
      </ul>
      <p>
        Podemos rechazar una foto o bloquear el uso del servicio si incumples estas reglas. Eres responsable de los reclamos que
        surjan por las fotos que subes.
      </p>

      <h2>3. Cómo funciona la IA</h2>
      <p>
        El retrato lo genera automáticamente un modelo de IA de un tercero. Por eso el resultado puede variar entre intentos, puede
        no parecerse exactamente a tu mascota (marcas, colores, anatomía) y puede tener errores. La vista previa es una referencia,
        no una promesa de resultado idéntico. No usamos el resultado para tomar decisiones sobre ti.
      </p>

      <h2>4. A quién pertenecen las imágenes</h2>
      <ul>
        <li><b>Tu foto</b> sigue siendo tuya. Nos autorizas solo a procesarla para generar tu retrato (y a imprimirlo si pides un producto físico).</li>
        <li><b>El retrato generado:</b> puedes usarlo para fines personales: imprimirlo, regalarlo, compartirlo en redes. Uso comercial: {fill(L.commercialUse)}</li>
        <li>No usaremos tus fotos ni tus retratos en publicidad ni en nuestras redes sin tu permiso por escrito.</li>
        <li>La IA puede generar resultados parecidos para distintas personas, así que no garantizamos exclusividad.</li>
      </ul>

      <h2>5. Entregas</h2>
      <ul>
        <li><b>Vista previa:</b> gratis, en pantalla, normalmente en 10–30 segundos. Requiere entrar con tu cuenta de Google. Tienes 3 generaciones y cada una se recupera 3 días después de usarla. La vista previa lleva una marca de agua que no aparece en el producto físico.</li>
        <li><b>Descarga digital:</b> {fill(L.digitalDelivery)}</li>
        <li><b>Productos físicos (lienzos, impresos):</b> {fill(L.physicalDelivery)}</li>
      </ul>

      <h2>6. Cambios y reembolsos</h2>
      <ul>
        <li><b>Vista previa gratis:</b> no hay cobro, así que no hay nada que reembolsar. Puedes probar otros estilos u otras fotos.</li>
        <li><b>Cambios:</b> {fill(L.changes)}</li>
        <li>
          <b>Reembolsos:</b> si pagaste y el producto llega con un defecto evidente (imagen corrupta o con errores graves, producto
          dañado, pedido que no recibiste), lo repetimos o te devolvemos el dinero en {fill(L.refundDays)}.
        </li>
        <li>
          <b>Productos hechos a medida:</b> se fabrican con tu foto, así que no los devolvemos solo por cambio de opinión, salvo
          defecto o error nuestro. {fill(L.retractoNote)}
        </li>
        <li>
          <b>Tus derechos como consumidor:</b> la Ley de Protección al Consumidor te da derechos en compras por internet, como el
          retracto y la reversión de pagos. Estos términos no los limitan.
        </li>
        <li><b>Cómo pedirlo:</b> escribe a {fill(L.email)} con tu número de pedido y una captura o foto del problema.</li>
      </ul>

      <h2>7. Uso del servicio y disponibilidad</h2>
      <p>
        Limitamos cuántas vistas previas puedes generar para evitar abusos. No garantizamos que el servicio esté siempre disponible:
        puede fallar o pausarse por mantenimiento o por problemas de nuestros proveedores. Podemos cambiar o retirar estilos.
      </p>

      <h2>8. Límite de responsabilidad</h2>
      <p>
        Hasta donde permita la ley, no respondemos por daños indirectos (por ejemplo, ventas u oportunidades perdidas). Si algo sale
        mal por nuestra culpa, respondemos hasta lo que pagaste por ese pedido. Esto no afecta los derechos de consumidor que la ley
        te da y que no se pueden renunciar.
      </p>

      <h2>9. Privacidad y cookies</h2>
      <p>
        Cómo tratamos tus datos está en <Link href="/privacidad">Privacidad</Link> y <Link href="/cookies">Cookies</Link>.
      </p>

      <h2>10. Cambios a estos términos</h2>
      <p>
        Si los cambiamos, publicaremos la nueva versión aquí con su fecha. Si el cambio te afecta de forma importante, te lo
        avisaremos por {fill("[COMPLETAR: canal de aviso, p. ej. correo o aviso en el sitio]")}.
      </p>

      <h2>11. Ley aplicable</h2>
      <p>
        Estos términos se rigen por las leyes de El Salvador. Para conflictos, serán competentes los tribunales de {fill(L.jurisdiction)}.
        También puedes acudir a la Defensoría del Consumidor.
      </p>

      <h2>12. Contacto</h2>
      <p>{fill(L.company)} · {fill(L.address)} · {fill(L.email)}</p>
    </>
  );
}
