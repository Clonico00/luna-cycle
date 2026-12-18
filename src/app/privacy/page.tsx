import type { Metadata } from 'next';
import Link from 'next/link';
import { APP_NAME } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Privacidad y condiciones — ${APP_NAME}`,
  description: `Qué datos guarda ${APP_NAME}, quién los trata y cómo controlarlos.`,
};

const H2 = 'font-serif font-light text-2xl mt-10';
const P = 'text-sm text-luna-text-muted mt-3 leading-relaxed';
const LI = 'text-sm text-luna-text-muted leading-relaxed';
const CONTACT_URL = 'https://github.com/Clonico00/luna-cycle/issues';

export default function PrivacyPage() {
  return (
    <div className="max-w-lg mx-auto px-6 pt-10 pb-16 text-luna-text">
      <Link href="/" className="text-xs uppercase tracking-[0.14em] text-luna-text-muted">
        Volver
      </Link>
      <h1 className="font-serif font-light text-4xl mt-6">Privacidad y condiciones</h1>
      <p className={P}>
        Tus datos de salud son tuyos. Esto es lo que hace {APP_NAME} con ellos, explicado sin
        rodeos.
      </p>

      <h2 className={H2}>Quién es el responsable</h2>
      <p className={P}>
        Javier Martínez García, desarrollador de {APP_NAME} (proyecto personal). Para cualquier duda
        o petición sobre tus datos puedes escribir en{' '}
        <a href={CONTACT_URL} className="underline" rel="noopener noreferrer">
          la página de contacto del proyecto
        </a>
        .
      </p>

      <h2 className={H2}>Qué datos guardamos</h2>
      <ul className="mt-3 space-y-1.5 list-disc pl-5">
        <li className={LI}>Tu email, para que puedas entrar.</li>
        <li className={LI}>Tu nombre y la duración de tu ciclo y de tu periodo.</li>
        <li className={LI}>Las fechas de tus periodos.</li>
        <li className={LI}>
          Lo que anotes cada día: cómo te sientes, dolor, flujo, energía y notas.
        </li>
        <li className={LI}>
          Si activas los avisos, un identificador técnico de tu dispositivo para poder enviarlos.
        </li>
      </ul>
      <p className={P}>
        Son datos de salud, una categoría especial. Los tratamos solo con tu consentimiento
        explícito, que das al crear tu cuenta y puedes retirar en cualquier momento borrando tu
        cuenta. Los usamos únicamente para mostrarte tu ciclo y enviarte los avisos que actives.
      </p>

      <h2 className={H2}>Quién más interviene</h2>
      <p className={P}>
        Para funcionar usamos proveedores que tratan datos por encargo nuestro y solo para ese fin:
        Supabase (base de datos y acceso, con servidores en la Unión Europea), Vercel (alojamiento
        de la web) y un servicio de envío de correo para tus enlaces de acceso. Los avisos pasan por
        el servicio de notificaciones de tu navegador o sistema (Google, Apple, Mozilla o
        Microsoft).
      </p>

      <h2 className={H2}>Cómo se protegen</h2>
      <p className={P}>
        Cada cuenta solo puede leer y modificar sus propios registros, y la conexión va cifrada. El
        bloqueo con PIN de la app es una barrera de privacidad en tu dispositivo, no un cifrado de
        los datos.
      </p>

      <h2 className={H2}>Lo que no hacemos</h2>
      <p className={P}>
        No mostramos anuncios, no vendemos ni cedemos tus datos con fines comerciales y no usamos
        rastreadores publicitarios.
      </p>

      <h2 className={H2}>Compartir con tu pareja</h2>
      <p className={P}>
        Es opcional y lo controlas tú. El enlace solo muestra tu nombre de pila, la fase del ciclo y
        consejos para acompañarte; nunca síntomas, notas ni registros. Cualquiera que tenga el
        enlace puede verlo, así que envíalo solo a quien quieras. Puedes desactivarlo o generar uno
        nuevo en Ajustes y deja de funcionar al instante.
      </p>

      <h2 className={H2}>Cuánto tiempo los guardamos</h2>
      <p className={P}>
        Mientras tengas la cuenta. Si la borras, todos tus datos se eliminan de forma permanente.
        Las copias que puedan quedar en los sistemas de los proveedores desaparecen en sus ciclos
        habituales de borrado.
      </p>

      <h2 className={H2}>Tus derechos</h2>
      <p className={P}>
        Puedes acceder a tus datos, corregirlos, descargarlos y borrarlos. En Ajustes puedes
        descargar todo en un archivo o eliminar tu cuenta y todo lo asociado. También puedes
        oponerte o limitar el tratamiento escribiéndonos. Si crees que no tratamos bien tus datos,
        puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).
      </p>

      <h2 className={H2}>Condiciones de uso</h2>
      <ul className="mt-3 space-y-1.5 list-disc pl-5">
        <li className={LI}>{APP_NAME} es para personas de 16 años o más.</li>
        <li className={LI}>
          Es una herramienta de seguimiento y bienestar. No es un producto sanitario ni sustituye el
          consejo médico.
        </li>
        <li className={LI}>
          Las predicciones son orientativas y se basan en tus propios datos. No son un método
          anticonceptivo ni sirven para diagnosticar nada.
        </li>
        <li className={LI}>
          Se ofrece tal cual, sin garantías. Haremos lo posible por que funcione siempre, pero puede
          haber interrupciones. Te recomendamos descargar tus datos de vez en cuando.
        </li>
      </ul>

      <p className="text-xs text-luna-text-dim mt-10">Última actualización: diciembre de 2026.</p>
    </div>
  );
}
