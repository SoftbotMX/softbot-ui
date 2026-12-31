import clsx from "clsx";
import * as React from "react";

export type ProgressTone =
  | "neutral"
  | "primary"
  | "secondary"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "error";

export interface ProgressProps extends Omit<React.HTMLAttributes<HTMLProgressElement>, "value"> {
  value?: number;
  max?: number;
  tone?: ProgressTone;
  thickness?: number | string;
  /** Rótulo a la izquierda de la barra. Nombra a la barra (aria-labelledby). */
  label?: React.ReactNode;
  /** Pie opcional bajo el rótulo. Solo se pinta si hay `label`; describe a la barra. */
  hint?: React.ReactNode;
  /** Texto de valor a la derecha, alineado (p. ej. «2,760 · 24%»). Describe a la barra. */
  valueLabel?: React.ReactNode;
  /** Clase del contenedor de la fila (la que lleva rótulo, barra y valor). */
  rowClassName?: string;
  "aria-label"?: string;
  ref?: React.Ref<HTMLProgressElement>;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

const Progress = (props: ProgressProps) => {
  const {
    value,
    max = 100,
    tone,
    thickness,
    label,
    hint,
    valueLabel,
    rowClassName,
    className,
    style,
    "aria-label": ariaLabel,
    "aria-describedby": describedByProp,
    "aria-labelledby": labelledByProp,
    ...rest
  } = props;

  const uid = React.useId();
  const hasLabel = label !== undefined && label !== null && label !== false;
  const hasHint = hasLabel && hint !== undefined && hint !== null && hint !== false;
  const hasValue = valueLabel !== undefined && valueLabel !== null && valueLabel !== false;
  const isRow = hasLabel || hasValue;
  const labelId = `${uid}-label`;
  const hintId = `${uid}-hint`;
  const valueId = `${uid}-value`;

  const isIndeterminate = value === undefined;
  const safeMax = max > 0 ? max : 100;
  const safeValue = value !== undefined ? clamp(value, 0, safeMax) : undefined;

  const heightStyle =
    typeof thickness === "number"
      ? { height: `${thickness}px` }
      : thickness
        ? { height: thickness }
        : null;

  // Sin rótulo ni valor: la barra de siempre, con su aria-label por omisión.
  if (!isRow) {
    return (
      <progress
        className={clsx("progress", tone && `progress-${tone}`, className)}
        max={safeMax}
        {...(!isIndeterminate ? { value: safeValue } : {})}
        aria-label={ariaLabel ?? "Progress"}
        aria-labelledby={labelledByProp}
        aria-describedby={describedByProp}
        style={{ ...heightStyle, ...style }}
        {...rest}
      />
    );
  }

  // Con rótulo, el pie y el valor describen la barra (se suman al aria-describedby del consumidor).
  // Nombre, por precedencia, y nunca dos a la vez: 1) aria-labelledby del consumidor,
  // 2) aria-label del consumidor, 3) el rótulo, 4) «Progress» si solo hay valueLabel.
  const described = [describedByProp, hasHint && hintId, hasValue && valueId]
    .filter(Boolean)
    .join(" ");
  const nameProps: { "aria-label"?: string; "aria-labelledby"?: string } = labelledByProp
    ? { "aria-labelledby": labelledByProp }
    : ariaLabel !== undefined
      ? { "aria-label": ariaLabel }
      : hasLabel
        ? { "aria-labelledby": labelId }
        : { "aria-label": "Progress" };

  return (
    <div className={clsx("progress-row", rowClassName)}>
      <div
        className={clsx(
          "progress-row-grid",
          !hasLabel && "progress-row-sin-rotulo",
          !hasValue && "progress-row-sin-valor",
        )}
      >
        {hasLabel ? (
          <div className="progress-row-label">
            <span id={labelId} className="progress-row-name">
              {label}
            </span>
            {hasHint ? (
              <span id={hintId} className="progress-row-hint">
                {hint}
              </span>
            ) : null}
          </div>
        ) : null}
        <progress
          className={clsx("progress", tone && `progress-${tone}`, className)}
          max={safeMax}
          {...(!isIndeterminate ? { value: safeValue } : {})}
          {...nameProps}
          aria-describedby={described || undefined}
          style={{ ...heightStyle, ...style }}
          {...rest}
        />
        {hasValue ? (
          <span id={valueId} className="progress-row-value">
            {valueLabel}
          </span>
        ) : null}
      </div>
    </div>
  );
};

export default Progress;
