"use client";

import { useId, useMemo, useState } from "react";
import type { MonthPoint, Slice } from "@/lib/admin-dashboard";

/**
 * Courbe d'activité et anneau de répartition.
 *
 * Tracés à la main en SVG plutôt qu'avec une librairie de
 * graphiques : deux formes simples ne justifient pas une
 * dépendance de plus dans le bundle d'administration.
 */

const W = 460;
const H = 210;
const PAD_LEFT = 34;
const PAD_BOTTOM = 26;
const PAD_TOP = 12;

function niceMax(value: number): number {
  if (value <= 0) return 10;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  for (const step of steps) {
    const candidate = step * magnitude;
    if (candidate >= value) return candidate;
  }
  return 10 * magnitude;
}

function buildPath(values: number[], max: number): string {
  if (values.length === 0) return "";

  const innerW = W - PAD_LEFT - 12;
  const innerH = H - PAD_TOP - PAD_BOTTOM;
  const step = values.length > 1 ? innerW / (values.length - 1) : 0;

  return values
    .map((value, index) => {
      const x = PAD_LEFT + index * step;
      const y = PAD_TOP + innerH - (value / max) * innerH;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

function areaPath(values: number[], max: number): string {
  const line = buildPath(values, max);
  if (!line) return "";

  const innerW = W - PAD_LEFT - 12;
  const baseline = H - PAD_BOTTOM;
  const lastX = PAD_LEFT + innerW;

  return `${line} L${lastX.toFixed(1)} ${baseline} L${PAD_LEFT} ${baseline} Z`;
}

function pointsOf(values: number[], max: number) {
  const innerW = W - PAD_LEFT - 12;
  const innerH = H - PAD_TOP - PAD_BOTTOM;
  const step = values.length > 1 ? innerW / (values.length - 1) : 0;

  return values.map((value, index) => ({
    x: PAD_LEFT + index * step,
    y: PAD_TOP + innerH - (value / max) * innerH,
    value,
  }));
}

/** Arc d'anneau, en coordonnées polaires. */
function arc(
  cx: number,
  cy: number,
  radius: number,
  from: number,
  to: number
): string {
  const start = {
    x: cx + radius * Math.cos(from - Math.PI / 2),
    y: cy + radius * Math.sin(from - Math.PI / 2),
  };
  const end = {
    x: cx + radius * Math.cos(to - Math.PI / 2),
    y: cy + radius * Math.sin(to - Math.PI / 2),
  };
  const large = to - from > Math.PI ? 1 : 0;

  return `M${start.x.toFixed(2)} ${start.y.toFixed(2)} A${radius} ${radius} 0 ${large} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export default function ActivityChart({
  monthly,
  breakdown,
}: {
  monthly: MonthPoint[];
  breakdown: Slice[];
}) {
  const [range, setRange] = useState<3 | 6>(6);
  const gradientId = useId();

  const series = useMemo(
    () => (range === 6 ? monthly : monthly.slice(-3)),
    [monthly, range]
  );

  const participants = series.map((m) => m.participants);
  const inscriptions = series.map((m) => m.inscriptions);

  const max = niceMax(Math.max(...participants, ...inscriptions, 0));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(max * r));

  const total = breakdown.reduce((sum, s) => sum + s.value, 0);
  const hasSeries = series.some((m) => m.participants > 0 || m.inscriptions > 0);

  const innerW = W - PAD_LEFT - 12;
  const step = series.length > 1 ? innerW / (series.length - 1) : 0;

  // Anneau : les arcs sont calculés avant le rendu, l'angle courant
  // ne doit pas être muté pendant celui-ci.
  const CX = 110;
  const CY = 110;
  const R = 74;

  const arcs = useMemo(() => {
    const sum = breakdown.reduce((acc, s) => acc + s.value, 0);
    if (sum <= 0) return [];

    let angle = 0;
    return breakdown.map((slice) => {
      const sweep = (slice.value / sum) * Math.PI * 2;
      const d = arc(CX, CY, R, angle, angle + sweep - 0.02);
      angle += sweep;
      return { ...slice, d, share: Math.round((slice.value / sum) * 100) };
    });
  }, [breakdown]);

  return (
    <section className="rounded-[1.75rem] border border-vwa-dark/8 bg-white p-5 shadow-[0_14px_40px_rgba(59,38,29,0.07)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-vwa-terracotta/10 text-vwa-terracotta">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
              <path
                d="M4 18 L9 12 L13 15 L20 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M15 6h5v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-vwa-dark">
              Aperçu de l&apos;activité
            </h2>
            <p className="mt-0.5 text-sm text-vwa-dark/55">
              Évolution des inscriptions et des participations.
            </p>
          </div>
        </div>

        <label className="sr-only" htmlFor="dash-range">
          Période affichée
        </label>
        <select
          id="dash-range"
          value={range}
          onChange={(e) => setRange(Number(e.target.value) === 3 ? 3 : 6)}
          className="rounded-xl border border-vwa-dark/12 bg-white px-3 py-2 text-sm text-vwa-dark/75 outline-none transition focus:border-vwa-primary"
        >
          <option value={6}>6 derniers mois</option>
          <option value={3}>3 derniers mois</option>
        </select>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* ---------- Courbe ---------- */}
        <div>
          {hasSeries ? (
            <>
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="h-auto w-full"
                role="img"
                aria-label="Évolution des inscriptions et des participants"
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C44B34" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#C44B34" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {ticks.map((tick) => {
                  const innerH = H - PAD_TOP - PAD_BOTTOM;
                  const y = PAD_TOP + innerH - (tick / max) * innerH;
                  return (
                    <g key={tick}>
                      <line
                        x1={PAD_LEFT}
                        y1={y}
                        x2={W - 12}
                        y2={y}
                        stroke="#3B261D"
                        strokeOpacity="0.07"
                        strokeWidth="1"
                      />
                      <text
                        x={PAD_LEFT - 8}
                        y={y + 3.5}
                        textAnchor="end"
                        className="fill-vwa-dark/40"
                        fontSize="10"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                <path d={areaPath(participants, max)} fill={`url(#${gradientId})`} />

                <path
                  d={buildPath(participants, max)}
                  fill="none"
                  stroke="#C44B34"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={buildPath(inscriptions, max)}
                  fill="none"
                  stroke="#C78C3B"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {pointsOf(participants, max).map((p, i) => (
                  <circle
                    key={`p-${i}`}
                    cx={p.x}
                    cy={p.y}
                    r="3.5"
                    fill="#fff"
                    stroke="#C44B34"
                    strokeWidth="2"
                  />
                ))}
                {pointsOf(inscriptions, max).map((p, i) => (
                  <circle
                    key={`i-${i}`}
                    cx={p.x}
                    cy={p.y}
                    r="3.5"
                    fill="#fff"
                    stroke="#C78C3B"
                    strokeWidth="2"
                  />
                ))}

                {series.map((m, index) => (
                  <text
                    key={m.label}
                    x={PAD_LEFT + index * step}
                    y={H - 8}
                    textAnchor="middle"
                    className="fill-vwa-dark/45"
                    fontSize="10"
                  >
                    {m.label}
                  </text>
                ))}
              </svg>

              <div className="mt-2 flex flex-wrap items-center gap-5 text-xs text-vwa-dark/60">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-vwa-terracotta" />
                  Participants aux événements
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-vwa-accent" />
                  Inscriptions
                </span>
              </div>
            </>
          ) : (
            <div className="flex h-[210px] flex-col items-center justify-center rounded-2xl bg-vwa-background/60 px-6 text-center">
              <p className="text-sm font-medium text-vwa-dark/65">
                Aucune inscription sur la période
              </p>
              <p className="mt-1 text-xs text-vwa-dark/45">
                La courbe apparaîtra dès la première inscription enregistrée.
              </p>
            </div>
          )}
        </div>

        {/* ---------- Anneau ---------- */}
        <div>
          <h3 className="mb-3 text-base font-bold text-vwa-dark">
            Répartition des participations
          </h3>

          {total > 0 ? (
            <div className="flex flex-wrap items-center gap-4">
              <svg viewBox="0 0 220 220" className="h-36 w-36 shrink-0" role="img" aria-label="Répartition par catégorie">
                {arcs.map((slice) => (
                  <path
                    key={slice.label}
                    d={slice.d}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth="30"
                    strokeLinecap="butt"
                  />
                ))}

                <text
                  x={CX}
                  y={CY - 2}
                  textAnchor="middle"
                  className="fill-vwa-dark"
                  fontSize="30"
                  fontWeight="800"
                >
                  {total}
                </text>
                <text
                  x={CX}
                  y={CY + 18}
                  textAnchor="middle"
                  className="fill-vwa-dark/50"
                  fontSize="12"
                >
                  participants
                </text>
              </svg>

              <ul className="min-w-[132px] flex-1 space-y-2 text-[13px]">
                {arcs.map((slice) => (
                  <li
                    key={slice.label}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-vwa-dark/75">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="truncate">{slice.label}</span>
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-semibold text-vwa-dark/55">
                      {slice.share} %
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex h-44 flex-col items-center justify-center rounded-2xl bg-vwa-background/60 px-6 text-center">
              <p className="text-sm font-medium text-vwa-dark/65">
                Pas encore de participation
              </p>
              <p className="mt-1 text-xs text-vwa-dark/45">
                La répartition se construira par catégorie d&apos;événement.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
