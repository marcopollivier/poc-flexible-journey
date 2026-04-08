/**
 * Load Test — Journey BFF
 *
 * Objetivo: medir throughput e latência sob carga realista e progressiva.
 * Mistura jornadas UNEF (70%) e UEF (30%).
 *
 * Stages:
 *   0 →  10 VUs em 30s  (warm-up)
 *  10 →  30 VUs em 60s  (ramp-up)
 *  30 →  50 VUs em 90s  (steady-state)
 *  50 →   0 VUs em 30s  (ramp-down)
 *
 * Métricas alvo (thresholds):
 *   - p95 start_journey  < 500ms
 *   - p95 next_step      < 300ms
 *   - p99 global         < 1s
 *   - error rate         < 2%
 *
 * Execução:
 *   k6 run load-test/k6/load.js
 *   k6 run --out json=results/load.json load-test/k6/load.js
 */

import { group, sleep } from "k6";
import { runUefFullJourney, runUnefFullJourney } from "./lib/journey.js";

export const options = {
  scenarios: {
    journey_load: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "30s", target: 10 }, // aquecimento
        { duration: "60s", target: 30 }, // ramp-up
        { duration: "90s", target: 50 }, // steady-state
        { duration: "30s", target: 0 }, // ramp-down
      ],
      gracefulRampDown: "30s",
    },
  },

  thresholds: {
    // Erros HTTP globais
    http_req_failed: ["rate<0.02"],

    // Latência por endpoint (via tags)
    "http_req_duration{endpoint:start_journey}": ["p(95)<500", "p(99)<800"],
    "http_req_duration{endpoint:next_step}": ["p(95)<300", "p(99)<600"],
    "http_req_duration{endpoint:get_state}": ["p(95)<200"],

    // Latência global
    http_req_duration: ["p(99)<1000"],

    // Métricas de negócio
    bff_journey_error_rate: ["rate<0.02"],
    bff_full_journey_ms: ["p(95)<3000"], // jornada completa < 3s p95
  },
};

export default function () {
  // 30% UEF, 70% UNEF — simula mix real
  if (__VU % 10 < 3) {
    group("UEF Full Journey", () => {
      runUefFullJourney();
    });
  } else {
    group("UNEF Full Journey", () => {
      runUnefFullJourney();
    });
  }

  // Think time: simula tempo de leitura/interação do usuário (1-3s)
  sleep(1 + Math.random() * 2);
}
