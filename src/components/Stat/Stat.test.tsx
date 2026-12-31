import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Stat } from "../index";

afterEach(cleanup);

const cifras = (
  <Stat.Item>
    <Stat.Title>Ritmo</Stat.Title>
    <Stat.Value>65 por minuto</Stat.Value>
  </Stat.Item>
);

describe("Stat", () => {
  it("por omisión es horizontal, como siempre", () => {
    const { container } = render(<Stat>{cifras}</Stat>);
    const c = container.firstElementChild!;
    expect(c.className).toContain("stats-horizontal");
    expect(c.className).not.toContain("stats-responsive");
  });

  it("vertical sigue igual", () => {
    const { container } = render(<Stat orientation="vertical">{cifras}</Stat>);
    expect(container.firstElementChild!.className).toContain("stats-vertical");
  });

  it("responsive se acomoda solo y no lleva la clase horizontal", () => {
    const { container } = render(
      <Stat orientation="responsive" className="mi">
        {cifras}
      </Stat>,
    );
    const c = container.firstElementChild!;
    expect(c.className).toContain("stats-responsive");
    expect(c.className).not.toContain("stats-horizontal");
    expect(c.className).toContain("mi");
  });
});
