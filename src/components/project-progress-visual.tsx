"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export type RequirementNode = { ref: string; state: "pending" | "active" | "done" };

const layout = [
  { id: "E1", short: "Inventaire", x: 84, y: 76 },
  { id: "E2", short: "Norme ATSC", x: 190, y: 47 },
  { id: "E3", short: "Architecture", x: 310, y: 47 },
  { id: "E4", short: "Équipements", x: 432, y: 76 },
  { id: "E5", short: "Couverture", x: 510, y: 158 },
  { id: "E6", short: "Économie", x: 432, y: 249 },
  { id: "E7", short: "Transition", x: 310, y: 278 },
  { id: "E8", short: "Réglementation", x: 190, y: 249 },
  { id: "E9", short: "Simulcast", x: 84, y: 158 },
] as const;

const rank = { pending: 0, active: 1, done: 2 } as const;
const STORAGE_KEY = "suivi-pfe-tnt:signal-vu";

type Props = { nodes: RequirementNode[]; satisfied: number; total: number; percent: number };

/**
 * Signal de progression réel : chaque nœud reprend l'état calculé de son exigence (livrables liés).
 * L'impulsion ne se joue qu'une fois, sur les exigences qui ont progressé depuis la dernière visite
 * dans ce navigateur ; jamais en boucle (et neutralisée par prefers-reduced-motion).
 */
export function ProjectProgressVisual({ nodes, satisfied, total, percent }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const stateOf = (ref: string) => nodes.find((n) => n.ref === ref)?.state ?? "pending";
  const activeCount = nodes.filter((n) => n.state === "active").length;
  const signature = nodes.map((n) => `${n.ref}:${n.state}`).join(",");

  useEffect(() => {
    let seen: Record<string, RequirementNode["state"]> = {};
    try {
      seen = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
    } catch {
      seen = {};
    }
    const current = Object.fromEntries(signature.split(",").map((pair) => pair.split(":") as [string, RequirementNode["state"]]));
    const progressed = Object.keys(current).filter((ref) => rank[current[ref]] > rank[seen[ref] ?? "pending"]);
    const svg = svgRef.current;
    if (svg) {
      for (const ref of progressed) {
        svg.querySelector(`[data-route="${ref}"]`)?.classList.add("route-pulse", "route-pulse-0");
        svg.querySelector(`[data-node="${ref}"]`)?.classList.add("node-target", "node-target-0");
        svg.querySelector(`[data-ring="${ref}"]`)?.classList.add("signal-pulse-0");
      }
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch {
      /* stockage indisponible : pas d'impulsion mémorisée */
    }
  }, [signature]);

  return (
    <section aria-labelledby="progress-visual-title" className="progress-visual-card">
      <div className="progress-visual-header">
        <div>
          <p className="section-kicker">LE PROJET PREND FORME</p>
          <h2 id="progress-visual-title">Le signal de progression</h2>
          <p className="progress-visual-description">
            Une exigence s’illumine quand tous ses livrables liés sont approuvés par l’encadreur.
          </p>
        </div>
        <div className="progress-demo-tag"><span />Avancement réel</div>
      </div>

      <div className="progress-visual-content">
        <div className="progress-network-wrap">
          <svg
            aria-describedby="progress-visual-status"
            aria-label={`Schéma des neuf exigences : ${satisfied} satisfaites, ${activeCount} en cours`}
            className="progress-network"
            ref={svgRef}
            role="img"
            viewBox="0 0 600 325"
          >
            <defs>
              <radialGradient id="network-halo">
                <stop offset="0%" stopColor="#dff4f0" stopOpacity=".95" />
                <stop offset="100%" stopColor="#dff4f0" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="300" cy="160" rx="245" ry="117" className="network-orbit network-orbit-outer" />
            <ellipse cx="300" cy="160" rx="180" ry="88" className="network-orbit network-orbit-inner" />

            {layout.map((requirement) => {
              const state = stateOf(requirement.id);
              const routeClass = ["network-route", state === "active" ? "route-active" : "", state === "done" ? "route-done" : ""].filter(Boolean).join(" ");
              return (
                <g key={requirement.id}>
                  <title>{`${requirement.id} · ${requirement.short} : ${state === "done" ? "satisfaite" : state === "active" ? "en cours" : "à démarrer"}`}</title>
                  <path className={routeClass} d={`M300 160 L${requirement.x} ${requirement.y}`} data-route={requirement.id} />
                  <circle className="signal-pulse" cx={requirement.x} cy={requirement.y} data-ring={requirement.id} opacity="0" r="18" />
                  <circle className={`requirement-node node-${state}`} cx={requirement.x} cy={requirement.y} data-node={requirement.id} r="15" />
                  {state === "done" ? (
                    <path className="node-check" d={`m${requirement.x - 5} ${requirement.y} 3.5 3.5 7-8`} />
                  ) : (
                    <circle className={`node-core node-core-${state}`} cx={requirement.x} cy={requirement.y} r={state === "active" ? 4 : 3} />
                  )}
                  <text className="network-node-id" x={requirement.x} y={requirement.y + 31}>{requirement.id}</text>
                </g>
              );
            })}

            <circle cx="300" cy="160" fill="url(#network-halo)" r="48" />
            <circle className="network-hub" cx="300" cy="160" r="30" />
            <path className="hub-antenna" d="m293 165 7-24 7 24m-10-7h6m-10 11h14" />
            <path className="hub-wave" d="M287 143c-5-5-5-13 0-18m26 18c5-5 5-13 0-18m-32-4c-8-8-8-20 0-28m38 28c8-8 8-20 0-28" />
            <text className="hub-label" textAnchor="middle" x="300" y="207">PROJET TNT</text>
          </svg>
        </div>

        <aside className="progress-visual-side">
          <div aria-label="Légende des états" className="network-legend">
            <span><i className="legend-pending" />À démarrer</span>
            <span><i className="legend-active" />En cours</span>
            <span><i className="legend-done" />Satisfaite</span>
          </div>
          <div className="progress-rate">
            <div className="progress-rate-label">
              <strong>{percent}%</strong>
              <small>{satisfied}/{total} exigences satisfaites</small>
            </div>
            <div
              aria-label={`Avancement : ${satisfied} exigences satisfaites sur ${total}`}
              aria-valuemax={100}
              aria-valuemin={0}
              aria-valuenow={percent}
              className="progress-rate-track"
              role="progressbar"
            >
              <span style={{ width: `${percent}%` }} />
            </div>
          </div>
          <div className="progress-current-state" id="progress-visual-status">
            {satisfied === total && total > 0 ? (
              <><span className="current-state-icon state-icon-done">✓</span><div><strong>Réseau complet</strong><small>Les neuf exigences sont satisfaites.</small></div></>
            ) : (
              <><span className={`current-state-icon ${activeCount ? "state-icon-active" : "state-icon-idle"}`}>{activeCount}</span><div><strong>{activeCount > 1 ? "Exigences en cours" : "Exigence en cours"}</strong><small>Au moins un livrable lié a reçu une version.</small></div></>
            )}
          </div>
          <Link className="progress-demo-button" href="/exigences"><span>→</span>Voir le détail des exigences</Link>
          <p className="progress-demo-note">Calculé à partir des livrables approuvés, jamais à partir des tâches.</p>
        </aside>
      </div>
    </section>
  );
}
