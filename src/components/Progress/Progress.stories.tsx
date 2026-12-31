import type { Meta, StoryObj } from "@storybook/react";
import * as React from "react";

import Progress from "./index";

const meta: Meta<typeof Progress> = {
  title: "Core/Progress",
  component: Progress,
  args: {
    max: 100,
  },
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof Progress>;

export const Determinate: Story = {
  render: (args) => {
    const [val, setVal] = React.useState(40);
    return (
      <div className="flex flex-col gap-3 w-80">
        <Progress {...args} value={val} />
        <input
          type="range"
          min={0}
          max={100}
          value={val}
          onChange={(e) => setVal(Number(e.target.value))}
        />
        <div className="text-sm opacity-70">{val}%</div>
      </div>
    );
  },
};

export const Indeterminate: Story = {
  render: () => (
    <div className="flex flex-col gap-3 w-80">
      <Progress tone="neutral" />
    </div>
  ),
};

export const Tones: Story = {
  render: () => (
    <div className="flex flex-col gap-3 w-80">
      <Progress value={20} tone="neutral" />
      <Progress value={35} tone="primary" />
      <Progress value={50} tone="secondary" />
      <Progress value={65} tone="accent" />
      <Progress value={75} tone="info" />
      <Progress value={85} tone="success" />
      <Progress value={90} tone="warning" />
      <Progress value={95} tone="error" />
    </div>
  ),
};

export const CustomThickness: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <Progress value={45} tone="primary" thickness={4} />
      <Progress value={60} tone="success" thickness="0.5rem" />
      <Progress value={80} tone="warning" thickness={14} />
    </div>
  ),
};

export const WithLabel: Story = {
  render: () => (
    <div className="flex flex-col gap-2 w-80">
      <div className="flex justify-between text-sm opacity-70">
        <span>Uploading…</span>
        <span>62%</span>
      </div>
      <Progress value={62} tone="info" aria-label="Uploading progress" />
    </div>
  ),
};

const EMBUDO = [
  { label: "Marcadas", hint: "llamadas que salieron", n: 11500 },
  { label: "Contestaron", hint: "alguien respondió", n: 4300 },
  { label: "Aceptaron", hint: "quisieron participar", n: 3100 },
  { label: "Iniciaron", hint: "oyeron la primera pregunta", n: 2900 },
];
const TOTAL = 11500;
const pct = (n: number) => `${Math.round((n / TOTAL) * 100)}%`;
const miles = (n: number) => n.toLocaleString("en-US");

export const ConRotulo: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex w-full max-w-3xl flex-col gap-1">
      {EMBUDO.map((b) => (
        <Progress
          key={b.label}
          label={b.label}
          hint={b.hint}
          value={b.n}
          max={TOTAL}
          tone="neutral"
          thickness={14}
          valueLabel={
            <>
              <strong>{miles(b.n)}</strong> · {pct(b.n)}
            </>
          }
        />
      ))}
      <Progress
        label="Completas"
        hint="terminaron la encuesta"
        value={2760}
        max={TOTAL}
        tone="accent"
        thickness={14}
        valueLabel={
          <>
            <strong>2,760</strong> · 24%
          </>
        }
      />
    </div>
  ),
};

export const ConRotuloAngosto: Story = {
  name: "Con rótulo · 390 px (apilado)",
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex w-[390px] flex-col gap-3">
      {EMBUDO.slice(0, 2).map((b) => (
        <Progress
          key={b.label}
          label={b.label}
          hint={b.hint}
          value={b.n}
          max={TOTAL}
          tone="neutral"
          thickness={14}
          valueLabel={`${miles(b.n)} · ${pct(b.n)}`}
        />
      ))}
      <Progress
        label="Completas"
        hint="terminaron la encuesta"
        value={2760}
        max={TOTAL}
        tone="accent"
        thickness={14}
        valueLabel="2,760 · 24%"
      />
    </div>
  ),
};
