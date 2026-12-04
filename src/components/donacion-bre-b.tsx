'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Download, Heart } from 'lucide-react';
import { track } from '@/lib/analytics';

const QR_SRC = '/bre-b-qr.png';
const LLAVE = '@vbarrera';
const MONTOS = ['$1.000', '$2.000', '$5.000'];

/* El QR va sobre fondo blanco con margen: en el tema oscuro necesita contraste para escanearse. */
function Qr({ className, lazy }: { className: string; lazy?: boolean }) {
  return (
    <img
      src={QR_SRC}
      width={620}
      height={616}
      alt="Código QR Bre-B para donar al proyecto"
      loading={lazy ? 'lazy' : undefined}
      className={`rounded-xl bg-white p-3 ${className}`}
    />
  );
}

/* Desde el celular no se puede escanear la propia pantalla: se copia la llave. */
function Llave({ variant }: { variant: string }) {
  const [copiada, setCopiada] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        // Si el navegador niega el portapapeles, la llave queda seleccionable a mano.
        try {
          await navigator.clipboard.writeText(LLAVE);
        } catch {
          return;
        }
        track('donacion_llave_copiar', { variant });
        setCopiada(true);
        setTimeout(() => setCopiada(false), 2000);
      }}
      className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-[#06b6d4] to-[#0891b2] px-4 py-2 text-sm font-semibold text-white hover:from-[#22d3ee] hover:to-[#06b6d4] transition-colors"
    >
      <span>
        Llave Bre-B: <span className="select-all">{LLAVE}</span>
      </span>
      {copiada ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      <span aria-live="polite" className="text-xs">
        {copiada ? '¡Copiada!' : 'Copiar'}
      </span>
    </button>
  );
}

function Descargar({ variant }: { variant: string }) {
  return (
    <a
      href={QR_SRC}
      download="bre-b-qr-donacion.png"
      onClick={() => track('donacion_qr_descargar', { variant })}
      className="inline-flex items-center gap-1.5 rounded-md border border-[#06b6d4]/40 px-3 py-2 text-xs font-semibold text-[#22d3ee] hover:bg-[#06b6d4]/10 transition-colors"
    >
      <Download className="w-3.5 h-3.5" />
      Descargar QR
    </a>
  );
}

export function DonacionBreB({
  variant,
  grupo,
}: {
  variant: 'resultado' | 'pagina' | 'cargando' | 'barra' | 'footer';
  grupo?: string;
}) {
  useEffect(() => {
    if (variant === 'resultado' || variant === 'pagina' || variant === 'cargando') {
      track('donacion_qr_visto', { variant, grupo: grupo ?? 'desconocido' });
    }
  }, [variant, grupo]);

  /* Barra fija al fondo del modal: siempre visible aunque no hagan scroll hasta el QR. */
  if (variant === 'barra') {
    return (
      <div className="sticky -bottom-6 z-10 -mx-6 -mb-6 flex items-center justify-between gap-3 rounded-b-lg border-t border-[#06b6d4]/30 bg-[#0c1120]/95 px-6 py-3 backdrop-blur">
        <p className="flex items-center gap-2 text-xs sm:text-sm text-[#e2e8f0]">
          <Heart className="w-4 h-4 shrink-0 text-[#22d3ee]" />
          <span>
            ¿Te sirvió? Apoya desde <strong>$1.000</strong>
          </span>
        </p>
        <button
          type="button"
          onClick={() => {
            track('donacion_barra_click');
            document
              .getElementById('donacion-qr')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className="shrink-0 rounded-md bg-gradient-to-r from-[#06b6d4] to-[#0891b2] px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-[#06b6d4]/20 hover:from-[#22d3ee] hover:to-[#06b6d4] transition-colors"
        >
          Ver QR
        </button>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <details
        className="max-w-sm mx-auto mb-4 text-center group"
        onToggle={(e) => {
          if (e.currentTarget.open) track('donacion_footer_abierto');
        }}
      >
        <summary className="cursor-pointer list-none inline-flex items-center gap-1.5 text-xs font-medium text-[#22d3ee] hover:text-[#06b6d4] transition-colors">
          <Heart className="w-3.5 h-3.5" />
          Apoya el proyecto desde $1.000
        </summary>
        <div className="mt-3 flex flex-col items-center gap-3">
          <Llave variant={variant} />
          <Qr lazy className="w-48" />
          <p className="text-xs text-[#94a3b8] leading-relaxed">
            Aporte voluntario por Bre-B. Copia la llave y pégala en la app de tu
            banco, o escanea el QR.
          </p>
          <Descargar variant={variant} />
        </div>
      </details>
    );
  }

  return (
    <section
      id={variant === 'resultado' ? 'donacion-qr' : undefined}
      aria-label="Apoya el proyecto"
      className="rounded-lg border border-[#06b6d4]/20 bg-[#06b6d4]/5 p-5"
    >
      <div className="flex flex-col sm:flex-row items-center gap-5">
        <Qr className="w-56 sm:w-60 shrink-0" />
        <div className="text-center sm:text-left space-y-3">
          <h3 className="flex items-center justify-center sm:justify-start gap-2 text-base font-bold text-[#e2e8f0]">
            <Heart className="w-4 h-4 text-[#22d3ee]" />
            {variant === 'cargando'
              ? 'Mientras consultamos, apoya el proyecto'
              : 'Tu consulta fue gratis. Ayúdanos a mantenerla así'}
          </h3>
          <p className="text-sm text-[#cbd5e1] leading-relaxed">
            {variant === 'cargando' ? (
              <>
                Este servicio es gratis y crece con aportes voluntarios{' '}
                <strong>desde $1.000 COP</strong>. Con tu apoyo seguimos
                sumando información para que consultes al instante.
              </>
            ) : (
              <>
                Si te sirvió, aporta de forma voluntaria{' '}
                <strong>desde $1.000 COP</strong>. Con tu aporte mantenemos el
                servicio rápido y sumamos más información para que consultes al
                instante, como acabas de hacerlo.
              </>
            )}
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="text-[11px] uppercase tracking-wider text-[#64748b]">
              Sugerido
            </span>
            {MONTOS.map((m) => (
              <span
                key={m}
                className="rounded-full border border-[#06b6d4]/30 bg-[#06b6d4]/10 px-3 py-1 text-xs font-semibold text-[#22d3ee]"
              >
                {m}
              </span>
            ))}
          </div>
          <p className="text-xs text-[#94a3b8] leading-relaxed">
            <span className="sm:hidden">
              Desde el celular: copia la llave y pégala en la sección Bre-B de tu
              app bancaria.
            </span>
            <span className="hidden sm:inline">
              Escanéalo con la cámara o la app de tu banco, o usa la llave, e
              ingresa el valor que quieras.
            </span>
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <Llave variant={variant} />
            <Descargar variant={variant} />
          </div>
          <p className="text-[11px] text-[#64748b]">
            Aporte voluntario: no es requisito para consultar ni para tu certificado.
          </p>
        </div>
      </div>
    </section>
  );
}
