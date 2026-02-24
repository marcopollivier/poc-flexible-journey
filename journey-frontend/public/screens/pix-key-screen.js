// Pix Key Screen - Tela de cadastro de chave PIX

class PixKeyScreen {
  constructor() {
    this.container = null;
    this.selectedKeyType = "cpf";
  }

  render(stepConfig, context = {}) {
    return `
      <div class="pix-key-content">
        <div class="step-header">
          <h3>${stepConfig.title || "🔑 Cadastre sua Chave PIX"}</h3>
          <p>${stepConfig.description || "Configure uma chave PIX para facilitar suas transações"}</p>
        </div>

        <div class="pix-info">
          <div class="info-box">
            💡 <strong>O que é chave PIX?</strong><br>
            É um identificador único que permite você receber e fazer transferências instantâneas.
          </div>
        </div>

        <form id="pix-key-form" class="pix-key-form">
          <div class="form-group">
            <label for="key-type-select">🏷️ Tipo de chave:</label>
            <select id="key-type-select" class="form-control">
              <option value="cpf">CPF</option>
              <option value="email">E-mail</option>
              <option value="phone">Celular</option>
              <option value="random">Chave Aleatória</option>
            </select>
          </div>

          <div id="key-input-container" class="form-group">
            <label for="pix-key-input" id="key-input-label">📝 CPF:</label>
            <input 
              type="text" 
              id="pix-key-input" 
              class="form-control" 
              placeholder="000.000.000-00"
              required
            />
            <small class="form-help" id="key-input-help">
              Digite seu CPF (apenas números)
            </small>
          </div>

          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" id="skip-pix" name="skip_pix">
              <span class="checkbox-text">
                Cadastrar chave PIX mais tarde
              </span>
            </label>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary">
              ✅ Cadastrar Chave
            </button>
          </div>
        </form>
      </div>
    `;
  }

  setup(callbacks) {
    const form = document.getElementById("pix-key-form");
    const keyTypeSelect = document.getElementById("key-type-select");
    const pixKeyInput = document.getElementById("pix-key-input");
    const keyInputLabel = document.getElementById("key-input-label");
    const keyInputHelp = document.getElementById("key-input-help");
    const keyInputContainer = document.getElementById("key-input-container");
    const skipPixCheckbox = document.getElementById("skip-pix");

    // Atualizar placeholder e validação baseado no tipo
    if (keyTypeSelect) {
      keyTypeSelect.addEventListener("change", (e) => {
        this.selectedKeyType = e.target.value;
        this.updateKeyInputFields(
          pixKeyInput,
          keyInputLabel,
          keyInputHelp,
          keyInputContainer,
        );
      });
    }

    // Toggle visibility do input quando marcar "pular"
    if (skipPixCheckbox) {
      skipPixCheckbox.addEventListener("change", (e) => {
        if (e.target.checked) {
          keyInputContainer.style.display = "none";
          keyTypeSelect.disabled = true;
          pixKeyInput.required = false;
        } else {
          keyInputContainer.style.display = "block";
          keyTypeSelect.disabled = false;
          pixKeyInput.required = true;
        }
      });
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();

        const skipPix = skipPixCheckbox?.checked || false;
        const keyType = keyTypeSelect?.value;
        const keyValue = pixKeyInput?.value.trim();

        if (skipPix) {
          if (callbacks.onSubmit) {
            callbacks.onSubmit({
              pix_registered: false,
              skipped: true,
            });
          }
          return;
        }

        if (!keyValue) {
          alert("Por favor, preencha a chave PIX");
          return;
        }

        if (!this.validateKeyValue(keyType, keyValue)) {
          alert("Chave PIX inválida para o tipo selecionado");
          return;
        }

        if (callbacks.onSubmit) {
          callbacks.onSubmit({
            pix_registered: true,
            pix_key_type: keyType,
            pix_key_value: keyValue,
          });
        }
      });
    }
  }

  updateKeyInputFields(input, label, help, container) {
    const configs = {
      cpf: {
        label: "📝 CPF:",
        placeholder: "000.000.000-00",
        help: "Digite seu CPF (apenas números)",
        type: "text",
      },
      email: {
        label: "📧 E-mail:",
        placeholder: "seu@email.com",
        help: "Digite um e-mail válido",
        type: "email",
      },
      phone: {
        label: "📱 Celular:",
        placeholder: "(11) 99999-9999",
        help: "Digite seu celular com DDD",
        type: "tel",
      },
      random: {
        label: "🎲 Chave Aleatória:",
        placeholder: "Será gerada automaticamente",
        help: "Uma chave aleatória será criada para você",
        type: "text",
      },
    };

    const config = configs[this.selectedKeyType];
    if (config && input && label && help) {
      label.textContent = config.label;
      input.placeholder = config.placeholder;
      input.type = config.type;
      help.textContent = config.help;

      if (this.selectedKeyType === "random") {
        input.value = this.generateRandomKey();
        input.readOnly = true;
      } else {
        input.value = "";
        input.readOnly = false;
      }
    }
  }

  validateKeyValue(type, value) {
    switch (type) {
      case "cpf":
        return /^\d{11}$|^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(value);
      case "email":
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      case "phone":
        return /^\d{10,11}$|^\(\d{2}\)\s?\d{4,5}-?\d{4}$/.test(value);
      case "random":
        return value.length > 0;
      default:
        return false;
    }
  }

  generateRandomKey() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
      /[xy]/g,
      function (c) {
        const r = (Math.random() * 16) | 0;
        const v = c === "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      },
    );
  }

  destroy() {
    this.selectedKeyType = "cpf";
  }
}
