// Address Confirmation Screen - Tela de confirmação de endereço

class AddressConfirmationScreen {
  constructor() {
    this.container = null;
  }

  render(stepConfig, context = {}) {
    const currentAddress = context.current_address || "";

    return `
      <div class="address-content">
        <div class="step-header">
          <h3>${stepConfig.title || "🏠 Confirme seu Endereço"}</h3>
          <p>${stepConfig.description || "Precisamos confirmar onde você receberá seu cartão"}</p>
        </div>

        <form id="address-form" class="address-form">
          <div class="form-group">
            <label for="address-input">📍 Endereço completo:</label>
            <textarea 
              id="address-input" 
              class="form-control address-textarea" 
              rows="4"
              placeholder="Digite seu endereço completo (Rua, Número, Complemento, Bairro, Cidade, Estado, CEP)"
              required
            >${currentAddress}</textarea>
            <small class="form-help">
              Exemplo: Rua das Flores, 123, Apt 45, Centro, São Paulo, SP, 01234-567
            </small>
          </div>

          ${
            currentAddress
              ? `
            <div class="info-box">
              ℹ️ Este é o endereço que temos cadastrado. Você pode alterá-lo se necessário.
            </div>
          `
              : ""
          }

          <div class="form-actions">
            <button type="submit" class="btn btn-primary">
              ✅ Confirmar Endereço
            </button>
          </div>
        </form>
      </div>
    `;
  }

  setup(callbacks) {
    const form = document.getElementById("address-form");
    const addressInput = document.getElementById("address-input");

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();

        const address = addressInput?.value.trim();

        if (!address) {
          alert("Por favor, preencha o endereço");
          return;
        }

        if (address.length < 20) {
          alert("Por favor, forneça um endereço completo");
          return;
        }

        if (callbacks.onNext) {
          callbacks.onNext({
            confirmed_address: address,
          });
        }
      });
    }
  }

  destroy() {
    // Cleanup se necessário
  }
}
