// Pre-Offer Screen - Tela de pré-oferta

class PreOfferScreen {
  constructor() {
    this.container = null;
  }

  render(stepConfig, context = {}) {
    return `
      <div class="pre-offer-content">
        <div class="step-header">
          <h3>${stepConfig.title || "💳 Pré-Oferta"}</h3>
        </div>

        <div class="pre-offer-message">
          <div class="message-card">
            <div class="message-icon">🎉</div>
            <h4>Você tem uma oferta especial!</h4>
            <p>
              Parabéns! Você foi pré-aprovado para nossos produtos financeiros.
              Essa é uma análise preliminar baseada no seu perfil e histórico.
            </p>
            <p>
              Continue o processo para conhecer os limites disponíveis e 
              personalizar sua experiência conforme suas necessidades.
            </p>
            <div class="info-box">
              <strong>💡 Dica:</strong> Todo o processo é 100% digital e rápido!
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" id="continue-btn" class="btn btn-primary">
            ➡️ Continuar
          </button>
        </div>
      </div>
    `;
  }

  setup(callbacks) {
    const continueBtn = document.getElementById("continue-btn");
    if (continueBtn) {
      continueBtn.addEventListener("click", () => {
        if (callbacks.onNext) {
          callbacks.onNext({});
        }
      });
    }
  }

  destroy() {
    // Cleanup se necessário
  }
}
