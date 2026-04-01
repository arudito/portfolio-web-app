"use client";

import { useState, useCallback } from "react";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(
    hex.replace("#", "").padStart(6, "0")
  );
  if (!m) return null;
  return {
    r: parseInt(m[1], 16),
    g: parseInt(m[2], 16),
    b: parseInt(m[3], 16),
  };
}

function rgbToHsl(
  r: number,
  g: number,
  b: number
): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function generatePalette(hex: string): string[] {
  const rgb = hexToRgb(hex);
  if (!rgb) return [];
  const { h, s } = rgbToHsl(rgb.r, rgb.g, rgb.b);
  return [10, 25, 40, 55, 70, 80, 90].map((l) => {
    const c = Math.round((s / 100) * (l < 50 ? l : 100 - l) * 2.55);
    const base = Math.round(l * 2.55);
    return `#${Math.min(255, base + c)
      .toString(16)
      .padStart(2, "0")}${Math.min(255, base + c)
      .toString(16)
      .padStart(2, "0")}${Math.min(255, base + c)
      .toString(16)
      .padStart(2, "0")}`;
  });
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function generateHarmony(hex: string): { label: string; color: string }[] {
  const rgb = hexToRgb(hex);
  if (!rgb) return [];
  const { h, s, l } = rgbToHsl(rgb.r, rgb.g, rgb.b);
  return [
    { label: "Complementary", color: hslToHex((h + 180) % 360, s, l) },
    { label: "Triadic 1", color: hslToHex((h + 120) % 360, s, l) },
    { label: "Triadic 2", color: hslToHex((h + 240) % 360, s, l) },
    { label: "Analogous 1", color: hslToHex((h + 30) % 360, s, l) },
    { label: "Analogous 2", color: hslToHex((h - 30 + 360) % 360, s, l) },
  ];
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };
  return (
    <button
      onClick={copy}
      className="text-muted hover:text-primary transition-colors"
    >
      {copied ? (
        <Check className="text-accent h-3.5 w-3.5" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </button>
  );
}

export default function ColorPicker() {
  const [hex, setHex] = useState("#6c63ff");
  const [inputHex, setInputHex] = useState("#6c63ff");

  const handleColorChange = useCallback((value: string) => {
    setHex(value);
    setInputHex(value);
  }, []);

  const handleInputChange = (value: string) => {
    setInputHex(value);
    if (/^#[0-9a-fA-F]{6}$/.test(value)) setHex(value);
  };

  const rgb = hexToRgb(hex);
  const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null;
  const palette = generatePalette(hex);
  const harmony = generateHarmony(hex);

  const rgbStr = rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : "";
  const hslStr = hsl ? `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` : "";

  return (
    <div className="space-y-8">
      {/* Picker + values */}
      <div className="grid gap-8 sm:grid-cols-2">
        <div className="space-y-4">
          {/* Large color preview */}
          <div
            className="border-border h-40 w-full rounded-2xl border shadow-inner"
            style={{ background: hex }}
          />
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={hex}
              onChange={(e) => handleColorChange(e.target.value)}
              className="border-border h-12 w-16 cursor-pointer rounded-lg border bg-transparent p-1"
            />
            <input
              type="text"
              value={inputHex}
              onChange={(e) => handleInputChange(e.target.value)}
              maxLength={7}
              className="border-border bg-surface text-foreground focus:ring-primary/40 w-36 rounded-lg border px-3 py-2 font-mono text-sm focus:ring-2 focus:outline-none"
            />
          </div>
        </div>

        {/* Converted values */}
        <div className="space-y-3">
          <h3 className="font-display text-foreground font-semibold">
            Color Values
          </h3>
          {[
            { label: "HEX", value: hex },
            { label: "RGB", value: rgbStr },
            { label: "HSL", value: hslStr },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="border-border bg-surface flex items-center justify-between rounded-lg border px-4 py-2.5"
            >
              <div>
                <span className="text-muted mr-3 text-xs font-bold uppercase">
                  {label}
                </span>
                <span className="text-foreground font-mono text-sm">
                  {value}
                </span>
              </div>
              <CopyButton text={value} />
            </div>
          ))}
        </div>
      </div>

      {/* Tint/Shade palette */}
      <div>
        <h3 className="font-display text-foreground mb-3 font-semibold">
          Tint & Shade Palette
        </h3>
        <div className="flex gap-2">
          {palette.map((color, i) => (
            <div key={i} className="group relative flex-1">
              <div
                className="border-border h-12 w-full cursor-pointer rounded-lg border transition hover:scale-105"
                style={{ background: color }}
                onClick={() => handleColorChange(color)}
                title={color}
              />
              <span className="text-muted mt-1 block text-center font-mono text-[10px]">
                {color}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Color harmony */}
      <div>
        <h3 className="font-display text-foreground mb-3 font-semibold">
          Color Harmony
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {harmony.map(({ label, color }) => (
            <div
              key={label}
              className="border-border cursor-pointer overflow-hidden rounded-xl border transition hover:scale-105"
              onClick={() => handleColorChange(color)}
            >
              <div className="h-16" style={{ background: color }} />
              <div className="bg-surface p-2">
                <p className="text-muted text-center font-mono text-[10px]">
                  {color}
                </p>
                <p className="text-muted text-center text-[10px]">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
