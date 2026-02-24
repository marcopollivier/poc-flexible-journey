// Offer Screen - Tela de oferta com limites

class OfferScreen {
  constructor() {
    this.container = null;
  }

  render(stepConfig, context = {}) {
    const limits = context.limits || [];

    return `
      <div class="offer-content">
        <div class="step-header">
          <h3>${stepConfig.title || "💰 Sua Oferta"}</h3>
          <p>${stepConfig.description || "Confira os limites aprovados para você"}</p>
        </div>

        <div class="limits-container">
          ${limits.length > 0 ? this.renderLimits(limits) : this.renderNoLimits()}
        </div>

        ${this.renderContextInfo(context)}

        <div class="form-actions">
          <button type="button" id="accept-offer-btn" class="btn btn-primary">
            ✅ Aceitar Oferta
          </button>
        </div>
      </div>
    `;
  }

  renderLimits(limits) {
    return limits
      .map(
        (limit, index) => `
      <div class="limit-card">
        <div class="limit-header">
          <span class="limit-type">${limit.type || `Produto ${index + 1}`}</span>
          <span class="limit-badge">${limit.category || "Aprovado"}</span>
        </div>
        <div class="limit-value">
          <span class="currency">R$</span>
          <span class="amount">${this.formatCurrency(limit.amount || 0)}</span>
        </div>
        ${
          limit.description
            ? `
          <div class="limit-description">
            ${limit.description}
          </div>
        `
            : ""
        }
        ${
          limit.features
            ? `
          <div class="limit-features">
            <ul>
              ${limit.features.map((feature) => `<li>✓ ${feature}</li>`).join("")}
            </ul>
          </div>
        `
            : ""
        }
      </div>
    `,
      )
      .join("");
  }

  renderNoLimits() {
    return `
      <div class="no-limits-message">
        <p>⚠️ Nenhum limite disponível no momento.</p>
      </div>
    `;
  }

  renderContextInfo(context) {
    if (!context.customer_name && !context.user_id) return "";

    return `
      <div class="context-info">
        <div class="info-row">
          ${context.customer_name ? `<span>👤 ${context.customer_name}</span>` : ""}
          ${context.user_id ? `<span>🆔 ${context.user_id}</span>` : ""}
        </div>
      </div>
    `;
  }

  formatCurrency(value) {
    return new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  setup(callbacks) {
    const acceptBtn = document.getElementById("accept-offer-btn");
    if (acceptBtn) {
      acceptBtn.addEventListener("click", () => {
        if (callbacks.onNext) {
          callbacks.onNext({ offer_accepted: true });
        }
      });
    }
  }

  destroy() {
    // Cleanup se necessário
  }
}
