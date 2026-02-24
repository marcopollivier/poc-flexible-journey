// Due Date Screen - Tela de seleção de vencimento

class DueDateScreen {
  constructor() {
    this.container = null;
    this.selectedDueDate = null;
  }

  render(stepConfig, context = {}) {
    const dueDates = context.available_due_dates || [];

    return `
      <div class="due-date-content">
        <div class="step-header">
          <h3>${stepConfig.title || "📅 Escolha seu Vencimento"}</h3>
          <p>${stepConfig.description || "Selecione o melhor dia de vencimento para você"}</p>
        </div>

        <form id="due-date-form" class="due-date-form">
          <div class="form-group">
            <label for="due-date-select">📆 Dia do vencimento:</label>
            <select id="due-date-select" class="form-control" required>
              <option value="">Selecione um dia</option>
              ${
                dueDates.length > 0
                  ? dueDates
                      .map(
                        (date) =>
                          `<option value="${date}">Dia ${date}</option>`,
                      )
                      .join("")
                  : this.renderDefaultDueDates()
              }
            </select>
          </div>

          <div class="form-group">
            <label class="section-label">⚙️ Recursos Adicionais:</label>
            
            <div class="checkbox-group">
              <label class="checkbox-label">
                <input type="checkbox" id="elastic-limit" name="elastic_limit">
                <span class="checkbox-text">
                  <strong>Limite Elástico</strong>
                  <small>Aumente seu limite quando precisar</small>
                </span>
              </label>

              <label class="checkbox-label">
                <input type="checkbox" id="auto-debit" name="auto_debit">
                <span class="checkbox-text">
                  <strong>Débito Automático</strong>
                  <small>Pague automaticamente todo mês</small>
                </span>
              </label>

              <label class="checkbox-label">
                <input type="checkbox" id="blue-invoice" name="blue_invoice">
                <span class="checkbox-text">
                  <strong>Fatura no Azul</strong>
                  <small>Receba sua fatura por email</small>
                </span>
              </label>
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary">
              ➡️ Confirmar
            </button>
          </div>
        </form>
      </div>
    `;
  }

  renderDefaultDueDates() {
    const defaultDates = [5, 10, 15, 20, 25];
    return defaultDates
      .map((date) => `<option value="${date}">Dia ${date}</option>`)
      .join("");
  }

  setup(callbacks) {
    const form = document.getElementById("due-date-form");
    const dueDateSelect = document.getElementById("due-date-select");

    if (dueDateSelect) {
      dueDateSelect.addEventListener("change", (e) => {
        this.selectedDueDate = e.target.value;
      });
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();

        const elasticLimit =
          document.getElementById("elastic-limit")?.checked || false;
        const autoDebit =
          document.getElementById("auto-debit")?.checked || false;
        const blueInvoice =
          document.getElementById("blue-invoice")?.checked || false;
        const dueDate = dueDateSelect?.value;

        if (!dueDate) {
          alert("Por favor, selecione um dia de vencimento");
          return;
        }

        if (callbacks.onSubmit) {
          callbacks.onSubmit({
            due_date: parseInt(dueDate),
            elastic_limit: elasticLimit,
            auto_debit: autoDebit,
            blue_invoice: blueInvoice,
          });
        }
      });
    }
  }

  destroy() {
    this.selectedDueDate = null;
  }
}
