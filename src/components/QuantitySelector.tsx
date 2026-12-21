"use client";

import { Minus, Plus } from "lucide-react";

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
  helperText?: string;
  disabled?: boolean;
}

/** Quantity বাছাইয়ের +/- selector — seller form ও buyer detail দুই জায়গাতেই ব্যবহৃত হয়। */
export default function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 999,
  label = "Quantity",
  helperText,
  disabled = false,
}: QuantitySelectorProps) {
  const clamp = (next: number) => {
    if (Number.isNaN(next)) return min;
    return Math.min(max, Math.max(min, Math.trunc(next)));
  };

  return (
    <div className="form-control">
      <span className="label-text mb-1 font-medium">{label}</span>
      <div className="join">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={disabled || value <= min}
          onClick={() => onChange(clamp(value - 1))}
          className="btn btn-outline join-item px-3"
        >
          <Minus className="h-4 w-4" />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          onBlur={(e) => onChange(clamp(Number(e.target.value)))}
          aria-label={label}
          className="input input-bordered join-item w-20 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={disabled || value >= max}
          onClick={() => onChange(clamp(value + 1))}
          className="btn btn-outline join-item px-3"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {helperText && (
        <span className="mt-1 text-xs text-base-content/60">{helperText}</span>
      )}
    </div>
  );
}
