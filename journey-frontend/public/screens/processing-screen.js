// Processing Screen - Tela de processamento/loading

class ProcessingScreen {
  constructor() {
    this.container = null;
    this.progressInterval = null;
    this.progress = 0;
  }

  render(stepConfig, context = {}) {
    return `
      <div class="processing-content">
        <div class="step-header">
          <h3>${stepConfig.title || "🔄 Processando"}</h3>
          <p>${stepConfig.description || "Aguarde enquanto processamos sua solicitação..."}</p>
        </div>

        <div class="processing-animation">
          <div class="spinner">
            <div class="spinner-border" role="status">
              <span class="sr-only">Carregando...</span>
            </div>
          </div>

          <div class="progress-container">
            <div class="progress-bar">
              <div class="progress-fill" id="progress-fill" style="width: 0%"></div>
            </div>
            <div class="progress-text">
              <span id="progress-percentage">0%</span>
            </div>
          </div>
        </div>

        <div class="processing-steps">
          <h4>📋 Etapas do Processamento:</h4>
          <ul class="step-list">
            <li class="step-item active" id="step-validation">
              <span class="step-icon">🔍</span>
              <span class="step-text">Validando informações</span>
            </li>
            <li class="step-item" id="step-analysis">
              <span class="step-icon">📊</span>
              <span class="step-text">Analisando dados</span>
            </li>
            <li class="step-item" id="step-decision">
              <span class="step-icon">⚖️</span>
              <span class="step-text">Tomando decisão</span>
            </li>
            <li class="step-item" id="step-completion">
              <span class="step-icon">✅</span>
              <span class="step-text">Finalizando processo</span>
            </li>
          </ul>
        </div>

        <div class="processing-info">
          <p>⏱️ Tempo estimado: 30-60 segundos</p>
          <p>🔒 Seus dados estão seguros e protegidos</p>
        </div>
      </div>
    `;
  }

  setupEventListeners(callbacks) {
    // Auto-processa após um tempo simulado
    this.startProcessing(callbacks);
  }

  startProcessing(callbacks) {
    const steps = [
      "step-validation",
      "step-analysis",
      "step-decision",
      "step-completion",
    ];
    let currentStep = 0;
    this.progress = 0;

    // Atualiza barra de progresso
    this.progressInterval = setInterval(
      () => {
        this.progress += Math.random() * 15 + 5; // Entre 5-20% por vez

        if (this.progress >= 100) {
          this.progress = 100;
          clearInterval(this.progressInterval);

          // Marca último step como concluído
          steps.forEach((stepId, index) => {
            const stepElement = document.getElementById(stepId);
            if (stepElement) {
              if (index <= currentStep) {
                stepElement.classList.add("completed");
                stepElement.classList.remove("active");
              }
            }
          });

          // Chama callback após completar
          setTimeout(() => {
            if (callbacks.onProcessingComplete) {
              callbacks.onProcessingComplete({
                processing_result: "success",
                analysis_score: Math.floor(Math.random() * 100) + 1,
                decision: "approved",
                timestamp: new Date().toISOString(),
              });
            }
          }, 1000);

          return;
        }

        // Atualiza progresso visual
        const progressFill = document.getElementById("progress-fill");
        const progressText = document.getElementById("progress-percentage");

        if (progressFill) {
          progressFill.style.width = `${this.progress}%`;
        }
        if (progressText) {
          progressText.textContent = `${Math.floor(this.progress)}%`;
        }

        // Avança steps baseado no progresso
        const stepThreshold = Math.floor(this.progress / 25);
        if (stepThreshold > currentStep && stepThreshold < steps.length) {
          // Marca step anterior como completo
          if (currentStep >= 0) {
            const prevStep = document.getElementById(steps[currentStep]);
            if (prevStep) {
              prevStep.classList.add("completed");
              prevStep.classList.remove("active");
            }
          }

          // Ativa próximo step
          currentStep = stepThreshold;
          const nextStep = document.getElementById(steps[currentStep]);
          if (nextStep) {
            nextStep.classList.add("active");
          }
        }
      },
      800 + Math.random() * 400,
    ); // Entre 800-1200ms por update
  }

  destroy() {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  getFormData() {
    return {}; // Processing screen não tem formulário
  }
}

// Export para uso global
window.ProcessingScreen = ProcessingScreen;
