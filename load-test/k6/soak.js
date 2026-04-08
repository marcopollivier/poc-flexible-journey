/**
 * Soak Test — Journey BFF
 *
 * Objetivo: detectar problemas que só aparecem com o tempo:
 *   - Memory leaks (contexto da sessão crescendo indefinidamente no DB)
 *   - Connection pool leak (conexões não devolvidas ao pool)
 *   - Degradação de latência com crescimento da tabela journey_navigation_histories
 *   - Crescimento sem controle de user_journey_sessions (sessões nunca expiram)
 *
 * Duração: 15 minutos com 20 VUs constantes.
 * Compare a latência dos primeiros 2 minutos com os últimos 2 minutos.
 *
 * Execução:
 *   k6 run load-test/k6/soak.js
 *   k6 run --out json=results/soak.json load-test/k6/soak.js
 */

import { sleep } from "k6";
import { runUefFullJourney, runUnefFullJourney } from "./lib/journey.js";

export const options = {
  scenarios: {
    soak: {
      executor: "constant-vus",
      vus: 20,
      duration: "15m",
    },
  },

  thresholds: {
    // Degradação de latência ao longo do tempo é o sinal de alerta
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<600", "p(99)<1200"],

    bff_journey_error_rate: ["rate<0.01"],
    bff_full_journey_ms: ["p(95)<4000"],
  },
};

export default function () {
  if (__VU % 2 === 0) {
    runUnefFullJourney();
  } else {
    runUefFullJourney();
  }

  // Think time realista (2-5s)
  sleep(2 + Math.random() * 3);
}
