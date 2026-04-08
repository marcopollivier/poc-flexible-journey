/**
 * Journey BFF - k6 Shared Journey Helpers
 *
 * Encapsula os fluxos completos das jornadas UNEF e UEF.
 * Cada função retorna true/false para facilitar métricas de erro.
 */

import { check } from "k6";
import http from "k6/http";
import { Counter, Rate, Trend } from "k6/metrics";

export const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";

const HEADERS = { "Content-Type": "application/json" };

// ──────────────────────────────────────────────
// Custom metrics
// ──────────────────────────────────────────────
export const startJourneyDuration = new Trend("bff_start_journey_ms", true);
export const nextStepDuration = new Trend("bff_next_step_ms", true);
export const fullJourneyDuration = new Trend("bff_full_journey_ms", true);
export const journeysCompleted = new Counter("bff_journeys_completed");
export const journeyErrorRate = new Rate("bff_journey_error_rate");

// ──────────────────────────────────────────────
// API primitives
// ──────────────────────────────────────────────

/**
 * POST /api/v1/journey/start
 * Retorna o estado inicial (JourneyResponse) ou null em caso de erro.
 */
export function startJourney(journeyName, userId, initialContext) {
  const body = JSON.stringify({
    journey_name: journeyName,
    user_id: userId,
    initial_context: initialContext,
  });

  const res = http.post(`${BASE_URL}/api/v1/journey/start`, body, {
    headers: HEADERS,
    tags: { endpoint: "start_journey", journey: journeyName },
  });

  startJourneyDuration.add(res.timings.duration);

  const ok = check(res, {
    "start: status 200": (r) => r.status === 200,
    "start: tem session_id": (r) => {
      try {
        return !!JSON.parse(r.body).session_id;
      } catch {
        return false;
      }
    },
    "start: tem journey_id": (r) => {
      try {
        return !!JSON.parse(r.body).journey_id;
      } catch {
        return false;
      }
    },
  });

  if (!ok || res.status !== 200) return null;
  return JSON.parse(res.body);
}

/**
 * POST /api/v1/journey/next
 * Retorna o próximo estado (JourneyResponse) ou null em caso de erro.
 */
export function nextStep(journeyId, sessionId, from, action, payload) {
  const body = JSON.stringify({
    journey_id: journeyId,
    session_id: sessionId,
    navigation: { from, action },
    payload: payload || {},
  });

  const res = http.post(`${BASE_URL}/api/v1/journey/next`, body, {
    headers: HEADERS,
    tags: { endpoint: "next_step", from_step: from },
  });

  nextStepDuration.add(res.timings.duration);

  const ok = check(res, {
    [`next_step [${from}]: status 200`]: (r) => r.status === 200,
    [`next_step [${from}]: tem session`]: (r) => {
      try {
        return !!JSON.parse(r.body).session_id;
      } catch {
        return false;
      }
    },
  });

  if (!ok || res.status !== 200) return null;
  return JSON.parse(res.body);
}

/**
 * GET /api/v1/journey/:sessionId
 * Retorna o estado atual da sessão ou null.
 */
export function getJourneyState(sessionId) {
  const res = http.get(`${BASE_URL}/api/v1/journey/${sessionId}`, {
    headers: HEADERS,
    tags: { endpoint: "get_state" },
  });

  const ok = check(res, {
    "get_state: status 200": (r) => r.status === 200,
  });

  if (!ok || res.status !== 200) return null;
  return JSON.parse(res.body);
}

// ──────────────────────────────────────────────
// Fluxos completos de jornada
// ──────────────────────────────────────────────

/**
 * Executa a jornada UNEF completa (5 passos):
 *   PRE_OFFER → OFFER → DUE_DATE → ADDRESS_CONFIRMATION → END
 */
export function runUnefFullJourney() {
  const userId = `load_user_${__VU}_${__ITER}_${Date.now()}`;
  const tStart = Date.now();

  // 1. Start
  const state = startJourney("unef", userId, {
    product_name: "UNEF",
    limits: [
      {
        type: "Crédito UNEF",
        amount: 5000.0,
        category: "Aprovado",
        description: "Limite pré-aprovado",
      },
    ],
  });
  if (!state) {
    journeyErrorRate.add(1);
    return false;
  }

  const { session_id, journey_id } = state;

  // 2. PRE_OFFER → OFFER
  const s1 = nextStep(journey_id, session_id, "PRE_OFFER", "next", {});
  if (!s1) {
    journeyErrorRate.add(1);
    return false;
  }

  // 3. OFFER → DUE_DATE
  const s2 = nextStep(journey_id, session_id, "OFFER", "next", {
    offer_accepted: true,
  });
  if (!s2) {
    journeyErrorRate.add(1);
    return false;
  }

  // 4. DUE_DATE → ADDRESS_CONFIRMATION
  const s3 = nextStep(journey_id, session_id, "DUE_DATE", "next", {
    due_date: 10,
    elastic_limit: true,
    auto_debit: false,
    blue_invoice: true,
  });
  if (!s3) {
    journeyErrorRate.add(1);
    return false;
  }

  // 5. ADDRESS_CONFIRMATION → END
  const s4 = nextStep(journey_id, session_id, "ADDRESS_CONFIRMATION", "next", {
    confirmed_address: "Rua das Flores, 123, Apt 45, São Paulo, SP, 01310-100",
  });
  if (!s4) {
    journeyErrorRate.add(1);
    return false;
  }

  fullJourneyDuration.add(Date.now() - tStart);
  journeysCompleted.add(1);
  journeyErrorRate.add(0);
  return true;
}

/**
 * Executa a jornada UEF completa (5 passos):
 *   PRE_OFFER → OFFER → DUE_DATE → PIX_KEY → END
 */
export function runUefFullJourney() {
  const userId = `load_user_uef_${__VU}_${__ITER}_${Date.now()}`;
  const tStart = Date.now();

  // 1. Start
  const state = startJourney("uef", userId, {
    product_name: "UEF",
    limits: [
      {
        type: "Limite Rotativo",
        amount: 3000.0,
        category: "Aprovado",
        description: "Crédito rotativo",
      },
      {
        type: "Limite Parcelado",
        amount: 8000.0,
        category: "Aprovado",
        description: "Crédito parcelado",
      },
    ],
  });
  if (!state) {
    journeyErrorRate.add(1);
    return false;
  }

  const { session_id, journey_id } = state;

  // 2. PRE_OFFER → OFFER
  const s1 = nextStep(journey_id, session_id, "PRE_OFFER", "next", {});
  if (!s1) {
    journeyErrorRate.add(1);
    return false;
  }

  // 3. OFFER → DUE_DATE
  const s2 = nextStep(journey_id, session_id, "OFFER", "next", {
    offer_accepted: true,
  });
  if (!s2) {
    journeyErrorRate.add(1);
    return false;
  }

  // 4. DUE_DATE → PIX_KEY  (dispara chamada ao billing-calendar!)
  const s3 = nextStep(journey_id, session_id, "DUE_DATE", "next", {
    due_date: 15,
    elastic_limit: false,
    auto_debit: true,
    blue_invoice: false,
  });
  if (!s3) {
    journeyErrorRate.add(1);
    return false;
  }

  // 5. PIX_KEY → END
  const s4 = nextStep(journey_id, session_id, "PIX_KEY", "next", {
    pix_key_type: "email",
    pix_key: `user${__VU}${__ITER}@loadtest.com`,
  });
  if (!s4) {
    journeyErrorRate.add(1);
    return false;
  }

  fullJourneyDuration.add(Date.now() - tStart);
  journeysCompleted.add(1);
  journeyErrorRate.add(0);
  return true;
}
