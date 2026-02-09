// End Screen - Tela final da jornada

class EndScreen {
  constructor() {
    this.container = null;
  }

  render(stepConfig, context = {}) {
    const isSuccess = this.determineSuccessStatus(context);

    return `
      <div class="end-content">
        <div class="step-header">
          <h3>${stepConfig.title || "✨ Finalizado"}</h3>
          <p>${stepConfig.description || "Jornada concluída!"}</p>
        </div>

        <div class="completion-status ${isSuccess ? "success" : "partial"}">
          <div class="status-icon">
            ${isSuccess ? "🎉" : "⚠️"}
          </div>
          <div class="status-title">
            ${isSuccess ? "Jornada Concluída com Sucesso!" : "Jornada Parcialmente Concluída"}
          </div>
          <div class="status-message">
            ${
              isSuccess
                ? "Todas as etapas foram completadas conforme esperado."
                : "Algumas etapas precisam de acompanhamento adicional."
            }
          </div>
        </div>

        ${this.renderJourneySummary(context)}

        ${this.renderCollectedData(context)}

        ${this.renderNextActions(isSuccess)}

        <div class="end-actions">
          <button type="button" class="btn btn-primary" data-action="finish">
            🏁 Finalizar
          </button>
          <button type="button" class="btn btn-secondary" data-action="restart">
            🔄 Nova Jornada
          </button>
          <button type="button" class="btn btn-info" data-action="download">
            📄 Baixar Resumo
          </button>
        </div>

        <div class="feedback-section">
          <h4>💬 Feedback (Opcional)</h4>
          <textarea 
            id="feedback-text" 
            class="form-control" 
            placeholder="Como foi sua experiência? Deixe seu comentário..."
            rows="3"
          ></textarea>
          <div class="rating">
            <span>⭐ Avalie sua experiência:</span>
            <div class="star-rating">
              ${[1, 2, 3, 4, 5]
                .map((n) => `<span class="star" data-rating="${n}">⭐</span>`)
                .join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderJourneySummary(context) {
    const startTime = context.start_time || new Date().toISOString();
    const endTime = new Date().toISOString();
    const duration =
      Math.floor((new Date(endTime) - new Date(startTime)) / 1000 / 60) || 5; // minutos

    return `
      <div class="journey-summary">
        <h4>📊 Resumo da Jornada</h4>
        <div class="summary-grid">
          <div class="summary-item">
            <span class="summary-label">🎯 Jornada:</span>
            <span class="summary-value">${context.journey_name || "N/A"}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">👤 Usuário:</span>
            <span class="summary-value">${context.user_id || "N/A"}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">⏱️ Duração:</span>
            <span class="summary-value">${duration} minutos</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">🔢 Sessão:</span>
            <span class="summary-value">${context.session_id ? context.session_id.substring(0, 12) + "..." : "N/A"}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">📅 Data:</span>
            <span class="summary-value">${new Date().toLocaleDateString("pt-BR")}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">✅ Status:</span>
            <span class="summary-value success">Concluída</span>
          </div>
        </div>
      </div>
    `;
  }

  renderCollectedData(context) {
    const filteredContext = Object.entries(context)
      .filter(
        ([key]) =>
          ![
            "session_id",
            "journey_id",
            "user_id",
            "source",
            "user_agent",
            "timestamp",
          ].includes(key),
      )
      .filter(
        ([key, value]) => value !== null && value !== undefined && value !== "",
      );

    if (filteredContext.length === 0) {
      return "";
    }

    return `
      <div class="collected-data">
        <h4>📋 Dados Coletados</h4>
        <div class="data-accordion">
          <div class="accordion-header" onclick="this.parentElement.classList.toggle('expanded')">
            <span>👀 Ver dados coletados (${filteredContext.length} itens)</span>
            <span class="accordion-icon">▼</span>
          </div>
          <div class="accordion-content">
            ${filteredContext
              .map(
                ([key, value]) => `
                <div class="data-item">
                  <span class="data-key">${this.formatFieldName(key)}:</span>
                  <span class="data-value">${this.formatValue(value)}</span>
                </div>
              `,
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
  }

  renderNextActions(isSuccess) {
    if (isSuccess) {
      return `
        <div class="next-actions">
          <h4>🎯 O que acontece agora?</h4>
          <ul class="action-list">
            <li>✅ Seus dados foram processados com sucesso</li>
            <li>📧 Você receberá confirmação por e-mail</li>
            <li>📱 Acompanhe atualizações pelo app</li>
            <li>📞 Nossa equipe entrará em contato se necessário</li>
            <li>🔒 Seus dados estão seguros e protegidos</li>
          </ul>
        </div>
      `;
    } else {
      return `
        <div class="next-actions">
          <h4>⚠️ Ações Pendentes</h4>
          <ul class="action-list">
            <li>📋 Alguns dados podem precisar de revisão</li>
            <li>📞 Nossa equipe pode entrar em contato</li>
            <li>🔄 Você pode refazer partes do processo</li>
            <li>📧 Aguarde instruções por e-mail</li>
            <li>💬 Entre em contato se tiver dúvidas</li>
          </ul>
        </div>
      `;
    }
  }

  determineSuccessStatus(context) {
    // Verifica se tem dados de aprovação ou se o contexto parece completo
    return (
      context.approval_status === "approved" || Object.keys(context).length > 5
    ); // Heurística simples
  }

  setupEventListeners(callbacks) {
    const finishBtn = document.querySelector('[data-action="finish"]');
    const restartBtn = document.querySelector('[data-action="restart"]');
    const downloadBtn = document.querySelector('[data-action="download"]');

    if (finishBtn && callbacks.onFinish) {
      finishBtn.addEventListener("click", () => {
        const feedback = this.getFeedback();
        callbacks.onFinish(feedback);
      });
    }

    if (restartBtn && callbacks.onRestart) {
      restartBtn.addEventListener("click", () => {
        callbacks.onRestart({});
      });
    }

    if (downloadBtn && callbacks.onDownload) {
      downloadBtn.addEventListener("click", () => {
        this.downloadSummary();
      });
    }

    // Setup star rating
    const stars = document.querySelectorAll(".star");
    stars.forEach((star) => {
      star.addEventListener("click", () => {
        const rating = parseInt(star.dataset.rating);
        this.setRating(rating);
      });
    });
  }

  setRating(rating) {
    const stars = document.querySelectorAll(".star");
    stars.forEach((star, index) => {
      if (index < rating) {
        star.classList.add("selected");
      } else {
        star.classList.remove("selected");
      }
    });
  }

  getFeedback() {
    const feedbackText = document.getElementById("feedback-text")?.value || "";
    const selectedStars = document.querySelectorAll(".star.selected");
    const rating = selectedStars.length;

    return {
      feedback_text: feedbackText,
      rating: rating,
      completion_time: new Date().toISOString(),
    };
  }

  downloadSummary() {
    const summaryData = {
      journey_name: "Journey Summary",
      completion_time: new Date().toISOString(),
      user_feedback: this.getFeedback(),
      status: "completed",
    };

    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(summaryData, null, 2));
    const downloadLink = document.createElement("a");
    downloadLink.setAttribute("href", dataStr);
    downloadLink.setAttribute(
      "download",
      `journey-summary-${new Date().getTime()}.json`,
    );
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
  }

  getFormData() {
    return this.getFeedback();
  }

  formatFieldName(key) {
    const names = {
      name: "Nome",
      email: "E-mail",
      phone: "Telefone",
      address: "Endereço",
      city: "Cidade",
      zipcode: "CEP",
      contact_preference: "Preferência de Contato",
      document_type: "Tipo de Documento",
      document_number: "Número do Documento",
      birth_date: "Data de Nascimento",
      income: "Renda Mensal",
      approval_status: "Status de Aprovação",
      processing_result: "Resultado do Processamento",
    };
    return names[key] || key.charAt(0).toUpperCase() + key.slice(1);
  }

  formatValue(value) {
    if (typeof value === "object") {
      return JSON.stringify(value, null, 2);
    }
    if (typeof value === "number" && value > 1000) {
      return value.toLocaleString("pt-BR");
    }
    return String(value);
  }
}

// Export para uso global
window.EndScreen = EndScreen;
