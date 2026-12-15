import type { Metadata } from 'next';
import Link from 'next/link';
import { APP_NAME } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Privacidad — ${APP_NAME}`,
  description: `Qué datos guarda ${APP_NAME} y cómo controlarlos.`,
};

export default function PrivacyPage() {
  return (
    <div className="max-w-lg mx-auto px-6 pt-10 pb-16 text-luna-text">
      <Link href="/" className="text-xs text-luna-text-muted">
        ← Volver
      </Link>
      <h1 className="text-2xl font-bold mt-4">Privacidad</h1>
      <p className="text-sm text-luna-text-muted mt-2">
        Tus datos de salud son tuyos. Esto es lo que hace {APP_NAME} con ellos.
      </p>

      <h2 className="text-base font-semibold mt-8">Qué guardamos</h2>
      <p className="text-sm text-luna-text-muted mt-2 leading-relaxed">
        Tu email (para entrar), tu nombre, la duración de tu ciclo y periodo, las fechas de tus
        periodos y lo que registres cada día: flujo, ánimo, energía, síntomas y notas. Si activas
        los avisos, guardamos también un identificador técnico de tu dispositivo para poder
        enviarlos.
      </p>

      <h2 className="text-base font-semibold mt-8">Cómo se protegen</h2>
      <p className="text-sm text-luna-text-muted mt-2 leading-relaxed">
        Los datos se almacenan en una base de datos con reglas de acceso por usuaria: solo tu cuenta
        puede leer y modificar tus registros. La conexión va cifrada.
      </p>

      <h2 className="text-base font-semibold mt-8">Lo que no hacemos</h2>
      <p className="text-sm text-luna-text-muted mt-2 leading-relaxed">
        No mostramos anuncios, no vendemos ni compartimos tus datos con terceros con fines
        comerciales y no usamos rastreadores publicitarios.
      </p>

      <h2 className="text-base font-semibold mt-8">Compartir con tu pareja</h2>
      <p className="text-sm text-luna-text-muted mt-2 leading-relaxed">
        Es opcional y lo controlas tú. El enlace solo muestra tu nombre de pila, la fase del ciclo y
        consejos para acompañarte; nunca síntomas, notas ni registros. Cualquiera que tenga el
        enlace puede verlo, así que envíalo solo a quien quieras. Puedes desactivarlo o generar uno
        nuevo en Ajustes y deja de funcionar al instante.
      </p>

      <h2 className="text-base font-semibold mt-8">Tu control</h2>
      <p className="text-sm text-luna-text-muted mt-2 leading-relaxed">
        En Ajustes puedes descargar todos tus datos en un archivo o borrar tu cuenta y todo lo
        asociado de forma permanente.
      </p>

      <p className="text-xs text-luna-text-dim mt-10 leading-relaxed">
        {APP_NAME} es una herramienta de seguimiento y bienestar. No es un producto sanitario ni
        sustituye el consejo médico, y sus predicciones son orientativas, no un método
        anticonceptivo.
      </p>
    </div>
  );
}
