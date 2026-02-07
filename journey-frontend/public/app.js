// Instância do Journey Engine
const journeyEngine = new JourneyEngine();

// Elementos DOM
const screens = {
  start: document.getElementById("start-screen"),
  journey: document.getElementById("journey-screen"),
  loading: document.getElementById("loading-screen"),
  error: document.getElementById("error-screen"),
};

const elements = {
  backBtn: document.getElementById("back-btn"),
  screenTitle: document.getElementById("screen-title"),
  progressText: document.getElementById("progress-text"),
  journeySelect: document.getElementById("journey-select"),
  userIdInput: document.getElementById("user-id"),
  startJourneyBtn: document.getElementById("start-journey"),
  journeyContent: document.getElementById("journey-content"),
  errorMessage: document.getElementById("error-message"),
  retryBtn: document.getElementById("retry-btn"),
  // Debug elements
  debugSession: document.getElementById("debug-session"),
  debugStep: document.getElementById("debug-step"),
  debugJourney: document.getElementById("debug-journey"),
  debugContext: document.getElementById("debug-context"),
};

// Estado da aplicação
let currentFormData = {};

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
  initializeApp();
  setupEventListeners();
});

// Configuração inicial
function initializeApp() {
  showScreen("start");
  updateDebugInfo();

  // Callback para mudanças de loading
  journeyEngine.onLoadingChange = (loading) => {
    if (loading) {
      showScreen("loading");
    }
  };
}

// Event listeners
function setupEventListeners() {
  // Botão iniciar jornada
  elements.startJourneyBtn.addEventListener("click", handleStartJourney);

  // Botão voltar
  elements.backBtn.addEventListener("click", handleBackNavigation);

  // Botão retry
  elements.retryBtn.addEventListener("click", () => {
    showScreen("start");
    journeyEngine.reset();
    updateDebugInfo();
  });
}

// Iniciar jornada
async function handleStartJourney() {
  console.log("🎯 handleStartJourney iniciado");

  try {
    const journeyName = elements.journeySelect.value;
    const userId = elements.userIdInput.value.trim();

    console.log("📋 Dados coletados do form:", { journeyName, userId });

    if (!userId) {
      alert("Por favor, insira um ID de usuário");
      return;
    }

    const initialContext = {
      source: "mobile_simulator",
      user_agent: navigator.userAgent,
      timestamp: new Date().toISOString(),
    };

    console.log("🔧 Contexto inicial:", initialContext);
    console.log("📞 Chamando journeyEngine.startJourney...");

    const journeyData = await journeyEngine.startJourney(
      journeyName,
      userId,
      initialContext,
      "1.0.0", // journeyVersion
    );

    console.log("✅ Jornada iniciada com sucesso:", journeyData);

    showJourneyScreen(journeyData);
    updateDebugInfo();
  } catch (error) {
    console.error("💥 Erro em handleStartJourney:", error);
    showError(`Erro ao iniciar jornada: ${error.message}`);
  }
}

// Navegação para trás
async function handleBackNavigation() {
  try {
    const journeyData = await journeyEngine.navigateBack();
    showJourneyScreen(journeyData);
    updateDebugInfo();
  } catch (error) {
    showError(`Erro ao voltar: ${error.message}`);
  }
}

// Processar step
async function handleStepSubmit(action, payload = {}) {
  try {
    // Tratar ação de cancelar - volta para tela inicial
    if (action === "cancel") {
      journeyEngine.reset();
      showScreen("start");
      updateDebugInfo();
      return;
    }

    const currentStep = journeyEngine.currentStep;
    const journeyData = await journeyEngine.processStep(
      currentStep,
      action,
      payload,
    );

    showJourneyScreen(journeyData);
    updateDebugInfo();
  } catch (error) {
    showError(`Erro ao processar step: ${error.message}`);
  }
}

// Mostrar tela da jornada
function showJourneyScreen(journeyData) {
  const { navigation, context, actions } = journeyData;

  // Atualizar header
  elements.screenTitle.textContent = getStepTitle(navigation.current);
  elements.progressText.textContent = `${navigation.progress.step}/${navigation.progress.total}`;

  // Mostrar/esconder botão voltar
  elements.backBtn.style.display = navigation.allow_back ? "block" : "none";

  // Gerar conteúdo da tela
  elements.journeyContent.innerHTML = generateStepContent(
    navigation.current,
    context,
    actions,
  );

  // Configurar event listeners dos botões
  setupStepEventListeners();

  showScreen("journey");
}

// Gerar conteúdo do step
function generateStepContent(stepName, context, actions) {
  const stepConfig = getStepConfig(stepName);

  let html = `
        <div class="step-content">
            <div class="step-header">
                <h3>${stepConfig.title}</h3>
                <p>${stepConfig.description}</p>
            </div>
    `;

  // Mostrar contexto atual
  if (Object.keys(context).length > 0) {
    html += `
            <div class="context-display">
                <h4>📋 Dados Coletados</h4>
                ${Object.entries(context)
                  .map(
                    ([key, value]) => `
                    <div class="context-item">
                        <span class="context-key">${key}:</span>
                        <span class="context-value">${formatValue(value)}</span>
                    </div>
                `,
                  )
                  .join("")}
            </div>
        `;
  }

  // Gerar formulário baseado no step
  html += generateStepForm(stepName, stepConfig);

  // Botões de ação
  html += `
            <div class="step-actions">
                ${actions
                  .map((action) => {
                    if (action === "back") return ""; // Botão de voltar é no header

                    // Não mostrar botão "submit" (Continuar) nas telas finais
                    if (
                      action === "submit" &&
                      (stepName === "END" ||
                        stepName === "COMPLETED" ||
                        stepName === "FINISHED")
                    ) {
                      return "";
                    }

                    const config = getActionConfig(action);
                    return `
                        <button class="btn-${config.type}" data-action="${action}">
                            ${config.label}
                        </button>
                    `;
                  })
                  .join("")}
            </div>
        </div>
    `;

  return html;
}

// Configurar event listeners dos steps
function setupStepEventListeners() {
  // Botões de ação
  elements.journeyContent.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const action = e.target.getAttribute("data-action");
      const payload = collectFormData();
      handleStepSubmit(action, payload);
    });
  });

  // Inputs do formulário
  elements.journeyContent
    .querySelectorAll("input, select, textarea")
    .forEach((input) => {
      input.addEventListener("input", (e) => {
        currentFormData[e.target.name] = e.target.value;
      });
    });
}

// Coletar dados do formulário
function collectFormData() {
  const formData = {};

  elements.journeyContent
    .querySelectorAll("input, select, textarea")
    .forEach((input) => {
      if (input.name) {
        let value = input.value;

        // Conversões de tipo
        if (input.type === "number") {
          value = parseFloat(value) || 0;
        } else if (input.type === "checkbox") {
          value = input.checked;
        }

        formData[input.name] = value;
      }
    });

  return formData;
}

// Mostrar tela específica
function showScreen(screenName) {
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[screenName].classList.add("active");
}

// Mostrar erro
function showError(message) {
  elements.errorMessage.textContent = message;
  showScreen("error");
}

// Atualizar informações de debug
function updateDebugInfo() {
  const journeyData = journeyEngine.journeyData;

  elements.debugSession.textContent = journeyEngine.sessionId || "-";
  elements.debugStep.textContent = journeyEngine.currentStep || "-";
  elements.debugJourney.textContent = journeyData?.journey_id || "-";
  elements.debugContext.textContent = JSON.stringify(
    journeyEngine.context,
    null,
    2,
  );
}

// Obter título do step
function getStepTitle(stepName) {
  return getStepConfig(stepName).title;
}

// Configurações de steps
function getStepConfig(stepName) {
  const configs = {
    START: {
      title: "🚀 Início",
      description: "Bem-vindo! Vamos começar sua jornada.",
    },
    STEP1: {
      title: "📝 Dados Pessoais",
      description: "Informe seus dados para continuar.",
    },
    STEP2: {
      title: "📧 Contato",
      description: "Como podemos entrar em contato?",
    },
    DOCUMENT_INPUT: {
      title: "📄 Documentação",
      description: "Informe seus dados documentais.",
    },
    CREDIT_ANALYSIS: {
      title: "🔍 Análise de Crédito",
      description: "Analisando sua solicitação...",
    },
    CREDIT_LIMIT_CONFIRMATION: {
      title: "✅ Confirmação",
      description: "Confirme os dados do seu limite.",
    },
    END: {
      title: "✨ Finalizado",
      description: "Jornada concluída com sucesso!",
    },
    COMPLETED: {
      title: "✨ Concluído",
      description: "Processo finalizado!",
    },
  };

  return (
    configs[stepName] || {
      title: stepName,
      description: "Step personalizado",
    }
  );
}

// Gerar formulário do step
function generateStepForm(stepName, stepConfig) {
  const forms = {
    STEP1: `
            <div class="form-group">
                <label for="name">Nome Completo:</label>
                <input type="text" name="name" placeholder="Digite seu nome completo" required>
            </div>
        `,
    STEP2: `
            <div class="form-group">
                <label for="email">E-mail:</label>
                <input type="email" name="email" placeholder="seu@email.com" required>
            </div>
            <div class="form-group">
                <label for="phone">Telefone (opcional):</label>
                <input type="tel" name="phone" placeholder="(11) 99999-9999">
            </div>
        `,
    DOCUMENT_INPUT: `
            <div class="form-group">
                <label for="document_type">Tipo de Documento:</label>
                <select name="document_type" required>
                    <option value="">Selecione...</option>
                    <option value="CPF">CPF</option>
                    <option value="CNPJ">CNPJ</option>
                </select>
            </div>
            <div class="form-group">
                <label for="document_number">Número do Documento:</label>
                <input type="text" name="document_number" placeholder="000.000.000-00" required>
            </div>
            <div class="form-group">
                <label for="document_valid">Documento Válido:</label>
                <select name="document_valid" required>
                    <option value="">Simular...</option>
                    <option value="true">Sim - Documento Válido</option>
                    <option value="false">Não - Documento Inválido</option>
                </select>
            </div>
        `,
    CREDIT_LIMIT_CONFIRMATION: `
            <div class="form-group">
                <label for="limit_confirmation">Confirmar Limite:</label>
                <select name="limit_confirmation" required>
                    <option value="">Escolha uma opção...</option>
                    <option value="true">Aceitar Limite</option>
                    <option value="false">Recusar Limite</option>
                </select>
            </div>
        `,
  };

  return (
    forms[stepName] || "<p>📝 Nenhum formulário necessário para este step.</p>"
  );
}

// Configurações de ações
function getActionConfig(action) {
  const configs = {
    submit: { label: "Continuar →", type: "primary" },
    confirm: { label: "Confirmar ✓", type: "primary" },
    cancel: { label: "Cancelar", type: "secondary" },
    retry: { label: "Tentar Novamente", type: "secondary" },
  };

  return configs[action] || { label: action, type: "secondary" };
}

// Formatar valores para exibição
function formatValue(value) {
  if (typeof value === "boolean") {
    return value ? "Sim" : "Não";
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}
