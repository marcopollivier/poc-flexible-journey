/**
 * Stress Test — Journey BFF
 *
 * Objetivo: encontrar o ponto de ruptura da aplicação.
 * Usa arrival-rate (requisições/segundo) em vez de VUs fixos,
 * o que dá uma visão mais realista de throughput.
 *
 * Stages:
 *    1 journey/s →  10/s em 30s
 *   10 journey/s →  50/s em 60s
 *   50 journey/s → 150/s em 60s
 *  150 journey/s → 300/s em 60s  ← ponto de colapso esperado
 *  300 journey/s →   0  em 30s
 *
 * O que observar:
 *   - Quando error_rate começa a subir
 *   - Quando p95/p99 explode
 *   - Qual stage causa saturação do connection pool do DB
 *
 * Execução:
 *   k6 run load-test/k6/stress.js
 *   k6 run --out json=results/stress.json load-test/k6/stress.js
 */

import { sleep } from "k6";
import { runUnefFullJourney } from "./lib/journey.js";

export const options = {
  scenarios: {
    stress: {
      executor: "ramping-arrival-rate",
      startRate: 1,
      timeUnit: "1s",
      preAllocatedVUs: 200,
      maxVUs: 600,
      stages: [
        { duration: "30s", target: 10 },
        { duration: "60s", target: 50 },
        { duration: "60s", target: 150 },
        { duration: "60s", target: 300 },
        { duration: "30s", target: 0 },
      ],
    },
  },

  thresholds: {
    // Limites flexíveis — apenas não queremos 100% de erro
    http_req_failed: ["rate<0.30"],
    http_req_duration: ["p(95)<5000"],

    // Métricas de negócio
    bff_journey_error_rate: ["rate<0.30"],
  },
};

export default function () {
  // Usa apenas UNEF para stress — menos variáveis, resultado mais puro
  runUnefFullJourney();
  sleep(0.1);
}
