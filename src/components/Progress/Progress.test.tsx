import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Progress } from "../index";

afterEach(cleanup);

describe("Progress", () => {
  it("a secas sigue siendo solo la barra, con su nombre por omisión", () => {
    const { container } = render(<Progress value={40} />);
    expect(container.firstElementChild?.tagName).toBe("PROGRESS");
    expect(container.querySelector(".progress-row")).toBeNull();
    expect(screen.getByRole("progressbar", { name: "Progress" })).toBeTruthy();
  });

  it("respeta el aria-label de siempre", () => {
    render(<Progress value={40} aria-label="Avance" />);
    expect(screen.getByRole("progressbar", { name: "Avance" })).toBeTruthy();
  });

  it("con label, la barra se nombra por su rótulo", () => {
    render(<Progress value={24} max={100} label="Completas" />);
    const barra = screen.getByRole("progressbar", { name: "Completas" });
    expect(barra.getAttribute("aria-label")).toBeNull();
    expect(barra.closest(".progress-row")).not.toBeNull();
  });

  it("el pie y el valor describen a la barra", () => {
    render(
      <Progress
        value={24}
        label="Completas"
        hint="terminaron la encuesta"
        valueLabel="2,760 · 24%"
      />,
    );
    const barra = screen.getByRole("progressbar", { name: "Completas" });
    const descripcion = barra
      .getAttribute("aria-describedby")!
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(descripcion).toEqual(["terminaron la encuesta", "2,760 · 24%"]);
    expect(screen.getByText("2,760 · 24%").className).toContain("progress-row-value");
  });

  it("un aria-label explícito gana al rótulo", () => {
    render(<Progress value={1} label="Completas" aria-label="Otra cosa" />);
    expect(
      screen.getByRole("progressbar", { name: "Otra cosa" }).getAttribute("aria-labelledby"),
    ).toBeNull();
  });

  it("solo con valueLabel conserva un nombre", () => {
    render(<Progress value={1} valueLabel="1%" />);
    expect(screen.getByRole("progressbar", { name: "Progress" })).toBeTruthy();
  });

  it("el pie sin rótulo no se pinta", () => {
    render(<Progress value={1} hint="suelto" />);
    expect(screen.queryByText("suelto")).toBeNull();
  });

  it("dos barras con rótulo no comparten ids", () => {
    render(
      <>
        <Progress value={1} label="A" valueLabel="1" />
        <Progress value={2} label="B" valueLabel="2" />
      </>,
    );
    const ids = screen.getAllByRole("progressbar").map((p) => p.getAttribute("aria-labelledby"));
    expect(new Set(ids).size).toBe(2);
  });

  it("la clase, el tono y el grosor van a la barra; rowClassName, a la fila", () => {
    render(
      <Progress
        value={5}
        label="X"
        tone="accent"
        thickness={14}
        className="w-full"
        rowClassName="mi-fila"
      />,
    );
    const barra = screen.getByRole("progressbar", { name: "X" }) as HTMLProgressElement;
    expect(barra.className).toContain("progress-accent");
    expect(barra.className).toContain("w-full");
    expect(barra.style.height).toBe("14px");
    expect(barra.closest(".progress-row")?.className).toContain("mi-fila");
  });

  it("conserva el aria-describedby del consumidor junto a los generados", () => {
    render(<Progress value={1} label="A" valueLabel="1" aria-describedby="otro" />);
    const ids = screen.getByRole("progressbar").getAttribute("aria-describedby")!.split(" ");
    expect(ids[0]).toBe("otro");
    expect(ids).toHaveLength(2);
  });

  it("marca la fila sin rótulo o sin valor para acomodar las columnas", () => {
    const { container, rerender } = render(<Progress value={1} valueLabel="1" />);
    expect(container.querySelector(".progress-row-sin-rotulo")).not.toBeNull();
    rerender(<Progress value={1} label="A" />);
    expect(container.querySelector(".progress-row-sin-valor")).not.toBeNull();
    expect(container.querySelector(".progress-row-sin-rotulo")).toBeNull();
  });

  it("sin rótulo ni valor conserva aria-describedby y aria-labelledby del consumidor", () => {
    render(
      <>
        <span id="ayuda">Ayuda</span>
        <span id="nombre">Nombre</span>
        <Progress value={1} aria-describedby="ayuda" aria-labelledby="nombre" />
      </>,
    );
    const barra = screen.getByRole("progressbar");
    expect(barra.getAttribute("aria-describedby")).toBe("ayuda");
    expect(barra.getAttribute("aria-labelledby")).toBe("nombre");
  });

  it("precedencia del nombre con rótulo: labelledby del consumidor > aria-label > rótulo", () => {
    const { rerender } = render(
      <Progress value={1} label="R" aria-label="AL" aria-labelledby="otro" />,
    );
    let b = screen.getByRole("progressbar", { hidden: true });
    expect(b.getAttribute("aria-labelledby")).toBe("otro");
    expect(b.getAttribute("aria-label")).toBeNull();

    rerender(<Progress value={1} label="R" aria-label="AL" />);
    b = screen.getByRole("progressbar");
    expect(b.getAttribute("aria-label")).toBe("AL");
    expect(b.getAttribute("aria-labelledby")).toBeNull();

    rerender(<Progress value={1} label="R" />);
    b = screen.getByRole("progressbar");
    expect(b.getAttribute("aria-label")).toBeNull();
    expect(b.getAttribute("aria-labelledby")).not.toBeNull();
  });
});
