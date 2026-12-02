"use client";

import { useState } from "react";

type RequirementState = "pending" | "active" | "done";

const requirements = [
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

const initialStates = (): RequirementState[] => requirements.map((): RequirementState => "pending");

export function ProjectProgressVisual() {
  const [states, setStates] = useState<RequirementState[]>(initialStates);
  const [cursor, setCursor] = useState(0);
  const [finishingStep, setFinishingStep] = useState(false);
  const [pulseKey, setPulseKey] = useState(-1);

  const complete = cursor >= requirements.length;
  const completedCount = states.filter((state) => state === "done").length;
  const completionPercentage = Math.round((completedCount / requirements.length) * 100);
  const targetIndex = complete ? -1 : cursor;
  const target = targetIndex >= 0 ? requirements[targetIndex] : null;
  const actionLabel = complete
    ? "Réinitialiser la démonstration"
    : finishingStep
      ? `Simuler la validation · ${target?.id}`
      : `Simuler une avancée · ${target?.id}`;

  function advanceDemo() {
    if (complete) {
      setStates(initialStates());
      setCursor(0);
      setFinishingStep(false);
      setPulseKey(-1);
      return;
    }

    setStates((current) =>
      current.map((state, index) => {
        if (index !== cursor) return state;
        return finishingStep ? "done" : "active";
      }),
    );

    if (finishingStep) {
      setCursor((current) => current + 1);
      setFinishingStep(false);
    } else {
      setFinishingStep(true);
    }
    setPulseKey((current) => current + 1);
  }

  return (
    <section aria-labelledby="progress-visual-title" className="progress-visual-card">
      <div className="progress-visual-header">
        <div>
          <p className="section-kicker">LE PROJET PREND FORME</p>
          <h2 id="progress-visual-title">Le signal de progression</h2>
          <p className="progress-visual-description">
            Chaque étape franchie illumine une exigence et transmet une nouvelle impulsion au réseau.
          </p>
        </div>
        <div className="progress-demo-tag"><span />Aperçu interactif</div>
      </div>

      <div className="progress-visual-content">
        <div className="progress-network-wrap">
          <svg
            aria-describedby="progress-visual-status"
            aria-label="Schéma des neuf exigences reliées au projet TNT"
            className="progress-network"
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

            {requirements.map((requirement, index) => {
              const state = states[index];
              const isTarget = index === targetIndex;
              const isPulsing = isTarget && pulseKey >= 0;
              const routeClass = [
                "network-route",
                state === "active" ? "route-active" : "",
                state === "done" ? "route-done" : "",
                isPulsing ? `route-pulse route-pulse-${pulseKey % 2}` : "",
              ].filter(Boolean).join(" ");

              return (
                <g key={requirement.id}>
                  <path d={`M300 160 L${requirement.x} ${requirement.y}`} className={routeClass} />
                  {isPulsing && finishingStep && (
                    <circle
                      className={`signal-pulse signal-pulse-${pulseKey % 2}`}
                      cx={requirement.x}
                      cy={requirement.y}
                      r="18"
                    />
                  )}
                  <circle
                    className={`requirement-node node-${state}${isPulsing ? ` node-target node-target-${pulseKey % 2}` : ""}`}
                    cx={requirement.x}
                    cy={requirement.y}
                    r="15"
                  />
                  {state === "done" ? (
                    <path
                      d={`m${requirement.x - 5} ${requirement.y} 3.5 3.5 7-8`}
                      className="node-check"
                    />
                  ) : (
                    <circle
                      cx={requirement.x}
                      cy={requirement.y}
                      r={state === "active" ? 4 : 3}
                      className={`node-core node-core-${state}`}
                    />
                  )}
                  <text x={requirement.x} y={requirement.y + 31} className="network-node-id">{requirement.id}</text>
                </g>
              );
            })}

            <circle cx="300" cy="160" r="48" fill="url(#network-halo)" />
            <circle cx="300" cy="160" r="30" className="network-hub" />
            <path d="m293 165 7-24 7 24m-10-7h6m-10 11h14" className="hub-antenna" />
            <path d="M287 143c-5-5-5-13 0-18m26 18c5-5 5-13 0-18m-32-4c-8-8-8-20 0-28m38 28c8-8 8-20 0-28" className="hub-wave" />
            <text x="300" y="207" className="hub-label" textAnchor="middle">PROJET TNT</text>
          </svg>
        </div>

        <aside className="progress-visual-side">
          <div className="network-legend" aria-label="Légende des états">
            <span><i className="legend-pending" />À démarrer</span>
            <span><i className="legend-active" />En cours</span>
            <span><i className="legend-done" />Satisfaite</span>
          </div>
          <div className="progress-rate">
            <div className="progress-rate-label">
              <strong>{completionPercentage}%</strong>
              <small>{completedCount}/9 exigences simulées</small>
            </div>
            <div
              aria-label={`Avancement simulé : ${completedCount} exigences satisfaites sur 9`}
              aria-valuemax={100}
              aria-valuemin={0}
              aria-valuenow={completionPercentage}
              className="progress-rate-track"
              role="progressbar"
            >
              <span style={{ width: `${completionPercentage}%` }} />
            </div>
          </div>
          <div aria-live="polite" className="progress-current-state" id="progress-visual-status">
            {complete ? (
              <><span className="current-state-icon state-icon-done">✓</span><div><strong>Réseau complet</strong><small>Les neuf exigences sont marquées satisfaites dans cette démonstration.</small></div></>
            ) : target ? (
              <><span className={`current-state-icon ${finishingStep ? "state-icon-active" : "state-icon-idle"}`}>{target.id.slice(1)}</span><div><strong>{finishingStep ? "Étape en cours" : "Prochaine impulsion"}</strong><small>{target.id} · {target.short}</small></div></>
            ) : null}
          </div>
          <button className="progress-demo-button" onClick={advanceDemo} type="button">
            <span>{complete ? "↺" : "→"}</span>{actionLabel}
          </button>
          <p className="progress-demo-note">Démonstration locale : aucun avancement réel n’est enregistré.</p>
        </aside>
      </div>
    </section>
  );
}
