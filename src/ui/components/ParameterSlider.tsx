import type { ChangeEvent } from "react";

type ParameterSliderProps = {
  label: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step: number;
  name: string;
  onChange(value: number): void;
};

export function ParameterSlider({
  label,
  valueText,
  value,
  min,
  max,
  step,
  name,
  onChange,
}: ParameterSliderProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(Number(event.target.value));
  };
  return (
    <label className="parameter-slider">
      <span className="parameter-slider__header">
        <span>{label}</span>
        <output className="parameter-slider__value">{valueText}</output>
      </span>
      <input
        className="parameter-slider__input"
        type="range"
        name={name}
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        onChange={handleChange}
      />
    </label>
  );
}
