// ============================================================
// ScoreManager – guarda a pontuação e o combo (multiplicador)
// ============================================================
import { JOGO } from '../config.js';

export default class ScoreManager {
  constructor(pontosIniciais = 0) {
    this.pontos = pontosIniciais;
    this.sequencia = 0;   // entregas corretas seguidas (base do combo)
  }

  // Multiplicador atual: 1, 2, 3 ... até ao máximo
  get combo() { return Math.max(1, Math.min(this.sequencia, JOGO.comboMaximo)); }

  // Entrega correta: sobe o combo e devolve os pontos ganhos
  entregaCorreta(pontosBase) {
    this.sequencia++;
    const ganhos = pontosBase * this.combo;
    this.pontos += ganhos;
    return ganhos;
  }

  // Erro (dado roubado ou a mais): perde pontos e o combo volta ao início
  penalizar(valor) {
    this.pontos = Math.max(0, this.pontos - valor);
    this.sequencia = 0;
  }

  bonus(valor) { this.pontos += valor; }
}
