import type { Meta, StoryObj } from "@storybook/react";

import AudioPlayer, { type AudioPlayerProps } from "./index";

/** Un tono de 1 s en WAV, generado al vuelo para que las historias no dependan de la red. */
function tono(): string {
  const tasa = 8000;
  const n = tasa;
  const buf = new DataView(new ArrayBuffer(44 + n * 2));
  const texto = (o: number, t: string) =>
    [...t].forEach((c, k) => buf.setUint8(o + k, c.charCodeAt(0)));
  texto(0, "RIFF");
  buf.setUint32(4, 36 + n * 2, true);
  texto(8, "WAVEfmt ");
  buf.setUint32(16, 16, true);
  buf.setUint16(20, 1, true);
  buf.setUint16(22, 1, true);
  buf.setUint32(24, tasa, true);
  buf.setUint32(28, tasa * 2, true);
  buf.setUint16(32, 2, true);
  buf.setUint16(34, 16, true);
  texto(36, "data");
  buf.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++)
    buf.setInt16(44 + i * 2, Math.sin((i / tasa) * 2 * Math.PI * 440) * 6000, true);
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}

const MUESTRA = tono();

const meta: Meta<AudioPlayerProps> = {
  title: "Core/AudioPlayer",
  component: AudioPlayer,
  args: { src: MUESTRA, label: "Pregunta 1", duration: 1.0 },
  parameters: { layout: "centered", controls: { expanded: true } },
};
export default meta;
type Story = StoryObj<AudioPlayerProps>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <AudioPlayer {...args} size="sm" />
      <AudioPlayer {...args} size="md" />
    </div>
  ),
};

export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {(["primary", "secondary", "accent", "info", "success", "warning", "error"] as const).map(
        (tone) => (
          <AudioPlayer key={tone} {...args} tone={tone} label={tone} />
        ),
      )}
    </div>
  ),
};

/** Con varios en la página, al iniciar uno se pausa el que sonaba. */
export const UnoALaVez: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <AudioPlayer {...args} label="Pregunta 1" />
      <AudioPlayer {...args} label="Pregunta 2" duration={6.8} />
    </div>
  ),
};

export const SinDuracion: Story = { args: { duration: undefined } };

export const SinSrc: Story = { args: { src: "" } };
