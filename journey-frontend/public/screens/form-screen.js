// Form Screen - Tela de formulário genérica

class FormScreen {
  constructor() {
    this.container = null;
    this.formFields = {};
  }

  render(stepConfig, context = {}, stepName = "") {
    const fields = this.getFieldsForStep(stepName);

    return `
      <div class="form-content">
        <div class="step-header">
          <h3>${stepConfig.title || "📝 Formulário"}</h3>
          <p>${stepConfig.description || "Preencha os campos abaixo."}</p>
        </div>

        ${this.renderContext(context)}

        <form id="step-form" class="step-form">
          ${fields.map((field) => this.renderField(field)).join("")}
          
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">
              ➡️ Próximo
            </button>
          </div>
        </form>
      </div>
    `;
  }

  renderContext(context) {
    if (!context || Object.keys(context).length === 0) {
      return "";
    }

    const filteredContext = Object.entries(context).filter(
      ([key]) =>
        !["session_id", "journey_id", "user_id", "source"].includes(key),
    );

    if (filteredContext.length === 0) {
      return "";
    }

    return `
      <div class="context-display">
        <h4>📋 Dados Coletados</h4>
        ${filteredContext
          .map(
            ([key, value]) => `
            <div class="context-item">
              <span class="context-key">${this.formatFieldName(key)}:</span>
              <span class="context-value">${this.formatValue(value)}</span>
            </div>
          `,
          )
          .join("")}
      </div>
    `;
  }

  renderField(field) {
    switch (field.type) {
      case "text":
      case "email":
      case "tel":
      case "number":
        return `
          <div class="form-group">
            <label for="${field.name}">${field.label}:</label>
            <input 
              type="${field.type}" 
              id="${field.name}" 
              name="${field.name}" 
              class="form-control"
              placeholder="${field.placeholder || ""}"
              ${field.required ? "required" : ""}
              ${field.value ? `value="${field.value}"` : ""}
            >
          </div>
        `;

      case "select":
        return `
          <div class="form-group">
            <label for="${field.name}">${field.label}:</label>
            <select id="${field.name}" name="${field.name}" class="form-control" ${field.required ? "required" : ""}>
              <option value="">Selecione...</option>
              ${field.options
                .map(
                  (option) =>
                    `<option value="${option.value}">${option.label}</option>`,
                )
                .join("")}
            </select>
          </div>
        `;

      case "textarea":
        return `
          <div class="form-group">
            <label for="${field.name}">${field.label}:</label>
            <textarea 
              id="${field.name}" 
              name="${field.name}" 
              class="form-control"
              placeholder="${field.placeholder || ""}"
              rows="3"
              ${field.required ? "required" : ""}
            >${field.value || ""}</textarea>
          </div>
        `;

      default:
        return "";
    }
  }

  getFieldsForStep(stepName) {
    const fieldConfigs = {
      STEP1: [
        {
          name: "name",
          label: "👤 Nome Completo",
          type: "text",
          required: true,
          placeholder: "Digite seu nome completo",
        },
        {
          name: "email",
          label: "📧 E-mail",
          type: "email",
          required: true,
          placeholder: "seu.email@exemplo.com",
        },
        {
          name: "phone",
          label: "📱 Telefone",
          type: "tel",
          required: true,
          placeholder: "(11) 99999-9999",
        },
      ],
      STEP2: [
        {
          name: "address",
          label: "🏠 Endereço",
          type: "text",
          required: true,
          placeholder: "Rua, número, bairro",
        },
        {
          name: "city",
          label: "🏙️ Cidade",
          type: "text",
          required: true,
          placeholder: "Nome da cidade",
        },
        {
          name: "zipcode",
          label: "📮 CEP",
          type: "text",
          required: true,
          placeholder: "00000-000",
        },
        {
          name: "contact_preference",
          label: "📞 Preferência de Contato",
          type: "select",
          required: true,
          options: [
            { value: "email", label: "E-mail" },
            { value: "phone", label: "Telefone" },
            { value: "sms", label: "SMS" },
          ],
        },
      ],
      DOCUMENT_VALIDATION: [
        {
          name: "document_type",
          label: "📄 Tipo de Documento",
          type: "select",
          required: true,
          options: [
            { value: "cpf", label: "CPF" },
            { value: "rg", label: "RG" },
            { value: "cnh", label: "CNH" },
          ],
        },
        {
          name: "document_number",
          label: "🔢 Número do Documento",
          type: "text",
          required: true,
          placeholder: "000.000.000-00",
        },
        {
          name: "birth_date",
          label: "🎂 Data de Nascimento",
          type: "date",
          required: true,
        },
        {
          name: "income",
          label: "💰 Renda Mensal",
          type: "number",
          required: true,
          placeholder: "0.00",
        },
      ],
    };

    return (
      fieldConfigs[stepName] || [
        {
          name: "generic_input",
          label: "📝 Informação",
          type: "text",
          placeholder: "Digite aqui...",
        },
      ]
    );
  }

  setupEventListeners(callbacks) {
    const form = document.getElementById("step-form");

    if (form && callbacks.onSubmit) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const formData = this.getFormData();
        callbacks.onSubmit(formData);
      });
    }

    // Auto-save em campos
    const inputs = form?.querySelectorAll("input, select, textarea");
    inputs?.forEach((input) => {
      input.addEventListener("input", (e) => {
        this.formFields[e.target.name] = e.target.value;
      });
    });
  }

  getFormData() {
    const formData = {};
    const form = document.getElementById("step-form");

    if (form) {
      const formDataObj = new FormData(form);
      for (let [key, value] of formDataObj.entries()) {
        // Conversões de tipo
        const input = form.querySelector(`[name="${key}"]`);
        if (input?.type === "number") {
          formData[key] = parseFloat(value) || 0;
        } else if (input?.type === "checkbox") {
          formData[key] = input.checked;
        } else {
          formData[key] = value;
        }
      }
    }

    return formData;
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
    };
    return names[key] || key;
  }

  formatValue(value) {
    if (typeof value === "object") {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  }
}

// Export para uso global
window.FormScreen = FormScreen;
