import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL as L, fill } from "@/lib/legal";

export const metadata: Metadata = { title: "Política de privacidad — Pawtrait" };

export default function Privacidad() {
  return (
    <>
      <h1>Política de privacidad</h1>
      <p className="upd">Última actualización: {L.updated}</p>
      <p>
        Aquí explicamos qué datos tuyos tratamos, para qué, con quién los compartimos, cuánto tiempo los conservamos y cómo puedes
        pedir que los borremos. Se basa en la Ley para la Protección de Datos Personales de El Salvador. <mark>[COMPLETAR: verifica con abogado el nombre y los artículos aplicables]</mark>
      </p>

      <h2>1. Responsable</h2>
      <p>
        {fill(L.company)} ({fill(L.taxIds)}), marca {fill(L.brand)}. Domicilio: {fill(L.address)}. Correo de privacidad: {fill(L.email)}.
        Delegado de protección de datos: {fill(L.dpo)}.
      </p>

      <h2>2. Qué datos tratamos</h2>
      <ul>
        <li><b>Fotos que subes</b> y <b>retratos generados.</b></li>
        <li><b>Tu cuenta:</b> al entrar con Google guardamos tu correo y un identificador de usuario, para contar tus generaciones. La sesión se guarda en tu navegador.</li>
        <li><b>Datos de contacto y pedido</b>, solo si haces un pedido o nos escribes (por ejemplo por WhatsApp): nombre, teléfono, dirección de entrega, estado del pedido.</li>
        <li><b>Datos técnicos:</b> tu dirección IP y datos del navegador, para seguridad y para limitar abusos.</li>
        <li>
          <b>Historial de generaciones:</b> cada vez que generas un retrato guardamos el estilo elegido, la fecha, si salió bien o falló,
          el tipo y tamaño de tu foto, el enlace al retrato y una huella irreversible de tu dirección IP (no la IP en claro). No guardamos tu foto.
        </li>
        <li><b>Preferencias en tu dispositivo:</b> tema claro u oscuro y tu decisión sobre cookies (ver <Link href="/cookies">Cookies</Link>).</li>
      </ul>

      <h2>3. Para qué los usamos</h2>
      <ul>
        <li>Generar tu retrato y mostrártelo: es el servicio que nos pides.</li>
        <li>Gestionar pedidos, pagos, entregas y soporte.</li>
        <li>Proteger el servicio: limitar el número de vistas previas por persona y por día, y detectar abusos. Para eso usamos el historial de generaciones.</li>
        <li>Medir visitas, solo si aceptas las cookies opcionales.</li>
      </ul>
      <p>No vendemos tus datos ni usamos tus fotos para publicidad.</p>

      <h2>4. Qué pasa con tu foto (transparencia sobre la IA)</h2>
      <ol>
        <li>Tu navegador reduce el tamaño de la foto antes de enviarla.</li>
        <li>Nuestro servidor la revisa (tipo y tamaño) y la envía a <b>fal.ai</b>, nuestro proveedor de IA, que está en Estados Unidos.</li>
        <li>fal.ai la procesa con un modelo generativo y devuelve el retrato. Nosotros se lo mostramos en pantalla.</li>
      </ol>
      <ul>
        <li>
          Nosotros no guardamos tu foto ni la imagen del retrato en nuestros servidores. Del retrato solo guardamos el enlace en el historial de generaciones.{" "}
          <mark>[COMPLETAR: actualiza esta línea si empiezas a guardar imágenes, por ejemplo en Supabase Storage]</mark>
        </li>
        <li>
          fal.ai puede conservar las imágenes de forma temporal: {fill(L.retFal)}{" "}
          <mark>[COMPLETAR: confirma en la política de fal.ai que no usa tus imágenes para entrenar modelos]</mark>
        </li>
        <li>El retrato se muestra desde un enlace del CDN de fal.ai. Quien tenga ese enlace podría verlo, así que no lo compartas si quieres mantenerlo privado.</li>
        <li>Al cargar ese enlace, el CDN de fal.ai recibe tu dirección IP.</li>
        <li>Si subes una foto con personas, esos datos también pasan por este proceso. Por eso pedimos evitarlas.</li>
        <li>El retrato lo hace una IA; no tomamos decisiones sobre ti con ella.</li>
      </ul>

      <h2>5. Con quién los compartimos</h2>
      <ul>
        <li><b>fal.ai</b> (EE. UU.): procesamiento de imágenes con IA.</li>
        <li><b>Vercel</b> (EE. UU.): alojamiento del sitio.</li>
        <li>
          <b>Supabase:</b> base de datos donde guardamos el historial de generaciones y los contadores del límite de uso.{" "}
          <mark>[COMPLETAR: región donde alojas el proyecto de Supabase, p. ej. EE. UU.]</mark>
        </li>
        <li>{fill(L.payments)}</li>
        <li>{fill(L.carrier)}</li>
        <li>Autoridades, cuando la ley nos obligue.</li>
      </ul>
      <p>
        Esto implica que tus datos salen de El Salvador. Compartimos solo lo necesario con cada proveedor.{" "}
        <mark>[COMPLETAR: verifica con abogado los requisitos de la ley para transferencias internacionales]</mark>
      </p>

      <h2>6. Cuánto tiempo los conservamos</h2>
      <ul>
        <li><b>Foto y retrato en nuestros servidores:</b> no se guardan.</li>
        <li><b>Historial de generaciones (incluye la huella de tu IP):</b> {fill(L.retGenerations)}</li>
        <li><b>En fal.ai:</b> {fill(L.retFal)}</li>
        <li><b>Datos de pedido y facturación:</b> {fill(L.retOrders)}</li>
        <li><b>Correos y solicitudes:</b> {fill(L.retRequests)}</li>
        <li>
          <b>Tu IP:</b> no la guardamos en claro. Solo una huella irreversible, que sirve para contar tus vistas previas por hora; esos contadores se eliminan pasados unos 2 días.
          Registros técnicos del hosting: {fill(L.retLogs)}
        </li>
      </ul>

      <h2>7. Tus derechos</h2>
      <p>
        Puedes pedir acceso, rectificación, cancelación (supresión), oposición, portabilidad, limitación del tratamiento y que
        olvidemos tus datos, según lo que establece la ley.
      </p>
      <ul>
        <li><b>Cómo:</b> escribe a {fill(L.email)} con el asunto &quot;Datos personales&quot;, indica qué pides y prueba que eres tú (por ejemplo, con el correo de tu pedido).</li>
        <li><b>Plazo de respuesta:</b> {fill(L.responseDays)}</li>
        <li><b>Si no quedas conforme:</b> puedes acudir a {fill(L.authority)}</li>
      </ul>

      <h2>8. Cómo pedir que borremos tus datos</h2>
      <ol>
        <li>Escríbenos a {fill(L.email)} con el asunto &quot;Eliminar mis datos&quot;.</li>
        <li>Te confirmamos que eres tú y qué datos tenemos.</li>
        <li>Los borramos de nuestros sistemas en el plazo de arriba, salvo lo que la ley nos obligue a conservar (por ejemplo, facturas).</li>
        <li>Lo que esté en fal.ai se rige por su retención; podemos pedirles que lo eliminen si está a nuestro alcance.</li>
      </ol>

      <h2>9. Seguridad</h2>
      <p>
        Usamos conexión cifrada (HTTPS), validamos las fotos que recibes, limitamos el uso por persona y guardamos las claves de
        servicio solo en el servidor. Ningún sistema es 100 % seguro. Si hay una brecha que te afecte: {fill(L.breachNotice)}
      </p>

      <h2>10. Menores de edad</h2>
      <p>El servicio no está dirigido a menores de 18 años. Si eres menor, úsalo con autorización de tu madre, padre o tutor.</p>

      <h2>11. Cambios</h2>
      <p>Si cambiamos esta política, publicaremos la nueva versión aquí con su fecha.</p>
    </>
  );
}
