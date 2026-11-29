"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dices } from "lucide-react";
import { cn } from "@/lib/utils";

const CORES = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];

/** Roleta SVG responsiva. Chama onResult com o item sorteado após a animação. */
export function Roleta({
  items,
  disabled,
  onResult,
  label = "Girar roleta",
  wheelClassName,
}: {
  items: string[];
  disabled?: boolean;
  onResult: (item: string) => void;
  label?: string;
  wheelClassName?: string;
}) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const n = items.length;
  const slice = n ? 360 / n : 360;
  const R = 200;

  const girar = () => {
    if (!n || spinning) return;
    const idx = Math.floor(Math.random() * n);
    // ponteiro fica no topo (0°). Centro da fatia idx = idx*slice + slice/2
    const alvo = 360 - (idx * slice + slice / 2);
    const atual = rotation % 360;
    const nova = rotation + 360 * 6 + ((alvo - atual + 360) % 360);
    setSpinning(true);
    setRotation(nova);
    setTimeout(() => {
      setSpinning(false);
      onResult(items[idx]);
    }, 4200);
  };

  const ponto = (ang: number, r = R) => {
    const rad = ((ang - 90) * Math.PI) / 180;
    return [R + r * Math.cos(rad), R + r * Math.sin(rad)];
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className={cn("relative aspect-square w-full max-w-[300px]", wheelClassName)}>
        <div className="absolute left-1/2 -top-2.5 z-10 -translate-x-1/2 h-0 w-0 border-x-[14px] border-t-[26px] border-x-transparent border-t-foreground drop-shadow" />
        <svg
          viewBox={`0 0 ${R * 2} ${R * 2}`}
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? "transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)" : "none",
          }}
          className="h-full w-full rounded-full border-4 border-foreground/20 shadow-lg"
        >
          {n === 0 && <circle cx={R} cy={R} r={R} fill="#94a3b8" />}
          {n === 1 && <circle cx={R} cy={R} r={R} fill={CORES[0]} />}
          {n > 1 &&
            items.map((item, i) => {
              const [x1, y1] = ponto(i * slice);
              const [x2, y2] = ponto((i + 1) * slice);
              const large = slice > 180 ? 1 : 0;
              const mid = i * slice + slice / 2;
              const [tx, ty] = ponto(mid, R * 0.65);
              const fontSize = n > 45 ? 8.5 : n > 25 ? 10.5 : n > 12 ? 13 : 16;
              return (
                <g key={i}>
                  <path
                    d={`M${R},${R} L${x1},${y1} A${R},${R} 0 ${large} 1 ${x2},${y2} Z`}
                    fill={CORES[i % CORES.length]}
                    stroke="#fff"
                    strokeWidth={0.75}
                  />
                  <text
                    x={tx}
                    y={ty}
                    fill="#fff"
                    fontSize={fontSize}
                    fontWeight={600}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${mid - 90}, ${tx}, ${ty})`}
                  >
                    {item.length > 16 ? item.slice(0, 15) + "…" : item}
                  </text>
                </g>
              );
            })}
          <circle cx={R} cy={R} r={18} fill="#fff" stroke="#0002" />
        </svg>
      </div>
      <Button size="lg" className="w-full max-w-xs" onClick={girar} disabled={disabled || spinning || n === 0}>
        <Dices className="mr-2 h-5 w-5" />
        {spinning ? "Girando..." : label}
      </Button>
      {n === 0 && <p className="text-sm text-muted-foreground">Sem itens disponíveis para sortear.</p>}
    </div>
  );
}
