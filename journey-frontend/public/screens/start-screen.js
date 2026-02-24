// Start Screen - Tela inicial de seleção de jornada

class StartScreen {
  constructor() {
    this.container = null;
  }

  render() {
    return `
      <div class="start-content">
        <div class="logo">
          <h1>🧭 Journey Control POC</h1>
          <p>Sistema de controle de jornadas mobile desacoplado</p>
        </div>

        <div class="journey-form">
          <div class="form-group">
            <label for="journey-select">🎯 Escolha uma jornada:</label>
            <select id="journey-select" class="form-control">
              <option value="unef">💳 Produto UNEF (1 limite + endereço)</option>
              <option value="uef">🏦 Produto UEF (2 limites + PIX)</option>
            </select>
          </div>

          <div class="form-group">
            <label for="user-id">👤 ID do Usuário:</label>
            <input 
              type="text" 
              id="user-id" 
              class="form-control" 
              placeholder="Digite seu ID (ex: user123)"
              value="user123"
            >
          </div>

          <button id="start-journey" class="btn btn-primary">
            🚀 Iniciar Jornada
          </button>
        </div>

        <div class="features">
          <h3>✨ Funcionalidades:</h3>
          <ul>
            <li>🔄 Controle dinâmico de jornadas</li>
            <li>📊 Rastreamento de progresso</li>
            <li>💾 Estado persistente</li>
            <li>🎨 Interface adaptável</li>
          </ul>
        </div>
      </div>
    `;
  }

  setupEventListeners(callbacks) {
    console.log(
      "🟡 [START-SCREEN.setupEventListeners] Configurando listeners...",
    );
    const startButton = document.getElementById("start-journey");
    const journeySelect = document.getElementById("journey-select");
    const userIdInput = document.getElementById("user-id");
    console.log("🔍 [START-SCREEN.setupEventListeners] Elementos:", {
      startButton,
      journeySelect,
      userIdInput,
    });

    if (startButton && callbacks.onStartJourney) {
      startButton.addEventListener("click", () => {
        const journeyName = journeySelect?.value;
        const userId = userIdInput?.value?.trim();

        if (!userId) {
          alert("Por favor, insira um ID de usuário");
          return;
        }

        callbacks.onStartJourney(journeyName, userId);
      });
    }
  }

  getFormData() {
    return {
      journeyName: document.getElementById("journey-select")?.value,
      userId: document.getElementById("user-id")?.value?.trim(),
    };
  }
}

// Export para uso global
window.StartScreen = StartScreen;
