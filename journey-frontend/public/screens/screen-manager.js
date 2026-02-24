// Screen Manager - Gerencia as diferentes telas da jornada
console.log("🟢 [SCREEN-MANAGER] Definindo classe ScreenManager");

class ScreenManager {
  constructor() {
    console.log("🟢 [SCREEN-MANAGER] Constructor chamado");
    console.log("🔍 [SCREEN-MANAGER] Verificando classes de screens:");
    console.log("  - StartScreen:", typeof StartScreen);
    console.log("  - PreOfferScreen:", typeof PreOfferScreen);
    console.log("  - OfferScreen:", typeof OfferScreen);
    console.log("  - DueDateScreen:", typeof DueDateScreen);
    console.log(
      "  - AddressConfirmationScreen:",
      typeof AddressConfirmationScreen,
    );
    console.log("  - PixKeyScreen:", typeof PixKeyScreen);
    console.log("  - ProcessingScreen:", typeof ProcessingScreen);
    console.log("  - EndScreen:", typeof EndScreen);

    this.screens = {
      start: new StartScreen(),
      preOffer: new PreOfferScreen(),
      offer: new OfferScreen(),
      dueDate: new DueDateScreen(),
      addressConfirmation: new AddressConfirmationScreen(),
      pixKey: new PixKeyScreen(),
      processing: new ProcessingScreen(),
      end: new EndScreen(),
    };

    this.currentScreen = null;
    this.currentScreenType = null;
  }

  // Mapear tipo de step para tela
  getScreenTypeForStep(stepType) {
    const mapping = {
      pre_offer: "preOffer",
      offer: "offer",
      due_date: "dueDate",
      address_confirmation: "addressConfirmation",
      pix_key: "pixKey",
      processing: "processing",
      end: "end",
    };

    return mapping[stepType] || "offer"; // default para offer
  }

  // Renderizar tela baseada no step
  renderScreen(stepName, stepType, stepConfig, context, callbacks) {
    const screenType = this.getScreenTypeForStep(stepType);
    console.log("🎨 ScreenManager.renderScreen:");
    console.log(
      "  stepName:",
      stepName,
      "| stepType:",
      stepType,
      "→ screenType:",
      screenType,
    );
    const screen = this.screens[screenType];

    if (!screen) {
      console.error(`❌ Screen type '${screenType}' não encontrada`);
      return;
    }

    // Cleanup da tela anterior se necessário
    if (this.currentScreen && this.currentScreen.destroy) {
      this.currentScreen.destroy();
    }

    this.currentScreen = screen;
    this.currentScreenType = screenType;

    // Renderizar HTML
    const container = document.getElementById("journey-content");
    if (container) {
      console.log("📝 Renderizando HTML da screen...");
      container.innerHTML = screen.render(stepConfig, context, stepName);
      console.log("✅ HTML renderizado");

      // Setup event listeners (suporta ambos os métodos)
      if (screen.setup) {
        screen.setup(callbacks);
      } else if (screen.setupEventListeners) {
        screen.setupEventListeners(callbacks);
      }
    }

    return screen;
  }

  // Renderizar tela de start
  renderStartScreen(callbacks) {
    const screen = this.screens.start;
    const container = document.getElementById("start-screen");

    if (container) {
      console.log("🟡 [SCREEN-MANAGER.renderStartScreen] Renderizando HTML...");
      container.innerHTML = screen.render();
      console.log("✅ [SCREEN-MANAGER.renderStartScreen] HTML renderizado");

      if (screen.setup) {
        console.log(
          "🟡 [SCREEN-MANAGER.renderStartScreen] Chamando screen.setup()",
        );
        screen.setup(callbacks);
      } else if (screen.setupEventListeners) {
        console.log(
          "🟡 [SCREEN-MANAGER.renderStartScreen] Chamando screen.setupEventListeners()",
        );
        screen.setupEventListeners(callbacks);
      }
      console.log(
        "✅ [SCREEN-MANAGER.renderStartScreen] Event listeners configurados",
      );
    } else {
      console.error(
        "❌ [SCREEN-MANAGER.renderStartScreen] Container não encontrado!",
      );
    }

    this.currentScreen = screen;
    this.currentScreenType = "start";

    return screen;
  }

  // Obter dados do formulário da tela atual
  getCurrentFormData() {
    if (this.currentScreen && this.currentScreen.getFormData) {
      return this.currentScreen.getFormData();
    }
    return {};
  }

  // Cleanup
  cleanup() {
    if (this.currentScreen && this.currentScreen.destroy) {
      this.currentScreen.destroy();
    }
    this.currentScreen = null;
    this.currentScreenType = null;
  }

  // Obter configuração de step (fallback para compatibilidade)
  getStepConfig(stepName) {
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
      DOCUMENT_VALIDATION: {
        title: "📄 Validação de Documento",
        description: "Informe seus dados documentais.",
      },
      CREDIT_ANALYSIS: {
        title: "🔍 Análise de Crédito",
        description: "Analisando sua solicitação...",
      },
      CREDIT_APPROVAL: {
        title: "⚖️ Resultado da Análise",
        description: "Resultado da análise de crédito",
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
}

// Export para uso global
window.ScreenManager = ScreenManager;
