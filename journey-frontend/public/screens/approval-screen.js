// Approval Screen - Tela de aprovação/resultado

class ApprovalScreen {
  constructor() {
    this.container = null;
  }

  render(stepConfig, context = {}) {
    const isApproved = this.determineApprovalStatus(context);

    return `
      <div class="approval-content">
        <div class="step-header">
          <h3>${stepConfig.title || "⚖️ Resultado"}</h3>
          <p>${stepConfig.description || "Resultado da análise concluída."}</p>
        </div>

        <div class="approval-result ${isApproved ? "approved" : "rejected"}">
          <div class="result-icon">
            ${isApproved ? "✅" : "❌"}
          </div>
          <div class="result-title">
            ${isApproved ? "🎉 Aprovado!" : "😔 Não Aprovado"}
          </div>
          <div class="result-message">
            ${
              isApproved
                ? "Parabéns! Sua solicitação foi aprovada."
                : "Infelizmente, não foi possível aprovar sua solicitação no momento."
            }
          </div>
        </div>

        ${this.renderApprovalDetails(context, isApproved)}

        ${this.renderNextSteps(isApproved)}

        <div class="approval-actions">
          <button type="button" class="btn btn-primary" data-action="continue">
            ➡️ Continuar
          </button>
          ${
            !isApproved
              ? `
            <button type="button" class="btn btn-secondary" data-action="retry">
              🔄 Tentar Novamente
            </button>
          `
              : ""
          }
        </div>
      </div>
    `;
  }

  renderApprovalDetails(context, isApproved) {
    const analysisScore =
      context.analysis_score || Math.floor(Math.random() * 100) + 1;
    const creditLimit = isApproved
      ? Math.floor(Math.random() * 50000) + 5000
      : 0;

    return `
      <div class="approval-details">
        <h4>📊 Detalhes da Análise</h4>
        <div class="details-grid">
          <div class="detail-item">
            <span class="detail-label">Score de Análise:</span>
            <span class="detail-value">${analysisScore}/100</span>
          </div>
          ${
            isApproved
              ? `
            <div class="detail-item">
              <span class="detail-label">Limite Pré-aprovado:</span>
              <span class="detail-value highlight">R$ ${creditLimit.toLocaleString("pt-BR")}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Taxa de Juros:</span>
              <span class="detail-value">2,9% a.m.</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Validade:</span>
              <span class="detail-value">30 dias</span>
            </div>
          `
              : `
            <div class="detail-item">
              <span class="detail-label">Motivo Principal:</span>
              <span class="detail-value">Score insuficiente</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Recomendação:</span>
              <span class="detail-value">Revisar dados ou tentar em 30 dias</span>
            </div>
          `
          }
          <div class="detail-item">
            <span class="detail-label">Data da Análise:</span>
            <span class="detail-value">${new Date().toLocaleDateString("pt-BR")}</span>
          </div>
        </div>
      </div>
    `;
  }

  renderNextSteps(isApproved) {
    if (isApproved) {
      return `
        <div class="next-steps">
          <h4>📝 Próximos Passos</h4>
          <ul class="steps-list">
            <li>✅ Análise concluída com sucesso</li>
            <li>📧 Você receberá um e-mail com os detalhes</li>
            <li>📄 Documentos podem ser solicitados</li>
            <li>💳 Cartão será enviado em até 15 dias úteis</li>
            <li>📱 Acompanhe pelo app</li>
          </ul>
        </div>
      `;
    } else {
      return `
        <div class="next-steps">
          <h4>🔄 Como Melhorar suas Chances</h4>
          <ul class="steps-list">
            <li>📈 Mantenha bom histórico de pagamentos</li>
            <li>💰 Comprove renda atualizada</li>
            <li>🏦 Quite pendências em seu nome</li>
            <li>⏰ Aguarde 30 dias para nova tentativa</li>
            <li>📞 Entre em contato com nossa equipe</li>
          </ul>
        </div>
      `;
    }
  }

  determineApprovalStatus(context) {
    // Lógica simples para demonstração
    const score = context.analysis_score || Math.floor(Math.random() * 100) + 1;
    const income = context.income || 0;

    return score >= 60 && income >= 1000;
  }

  setupEventListeners(callbacks) {
    const continueBtn = document.querySelector('[data-action="continue"]');
    const retryBtn = document.querySelector('[data-action="retry"]');

    if (continueBtn && callbacks.onContinue) {
      continueBtn.addEventListener("click", () => {
        const isApproved = this.determineApprovalStatus({});
        callbacks.onContinue({
          approval_status: isApproved ? "approved" : "rejected",
          final_decision: isApproved ? "proceed" : "end",
        });
      });
    }

    if (retryBtn && callbacks.onRetry) {
      retryBtn.addEventListener("click", () => {
        callbacks.onRetry({});
      });
    }
  }

  getFormData() {
    const isApproved = this.determineApprovalStatus({});
    return {
      approval_result: isApproved ? "approved" : "rejected",
      user_decision: "continue",
    };
  }
}

// Export para uso global
window.ApprovalScreen = ApprovalScreen;
