import type { Meta, StoryObj } from "@storybook/react";
import * as React from "react";

import Stats, {
  Stat as StatItem,
  StatFigure,
  StatTitle,
  StatValue,
  StatDesc,
  StatActions,
} from "./index";
import Button from "../Button";

const meta: Meta<typeof Stats> = {
  title: "Data Display/Stat",
  component: Stats,
  args: {
    orientation: "horizontal",
  },
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof Stats>;

export const Horizontal: Story = {
  render: (args) => (
    <Stats {...args} className="w-[720px] bg-base-200 border-base-300 border">
      <StatItem>
        <StatFigure icon={"trending_up"} />
        <StatTitle>Revenue</StatTitle>
        <StatValue>$42,150</StatValue>
        <StatActions>
          <Button size={"sm"}>Details</Button>
        </StatActions>
      </StatItem>

      <StatItem>
        <StatFigure icon={"people"} />
        <StatTitle>New Users</StatTitle>
        <StatValue>1,248</StatValue>
        <StatDesc>+4.2% week over week</StatDesc>
      </StatItem>

      <StatItem>
        <StatFigure icon={"shopping_cart"} />
        <StatTitle>Orders</StatTitle>
        <StatValue>326</StatValue>
        <StatDesc>-3.1% week over week</StatDesc>
      </StatItem>
    </Stats>
  ),
};

export const Vertical: Story = {
  args: { orientation: "vertical" },
  render: (args) => (
    <Stats {...args} className="w-[360px]">
      <StatItem>
        <StatTitle>CPU usage</StatTitle>
        <StatValue>58%</StatValue>
        <StatDesc>Last 5 min average</StatDesc>
      </StatItem>

      <StatItem>
        <StatTitle>Latency</StatTitle>
        <StatValue>112ms</StatValue>
        <StatDesc>P95 • us-east-1</StatDesc>
      </StatItem>

      <StatItem>
        <StatTitle>Uptime</StatTitle>
        <StatValue>99.98%</StatValue>
        <StatDesc>30 days</StatDesc>
        <StatActions>
          <Button size={"sm"}>Status page</Button>
        </StatActions>
      </StatItem>
    </Stats>
  ),
};

const Cinco = ({ ancho }: { ancho: string }) => (
  <Stats orientation="responsive" className={`${ancho} bg-base-100 border-base-300 border`}>
    <StatItem>
      <StatTitle>Ritmo</StatTitle>
      <StatValue>65</StatValue>
      <StatDesc>marcaciones por minuto</StatDesc>
    </StatItem>
    <StatItem>
      <StatTitle>Gasto</StatTitle>
      <StatValue>$412.50</StatValue>
      <StatDesc>máximo: $800.00</StatDesc>
    </StatItem>
    <StatItem>
      <StatTitle>Costo por completa</StatTitle>
      <StatValue>$0.15</StatValue>
      <StatDesc>USD, lo que reporta el proveedor</StatDesc>
    </StatItem>
    <StatItem>
      <StatTitle>Marcando hasta las</StatTitle>
      <StatValue>13:00</StatValue>
      <StatDesc>sigue mañana a las 10:00</StatDesc>
    </StatItem>
    <StatItem>
      <StatTitle>Fecha límite</StatTitle>
      <StatValue>3 ene</StatValue>
      <StatDesc>a las 20:00</StatDesc>
    </StatItem>
  </Stats>
);

export const ResponsivoEscritorio: Story = {
  name: "Responsive · 1440 px",
  parameters: { layout: "padded" },
  render: () => <Cinco ancho="w-[1440px]" />,
};

export const ResponsivoAngosto: Story = {
  name: "Responsive · 390 px",
  parameters: { layout: "padded" },
  render: () => <Cinco ancho="w-[390px]" />,
};

export const ResponsivoValorLargo: Story = {
  name: "Responsive · valor con palabras",
  parameters: { layout: "padded" },
  render: () => (
    <Stats orientation="responsive" className="w-[390px] border border-base-300">
      <StatItem>
        <StatTitle>Ritmo</StatTitle>
        <StatValue>65 por minuto</StatValue>
      </StatItem>
      <StatItem>
        <StatTitle>Horario</StatTitle>
        <StatValue>hasta las 13:00</StatValue>
      </StatItem>
    </Stats>
  ),
};

const ConFiguras = ({ ancho }: { ancho: string }) => (
  <Stats orientation="responsive" className={`${ancho} bg-base-100 border-base-300 border`}>
    <StatItem>
      <StatFigure icon="phone_in_talk" />
      <StatTitle>Ritmo</StatTitle>
      <StatValue>65</StatValue>
      <StatDesc>marcaciones por minuto</StatDesc>
    </StatItem>
    <StatItem>
      <StatFigure icon="payments" />
      <StatTitle>Gasto</StatTitle>
      <StatValue>$412.50</StatValue>
      <StatDesc>máximo: $800.00</StatDesc>
    </StatItem>
    <StatItem>
      <StatFigure icon="schedule" />
      <StatTitle>Marcando hasta las</StatTitle>
      <StatValue>13:00</StatValue>
      <StatDesc>sigue mañana a las 10:00</StatDesc>
    </StatItem>
  </Stats>
);

export const ResponsivoConFiguras: Story = {
  name: "Responsive · con figuras · 1440 px",
  parameters: { layout: "padded" },
  render: () => <ConFiguras ancho="w-[1440px]" />,
};

export const ResponsivoConFigurasAngosto: Story = {
  name: "Responsive · con figuras · 390 px",
  parameters: { layout: "padded" },
  render: () => <ConFiguras ancho="w-[390px]" />,
};
