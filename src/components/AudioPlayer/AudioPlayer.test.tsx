import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AudioPlayer } from "../index";

const play = vi.fn<() => Promise<void>>();
const pause = vi.fn();

// jsdom no reproduce nada ni emite eventos de medios: el mock lleva `paused` al día y los
// eventos (`pause`, `ended`, `error`) los lanza cada prueba, cuando quiere, con `fireEvent`.
beforeEach(() => {
  play.mockReset().mockImplementation(function (this: HTMLMediaElement) {
    estaPausado.set(this, false);
    return Promise.resolve();
  });
  pause.mockReset().mockImplementation(function (this: HTMLMediaElement) {
    estaPausado.set(this, true);
  });
  HTMLMediaElement.prototype.play = play;
  HTMLMediaElement.prototype.pause = pause;
});

const estaPausado = new WeakMap<HTMLMediaElement, boolean>();
Object.defineProperty(HTMLMediaElement.prototype, "paused", {
  configurable: true,
  get(this: HTMLMediaElement) {
    return estaPausado.get(this) ?? true;
  },
});

afterEach(cleanup);

const boton = (nombre: RegExp) => screen.getByRole("button", { name: nombre });

describe("AudioPlayer", () => {
  it("muestra la etiqueta y la duración con un decimal", () => {
    render(<AudioPlayer src="/a.mp3" label="Pregunta 1" duration={4.23} />);
    expect(screen.getByText("Pregunta 1")).toBeTruthy();
    expect(screen.getByText("4.2 s")).toBeTruthy();
  });

  it("sin duración no pinta unidad", () => {
    render(<AudioPlayer src="/a.mp3" label="Pregunta 1" />);
    expect(screen.queryByText(/ s$/)).toBeNull();
  });

  it("al pulsar llama a audio.play() y cambia a Pausar", async () => {
    const onPlay = vi.fn();
    render(<AudioPlayer src="/a.mp3" label="Pregunta 1" onPlay={onPlay} />);
    const b = boton(/^Reproducir Pregunta 1$/);
    expect(b.getAttribute("aria-pressed")).toBe("false");
    expect(b.getAttribute("type")).toBe("button");
    await act(async () => {
      fireEvent.click(b);
    });
    expect(play).toHaveBeenCalledTimes(1);
    expect(onPlay).toHaveBeenCalledTimes(1);
    expect(boton(/^Pausar Pregunta 1$/).getAttribute("aria-pressed")).toBe("true");
  });

  it("al pulsar de nuevo pausa y vuelve a Reproducir; onPlay cuenta cada inicio", async () => {
    const onPlay = vi.fn();
    render(<AudioPlayer src="/a.mp3" label="P" onPlay={onPlay} />);
    await act(async () => {
      fireEvent.click(boton(/^Reproducir P$/));
    });
    await act(async () => {
      fireEvent.click(boton(/^Pausar P$/));
    });
    expect(pause).toHaveBeenCalled();
    expect(onPlay).toHaveBeenCalledTimes(1);
    await act(async () => {
      fireEvent.click(boton(/^Reproducir P$/));
    });
    expect(onPlay).toHaveBeenCalledTimes(2);
  });

  it("al terminar la reproducción vuelve a Reproducir", async () => {
    const { container } = render(<AudioPlayer src="/a.mp3" label="P" />);
    await act(async () => {
      fireEvent.click(boton(/^Reproducir P$/));
    });
    await act(async () => {
      fireEvent.ended(container.querySelector("audio")!);
    });
    expect(boton(/^Reproducir P$/).getAttribute("aria-pressed")).toBe("false");
  });

  it("al iniciar un segundo reproductor se pausa el primero", async () => {
    render(
      <>
        <AudioPlayer src="/a.mp3" label="Uno" />
        <AudioPlayer src="/b.mp3" label="Dos" />
      </>,
    );
    await act(async () => {
      fireEvent.click(boton(/^Reproducir Uno$/));
    });
    expect(boton(/^Pausar Uno$/)).toBeTruthy();
    await act(async () => {
      fireEvent.click(boton(/^Reproducir Dos$/));
    });
    expect(boton(/^Reproducir Uno$/)).toBeTruthy();
    expect(boton(/^Pausar Dos$/)).toBeTruthy();
    expect(pause).toHaveBeenCalledTimes(1);
  });

  it("con src vacío el botón está deshabilitado y no reproduce", () => {
    const { container } = render(<AudioPlayer src="" label="P" />);
    const b = boton(/^Reproducir P$/) as HTMLButtonElement;
    expect(b.disabled).toBe(true);
    fireEvent.click(b);
    expect(play).not.toHaveBeenCalled();
    expect(container.querySelector("audio")).toBeNull();
  });

  it("si play() rechaza vuelve a Reproducir, avisa con role=status y un clic reintenta", async () => {
    play.mockRejectedValueOnce(new Error("bloqueado"));
    render(<AudioPlayer src="/a.mp3" label="P" />);
    await act(async () => {
      fireEvent.click(boton(/^Reproducir P$/));
    });
    expect(boton(/^Reproducir P$/).getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByRole("status").textContent).toBe("No se pudo reproducir");
    await act(async () => {
      fireEvent.click(boton(/^Reproducir P$/));
    });
    expect(play).toHaveBeenCalledTimes(2);
    expect(boton(/^Pausar P$/)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("si el elemento dispara error vuelve a Reproducir y avisa", async () => {
    const { container } = render(<AudioPlayer src="/a.mp3" label="P" />);
    await act(async () => {
      fireEvent.click(boton(/^Reproducir P$/));
    });
    await act(async () => {
      fireEvent.error(container.querySelector("audio")!);
    });
    expect(boton(/^Reproducir P$/)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("No se pudo reproducir");
  });

  it("un rechazo tardío de un intento ya pausado no muestra error", async () => {
    let rechazar: (e: Error) => void = () => undefined;
    play.mockReturnValueOnce(new Promise<void>((_, rej) => (rechazar = rej)));
    render(<AudioPlayer src="/a.mp3" label="P" />);
    await act(async () => {
      fireEvent.click(boton(/^Reproducir P$/));
    });
    await act(async () => {
      fireEvent.click(boton(/^Pausar P$/));
    });
    await act(async () => rechazar(new Error("interrumpido")));
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("al desmontar sonando llama a pause; parado no", async () => {
    const { unmount } = render(<AudioPlayer src="/a.mp3" label="P" />);
    unmount();
    expect(pause).not.toHaveBeenCalled();
    const otro = render(<AudioPlayer src="/a.mp3" label="Q" />);
    await act(async () => {
      fireEvent.click(boton(/^Reproducir Q$/));
    });
    otro.unmount();
    expect(pause).toHaveBeenCalledTimes(1);
  });

  it("al desmontar el que sonaba, otro puede iniciar sin pausar uno ya ido", async () => {
    const a = render(<AudioPlayer src="/a.mp3" label="Uno" />);
    await act(async () => {
      fireEvent.click(boton(/^Reproducir Uno$/));
    });
    a.unmount();
    pause.mockClear();
    render(<AudioPlayer src="/b.mp3" label="Dos" />);
    await act(async () => {
      fireEvent.click(boton(/^Reproducir Dos$/));
    });
    expect(pause).not.toHaveBeenCalled();
  });

  it("si cambia src sonando, se detiene y se reinicia", async () => {
    const { rerender } = render(<AudioPlayer src="/a.mp3" label="P" />);
    await act(async () => {
      fireEvent.click(boton(/^Reproducir P$/));
    });
    rerender(<AudioPlayer src="/b.mp3" label="P" />);
    expect(pause).toHaveBeenCalledTimes(1);
    expect(boton(/^Reproducir P$/).getAttribute("aria-pressed")).toBe("false");
  });

  it("el audio no lleva controles nativos y no precarga", () => {
    const { container } = render(<AudioPlayer src="/a.mp3" label="P" />);
    const audio = container.querySelector("audio")!;
    expect(audio.hasAttribute("controls")).toBe(false);
    expect(audio.getAttribute("preload")).toBe("none");
  });

  describe("sincronía con el elemento", () => {
    it("un pause atrasado de la reproducción anterior no borra la nueva ni suelta la referencia", async () => {
      const { container } = render(<AudioPlayer src="/a.mp3" label="Uno" />);
      render(<AudioPlayer src="/b.mp3" label="Dos" />);
      const audio = container.querySelector("audio")!;
      await act(async () => {
        fireEvent.click(boton(/^Reproducir Uno$/));
      });
      await act(async () => {
        fireEvent.click(boton(/^Pausar Uno$/));
      });
      await act(async () => {
        fireEvent.click(boton(/^Reproducir Uno$/));
      });
      await act(async () => {
        fireEvent.pause(audio); // el del primer arranque, llega tarde
      });
      expect(boton(/^Pausar Uno$/).getAttribute("aria-pressed")).toBe("true");
      pause.mockClear();
      await act(async () => {
        fireEvent.click(boton(/^Reproducir Dos$/));
      });
      expect(pause).toHaveBeenCalledTimes(1);
      expect(boton(/^Reproducir Uno$/)).toBeTruthy();
    });

    it("una pausa desde fuera deja el botón en Reproducir", async () => {
      const { container } = render(<AudioPlayer src="/a.mp3" label="P" />);
      const audio = container.querySelector("audio")!;
      await act(async () => {
        fireEvent.click(boton(/^Reproducir P$/));
      });
      await act(async () => {
        audio.pause();
        fireEvent.pause(audio);
      });
      expect(boton(/^Reproducir P$/).getAttribute("aria-pressed")).toBe("false");
    });

    it("un rechazo que llega después de que el usuario pausó no muestra error", async () => {
      let rechazar: (e: Error) => void = () => undefined;
      play.mockImplementationOnce(() => new Promise<void>((_, rej) => (rechazar = rej)));
      const { container } = render(<AudioPlayer src="/a.mp3" label="P" />);
      const audio = container.querySelector("audio")!;
      await act(async () => {
        fireEvent.click(boton(/^Reproducir P$/));
      });
      await act(async () => {
        audio.pause();
        fireEvent.pause(audio);
      });
      await act(async () => rechazar(new Error("interrumpido")));
      expect(screen.getByRole("status").textContent).toBe("");
    });

    it("onPlay no se llama si play() rechaza", async () => {
      play.mockRejectedValueOnce(new Error("bloqueado"));
      const onPlay = vi.fn();
      render(<AudioPlayer src="/a.mp3" label="P" onPlay={onPlay} />);
      await act(async () => {
        fireEvent.click(boton(/^Reproducir P$/));
      });
      expect(onPlay).not.toHaveBeenCalled();
    });

    it("onPlay no se llama si una pausa cancela el intento antes de que play() se cumpla", async () => {
      let cumplir: () => void = () => undefined;
      play.mockImplementationOnce(() => new Promise<void>((res) => (cumplir = res)));
      const onPlay = vi.fn();
      render(<AudioPlayer src="/a.mp3" label="P" onPlay={onPlay} />);
      await act(async () => {
        fireEvent.click(boton(/^Reproducir P$/));
      });
      expect(onPlay).not.toHaveBeenCalled();
      await act(async () => {
        fireEvent.click(boton(/^Pausar P$/));
      });
      await act(async () => cumplir());
      expect(onPlay).not.toHaveBeenCalled();
    });

    it("onPlay se llama una vez por cada inicio efectivo", async () => {
      const onPlay = vi.fn();
      render(<AudioPlayer src="/a.mp3" label="P" onPlay={onPlay} />);
      for (let i = 0; i < 2; i++) {
        await act(async () => {
          fireEvent.click(boton(/^Reproducir P$/));
        });
        await act(async () => {
          fireEvent.click(boton(/^Pausar P$/));
        });
      }
      expect(onPlay).toHaveBeenCalledTimes(2);
    });

    it("tras un error en A, ir a B y volver a A no revive el mensaje", async () => {
      play.mockRejectedValueOnce(new Error("red"));
      const { rerender } = render(<AudioPlayer src="/a.mp3" label="P" />);
      await act(async () => {
        fireEvent.click(boton(/^Reproducir P$/));
      });
      expect(screen.getByRole("status").textContent).toBe("No se pudo reproducir");
      rerender(<AudioPlayer src="/b.mp3" label="P" />);
      rerender(<AudioPlayer src="/a.mp3" label="P" />);
      expect(screen.getByRole("status").textContent).toBe("");
    });

    it("reproducir A, pasar a vacío y volver a A deja Reproducir y libera a los demás", async () => {
      const { rerender } = render(<AudioPlayer src="/a.mp3" label="Uno" />);
      render(<AudioPlayer src="/b.mp3" label="Dos" />);
      await act(async () => {
        fireEvent.click(boton(/^Reproducir Uno$/));
      });
      rerender(<AudioPlayer src="" label="Uno" />);
      rerender(<AudioPlayer src="/a.mp3" label="Uno" />);
      expect(boton(/^Reproducir Uno$/).getAttribute("aria-pressed")).toBe("false");
      pause.mockClear();
      await act(async () => {
        fireEvent.click(boton(/^Reproducir Dos$/));
      });
      expect(pause).not.toHaveBeenCalled();
      expect(boton(/^Pausar Dos$/)).toBeTruthy();
    });
  });
});
