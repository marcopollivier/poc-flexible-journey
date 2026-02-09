// Entry Screen - Tela de entrada da jornada

class EntryScreen {
  constructor() {
    this.container = null;
  }

  render(stepConfig, context = {}) {
    return `
      <div class="entry-content">
        <div class="step-header">
          <h3>${stepConfig.title || "🚀 Início"}</h3>
          <p>${stepConfig.description || "Bem-vindo! Vamos começar sua jornada."}</p>
        </div>

        <div class="welcome-message">
          <div class="journey-info">
            <h4>📋 Informações da Jornada</h4>
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Jornada:</span>
                <span class="info-value">${context.journey_name || "N/A"}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Usuário:</span>
                <span class="info-value">${context.user_id || "N/A"}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Sessão:</span>
                <span class="info-value">${context.session_id ? context.session_id.substring(0, 8) + "..." : "N/A"}</span>
              </div>
            </div>
          </div>

          <div class="instructions">
            <h4>📝 Instruções</h4>
            <ul>
              <li>✅ Sua sessão foi criada com sucesso</li>
              <li>🔄 Você pode navegar pelos próximos passos</li>
              <li>💾 Seu progresso será salvo automaticamente</li>
              <li>🎯 Siga as instruções de cada etapa</li>
            </ul>
          </div>
        </div>

        <div class="step-actions">
          <button type="button" class="btn btn-primary" data-action="continue">
            ➡️ Continuar
          </button>
        </div>
      </div>
    `;
  }

  setupEventListeners(callbacks) {
    const continueBtn = document.querySelector('[data-action="continue"]');

    if (continueBtn && callbacks.onContinue) {
      continueBtn.addEventListener("click", () => {
        callbacks.onContinue({});
      });
    }
  }

  getFormData() {
    return {}; // Entry screen não tem formulário
  }
}

// Export para uso global
window.EntryScreen = EntryScreen;
