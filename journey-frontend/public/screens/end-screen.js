// End Screen - Tela final da jornada com resumo dos dados

class EndScreen {
  constructor() {
    this.container = null;
  }

  render(stepConfig, context = {}) {
    return `
      <div class="end-content">
        <div class="step-header">
          <h3>${stepConfig.title || "✨ Jornada Concluída!"}</h3>
          <p>${stepConfig.description || "Confira abaixo o resumo das suas informações"}</p>
        </div>

        <div class="success-icon">
          <div class="icon-circle">✅</div>
          <p class="success-message">Processo finalizado com sucesso!</p>
        </div>

        ${this.renderCollectedData(context)}

        <div class="end-actions">
          <button type="button" id="restart-btn" class="btn btn-primary">
            🔄 Nova Jornada
          </button>
        </div>
      </div>
    `;
  }

  renderCollectedData(context) {
    const data = [];

    // Extrair informações relevantes do contexto
    if (context.user_id) {
      data.push({ label: "👤 Usuário", value: context.user_id });
    }

    if (context.journey_name) {
      data.push({ label: "🎯 Jornada", value: context.journey_name });
    }

    if (context.offer_accepted !== undefined) {
      data.push({ 
        label: "💰 Oferta", 
        value: context.offer_accepted ? "Aceita" : "Recusada" 
      });
    }

    if (context.limits && Array.isArray(context.limits)) {
      context.limits.forEach((limit, index) => {
        data.push({
          label: `💳 ${limit.type || `Limite ${index + 1}`}`,
          value: `R$ ${this.formatCurrency(limit.amount || 0)}`
        });
      });
    }

    if (context.due_date) {
      data.push({ label: "📅 Vencimento", value: `Dia ${context.due_date}` });
    }

    if (context.elastic_limit !== undefined) {
      data.push({ 
        label: "🔄 Limite Elástico", 
        value: context.elastic_limit ? "Sim" : "Não" 
      });
    }

    if (context.auto_debit !== undefined) {
      data.push({ 
        label: "🏦 Débito Automático", 
        value: context.auto_debit ? "Sim" : "Não" 
      });
    }

    if (context.blue_invoice !== undefined) {
      data.push({ 
        label: "📧 Fatura no Azul", 
        value: context.blue_invoice ? "Sim" : "Não" 
      });
    }

    if (context.confirmed_address) {
      data.push({ 
        label: "🏠 Endereço", 
        value: this.truncateText(context.confirmed_address, 50) 
      });
    }

    if (context.pix_registered !== undefined) {
      if (context.pix_registered) {
        data.push({ 
          label: "🔑 Chave PIX", 
          value: `${this.formatPixType(context.pix_key_type)}: ${context.pix_key_value}` 
        });
      } else {
        data.push({ label: "🔑 Chave PIX", value: "Não cadastrada" });
      }
    }

    if (data.length === 0) {
      return `
        <div class="collected-data">
          <h4>📋 Dados Coletados</h4>
          <p class="no-data">Nenhum dado adicional coletado.</p>
        </div>
      `;
    }

    return `
      <div class="collected-data">
        <h4>📋 Resumo dos Dados</h4>
        <div class="data-list">
          ${data.map(item => `
            <div class="data-item">
              <span class="data-label">${item.label}:</span>
              <span class="data-value">${item.value}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }

  formatPixType(type) {
    const types = {
      cpf: "CPF",
      email: "E-mail",
      phone: "Celular",
      random: "Aleatória"
    };
    return types[type] || type;
  }

  truncateText(text, maxLength) {
    if (!text) return "N/A";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  }

  setup(callbacks) {
    const restartBtn = document.getElementById("restart-btn");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        window.location.reload();
      });
    }
  }

  destroy() {
    // Cleanup se necessário
  }
}
