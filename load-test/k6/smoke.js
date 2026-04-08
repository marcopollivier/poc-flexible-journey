/**
 * Smoke Test — Journey BFF
 *
 * Objetivo: verificar que os dois fluxos funcionam corretamente
 * antes de disparar qualquer teste de carga real.
 *
 * Execução:
 *   k6 run load-test/k6/smoke.js
 */

import { sleep } from "k6";
import { runUefFullJourney, runUnefFullJourney } from "./lib/journey.js";

export const options = {
  vus: 1,
  iterations: 2, // 1 UNEF + 1 UEF

  thresholds: {
    // Se qualquer request falhar → teste falha
    http_req_failed: ["rate==0"],

    // Latência máxima aceitável num ambiente local sem carga
    "http_req_duration{endpoint:start_journey}": ["p(95)<2000"],
    "http_req_duration{endpoint:next_step}": ["p(95)<1500"],

    // Zero jornadas com erro
    bff_journey_error_rate: ["rate==0"],
  },
};

export default function () {
  if (__ITER % 2 === 0) {
    console.log(`[VU ${__VU}] Executando UNEF full journey`);
    runUnefFullJourney();
  } else {
    console.log(`[VU ${__VU}] Executando UEF full journey`);
    runUefFullJourney();
  }
  sleep(1);
}
