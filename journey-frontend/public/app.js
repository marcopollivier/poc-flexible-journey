// App principal com ScreenManager
let journeyEngine;
let screenManager;

// Elementos DOM
let screens;
let elements;

// Estado da aplicação
let currentJourneyData = null;

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
  // Inicializar instâncias após DOM carregar
  journeyEngine = new JourneyEngine();
  screenManager = new ScreenManager();

  // Inicializar elementos DOM
  screens = {
    start: document.getElementById("start-screen"),
    journey: document.getElementById("journey-screen"),
    loading: document.getElementById("loading-screen"),
    error: document.getElementById("error-screen"),
  };

  elements = {
    screenTitle: document.getElementById("screen-title"),
    progressText: document.getElementById("progress-text"),
    errorMessage: document.getElementById("error-message"),
    retryBtn: document.getElementById("retry-btn"),
    // Debug elements
    debugSession: document.getElementById("debug-session"),
    debugStep: document.getElementById("debug-step"),
    debugJourney: document.getElementById("debug-journey"),
    debugContext: document.getElementById("debug-context"),
  };

  initializeApp();
  setupEventListeners();
});

// Configuração inicial
function initializeApp() {
  showScreen("start");
  updateDebugInfo();

  // Renderizar tela inicial
  screenManager.renderStartScreen({
    onStartJourney: handleStartJourney,
  });

  // Callback para mudanças de loading
  journeyEngine.onLoadingChange = (loading) => {
    if (loading) {
      showScreen("loading");
    }
  };
}

// Event listeners
function setupEventListeners() {
  // Botão retry
  elements.retryBtn?.addEventListener("click", () => {
    showScreen("start");
    journeyEngine.reset();
    updateDebugInfo();

    // Re-renderizar tela inicial
    screenManager.renderStartScreen({
      onStartJourney: handleStartJourney,
    });
  });
}

// Iniciar jornada
async function handleStartJourney(journeyName, userId) {
  console.log("\n=== 🚀 INICIANDO JORNADA ===");
  console.log("Journey:", journeyName, "| User:", userId);

  try {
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
      "1.0.0",
    );

    console.log(
      "✅ Jornada iniciada - Step atual:",
      journeyData.navigation?.current,
    );
    console.log("📋 Step config:", journeyData.step_config);
    currentJourneyData = journeyData;

    console.log("🎬 Chamando showJourneyScreen...");
    showJourneyScreen(journeyData);
    updateDebugInfo();
  } catch (error) {
    console.error("💥 Erro em handleStartJourney:", error);
    showError(error.message);
  }
}

// Mostrar tela de jornada
function showJourneyScreen(journeyData) {
  console.log("\n=== 🎨 RENDERIZANDO TELA ===");
  const { navigation, context, actions } = journeyData;
  console.log(
    "Step:",
    navigation.current,
    "| Progress:",
    `${navigation.progress.step}/${navigation.progress.total}`,
  );

  // Atualizar título e progresso
  elements.screenTitle.textContent = getStepTitle(navigation.current);
  elements.progressText.textContent = `${navigation.progress.step}/${navigation.progress.total}`;

  // Usar step_config da API ou fallback
  const stepConfig =
    journeyData.step_config || screenManager.getStepConfig(navigation.current);
  const stepType =
    journeyData.step_config?.type || determineStepType(navigation.current);

  console.log("📋 Step config:", stepConfig);
  console.log("🎯 Step type:", stepType);

  // Renderizar tela baseada no tipo
  console.log("🎬 Renderizando com stepType:", stepType);
  screenManager.renderScreen(
    navigation.current,
    stepType,
    stepConfig,
    context,
    {
      onContinue: (data) => handleStepAction("continue", data),
      onSubmit: (data) => handleStepAction("submit", data),
      onProcessingComplete: (data) => handleStepAction("continue", data),
      onRetry: () => handleRetry(),
      onFinish: () => handleFinish(),
      onRestart: () => handleRestart(),
      onDownload: () => handleDownload(),
    },
  );

  showScreen("journey");
  updateDebugInfo();
}

// Manipular ação do step
async function handleStepAction(action, formData = {}) {
  console.log("\n=== ➡️ PROCESSANDO AÇÃO ===");
  console.log(
    "Ação:",
    action,
    "| Step atual:",
    currentJourneyData.navigation.current,
  );
  console.log("Form data:", formData);

  try {
    const response = await journeyEngine.processStep(
      currentJourneyData.navigation.current,
      action,
      formData,
    );

    console.log(
      "✅ Ação processada - Novo step:",
      response.navigation?.current,
    );

    currentJourneyData = response;

    console.log("🎬 Chamando showJourneyScreen...");
    showJourneyScreen(response);
    updateDebugInfo();
  } catch (error) {
    console.error("💥 Erro ao processar step:", error);
    showError(error.message);
  }
}

// Determinar tipo de step
function determineStepType(stepName) {
  // Mapeamento de steps para tipos de tela
  const stepTypes = {
    START: "entry",
    STEP1: "form",
    STEP2: "form",
    DOCUMENT_VALIDATION: "form",
    CREDIT_ANALYSIS: "processing",
    CREDIT_APPROVAL: "approval",
    END: "end",
    COMPLETED: "end",
  };

  return stepTypes[stepName] || "form";
}

// Handlers para ações específicas
function handleRetry() {
  showScreen("start");
  journeyEngine.reset();
  updateDebugInfo();

  screenManager.renderStartScreen({
    onStartJourney: handleStartJourney,
  });
}

function handleFinish() {
  console.log("🏁 Jornada finalizada");
  showScreen("start");
  journeyEngine.reset();
  updateDebugInfo();

  screenManager.renderStartScreen({
    onStartJourney: handleStartJourney,
  });
}

function handleRestart() {
  handleFinish();
}

function handleDownload() {
  console.log("📄 Download solicitado");
  // Implementação do download será feita pela própria tela
}

// Mostrar tela específica
function showScreen(screenName) {
  Object.values(screens).forEach((screen) =>
    screen?.classList.remove("active"),
  );
  screens[screenName]?.classList.add("active");
}

// Mostrar erro
function showError(message) {
  elements.errorMessage.textContent = message;
  showScreen("error");
}

// Atualizar informações de debug
function updateDebugInfo() {
  elements.debugSession.textContent = journeyEngine.currentSession || "-";
  elements.debugStep.textContent =
    currentJourneyData?.navigation?.current || "-";
  elements.debugJourney.textContent = currentJourneyData?.journey_id || "-";
  elements.debugContext.textContent = JSON.stringify(
    currentJourneyData?.context || {},
    null,
    2,
  );
}

// Obter título do step
function getStepTitle(stepName) {
  return screenManager.getStepConfig(stepName).title;
}
