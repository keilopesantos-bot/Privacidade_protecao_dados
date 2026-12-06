// ============================================================
// ScoreManager – guarda a pontuação e o combo (multiplicador)
// ------------------------------------------------------------
// Separar a pontuação numa classe própria deixa a GameScene mais
// simples: ela só diz "houve uma entrega correta" ou "houve um erro".
// ============================================================
import { JOGO } from '../config.js';

export default class ScoreManager {
  // pontosIniciais: pontos com que se começa (no nível 2 vêm do nível 1)
  constructor(pontosIniciais = 0) {
    this.pontos = pontosIniciais;
    this.sequencia = 0;   // número de entregas corretas seguidas (base do combo)
  }

  // Multiplicador atual: 1, 2, 3 ... até ao máximo definido em config.js.
  // "get" permite usar this.combo como se fosse uma variável (sem parênteses).
  get combo() { return Math.max(1, Math.min(this.sequencia, JOGO.comboMaximo)); }

  // Entrega correta: sobe o combo e devolve os pontos ganhos.
  // Ex.: dado de 100 pontos com combo ×2 -> 200 pontos.
  entregaCorreta(pontosBase) {
    this.sequencia++;
    const ganhos = pontosBase * this.combo;
    this.pontos += ganhos;
    return ganhos;
  }

  // Erro (dado roubado ou entregue a mais): perde pontos e o combo volta ao início.
  // Math.max(0, ...) impede que a pontuação fique negativa.
  penalizar(valor) {
    this.pontos = Math.max(0, this.pontos - valor);
    this.sequencia = 0;
  }

  // Pontos extra que não mexem no combo (ex.: bónus de rapidez)
  bonus(valor) { this.pontos += valor; }
}
