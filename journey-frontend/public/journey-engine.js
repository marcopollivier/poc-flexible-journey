class JourneyEngine {
  constructor(baseUrl = "/api/v1") {
    this.baseUrl = baseUrl;
    this.currentSession = null;
    this.currentJourney = null;
    this.isLoading = false;
  }

  // Iniciar nova jornada
  async startJourney(
    journeyName,
    userId,
    initialContext = {},
    journeyVersion = "1.0.0",
  ) {
    try {
      this.setLoading(true);

      const requestBody = {
        journey_name: journeyName,
        journey_version: journeyVersion,
        user_id: userId,
        initial_context: initialContext,
      };

      console.log("📤 API: POST /journey/start");

      const response = await fetch(`${this.baseUrl}/journey/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ API Error:", response.status, errorText);
        let error;
        try {
          error = JSON.parse(errorText);
        } catch (e) {
          error = { message: errorText };
        }
        throw new Error(error.message || "Erro ao iniciar jornada");
      }

      const data = await response.json();
      console.log("📥 API Response - Session:", data.session_id);
      this.currentSession = data.session_id;
      this.currentJourney = data;

      return data;
    } catch (error) {
      console.error("❌ Erro ao iniciar jornada:", error.message);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  // Processar próximo step
  async processStep(fromStep, action, payload = {}) {
    console.log("📤 API: POST /journey/next - From:", fromStep);
    try {
      this.setLoading(true);

      if (!this.currentSession) {
        throw new Error("Nenhuma sessão ativa");
      }

      const response = await fetch(`${this.baseUrl}/journey/next`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          journey_id: this.currentJourney.journey_id,
          session_id: this.currentSession,
          navigation: {
            from: fromStep,
            action: action,
          },
          payload: payload,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error("❌ API Error:", response.status, error);
        throw new Error(error.message || "Erro ao processar step");
      }

      const data = await response.json();
      console.log("📥 API Response - Next step:", data.navigation?.current);
      this.currentJourney = data;

      return data;
    } catch (error) {
      console.error("❌ Erro ao processar step:", error.message);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  // Obter estado atual da jornada
  async getJourneyState() {
    try {
      if (!this.currentSession) {
        throw new Error("Nenhuma sessão ativa");
      }

      const response = await fetch(
        `${this.baseUrl}/journey/${this.currentSession}`,
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Erro ao obter estado");
      }

      const data = await response.json();
      this.currentJourney = data;

      return data;
    } catch (error) {
      console.error("Erro ao obter estado:", error);
      throw error;
    }
  }

  // Gerenciar estado de loading
  setLoading(loading) {
    this.isLoading = loading;
    if (typeof this.onLoadingChange === "function") {
      this.onLoadingChange(loading);
    }
  }

  // Reset da sessão
  reset() {
    this.currentSession = null;
    this.currentJourney = null;
    this.isLoading = false;
  }

  // Getters
  get sessionId() {
    return this.currentSession;
  }

  get journeyData() {
    return this.currentJourney;
  }

  get currentStep() {
    return this.currentJourney?.navigation?.current;
  }

  get context() {
    return this.currentJourney?.context || {};
  }
}
