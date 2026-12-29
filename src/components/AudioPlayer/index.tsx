import clsx from "clsx";
import * as React from "react";

import Button, { type ButtonTone } from "../Button";

export type AudioPlayerTone = ButtonTone;
export type AudioPlayerSize = "sm" | "md";

export interface AudioPlayerProps {
  /** Dirección del audio. Vacía: el botón queda deshabilitado. */
  src: string;
  /** Texto visible del botón; también nombra al botón para el lector de pantalla. */
  label: string;
  /** Duración en segundos; se muestra con un decimal («4.2 s»). */
  duration?: number;
  size?: AudioPlayerSize;
  tone?: AudioPlayerTone;
  /** Se llama cada vez que la reproducción arranca. */
  onPlay?: () => void;
  className?: string;
}

/** La instancia que está sonando ahora. Una sola por página, sin proveedor de contexto:
 * al arrancar otra, ésta se detiene. */
interface Instancia {
  detener: () => void;
  /** Número del último intento de reproducir; un rechazo de uno anterior se ignora. */
  intento: number;
  /** Verdadero mientras esta instancia está sonando. */
  activo: boolean;
}

let sonando: Instancia | null = null;

const AudioPlayer: React.FC<AudioPlayerProps> = ({
  src,
  label,
  duration,
  size = "md",
  tone,
  onPlay,
  className,
}) => {
  const audioRef = React.useRef<HTMLAudioElement>(null);
  // El estado se guarda junto con el `src` al que pertenece: si el `src` cambia, el
  // estado deja de valer solo, sin un efecto que lo reinicie.
  const [reproduciendo, setReproduciendo] = React.useState<string | null>(null);
  const [fallo, setFallo] = React.useState<string | null>(null);
  const activo = Boolean(src) && reproduciendo === src;
  const conFallo = Boolean(src) && fallo === src;

  const yo = React.useRef<Instancia>({ detener: () => undefined, intento: 0, activo: false });

  // Marca que esta instancia ya no suena (parada, terminada o fallida) y libera la referencia.
  const soltar = React.useCallback(() => {
    yo.current.activo = false;
    if (sonando === yo.current) sonando = null;
  }, []);

  // Pausa el elemento y deja el estado en «parado». Sólo toca el audio si sonaba.
  yo.current.detener = () => {
    yo.current.intento++;
    audioRef.current?.pause();
    setReproduciendo(null);
    soltar();
  };

  // Al cambiar `src` (también de o hacia vacío) o desmontar: reinicio de verdad. Se invalida
  // el intento en curso, se pausa si sonaba, se libera la referencia y se borran el estado
  // y el error, para que volver a un `src` anterior no reviva nada.
  React.useEffect(() => {
    const instancia = yo.current;
    // React suelta la referencia antes de correr la limpieza: hay que guardar el elemento ya.
    const audio = audioRef.current;
    return () => {
      instancia.intento++;
      if (instancia.activo) audio?.pause();
      instancia.activo = false;
      if (sonando === instancia) sonando = null;
      setReproduciendo(null);
      setFallo(null);
    };
  }, [src]);

  // Pausa, fin o error que llegan del propio elemento (medios, teclas del sistema, otra
  // pestaña…): invalidan el intento pendiente.
  const parar = () => {
    yo.current.intento++;
    setReproduciendo(null);
    soltar();
  };

  const fallar = () => {
    yo.current.intento++;
    setReproduciendo(null);
    setFallo(src);
    soltar();
  };

  const alternar = () => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    if (activo) {
      yo.current.detener();
      return;
    }
    if (sonando && sonando !== yo.current) sonando.detener();
    sonando = yo.current;
    yo.current.activo = true;
    setFallo(null);
    setReproduciendo(src);
    const miIntento = ++yo.current.intento;
    // Un intento ya cancelado (pausa, otro `src`) ignora su resolución o rechazo tardíos.
    // `onPlay` es un inicio efectivo: sólo cuando `play()` se cumple y el intento sigue vigente.
    Promise.resolve(audio.play()).then(
      () => {
        if (yo.current.intento === miIntento) onPlay?.();
      },
      () => {
        if (yo.current.intento === miIntento) fallar();
      },
    );
  };

  return (
    <div className={clsx("inline-flex items-center gap-2", className)}>
      <Button
        tone={tone}
        look="soft"
        size={size}
        iconLeft={activo ? "pause" : "play_arrow"}
        disabled={!src}
        aria-label={`${activo ? "Pausar" : "Reproducir"} ${label}`}
        aria-pressed={activo}
        onClick={alternar}
      >
        <span>{label}</span>
        {duration !== undefined && (
          <span className="opacity-70 tabular-nums">{`${duration.toFixed(1)} s`}</span>
        )}
      </Button>
      {src ? (
        <audio
          ref={audioRef}
          src={src}
          preload="none"
          onEnded={parar}
          onPause={(e) => {
            // Un `pause` atrasado de una reproducción anterior llega con el audio ya sonando
            // otra vez: no es de este intento y no se toca el estado.
            if (!e.currentTarget.paused) return;
            parar();
          }}
          onError={fallar}
        />
      ) : null}
      <span role="status" className="text-sm text-base-content/60">
        {conFallo ? "No se pudo reproducir" : ""}
      </span>
    </div>
  );
};

export default AudioPlayer;
