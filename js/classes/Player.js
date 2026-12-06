// ============================================================
// Player – o Guardião (avatar da identidade digital do jogador).
// Controlo: teclado (setas/WASD) OU rato/toque (move-se para onde clicas).
// Usa uma spritesheet animada: 4 direções x 4 frames (ver BootScene).
// ============================================================
import { JOGO } from '../config.js';

// Linha de cada direção na spritesheet (cada linha tem 4 frames de animação)
const LINHA = { baixo: 0, esq: 1, dir: 2, cima: 3 };

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(cena, x, y) {
    super(cena, x, y, 'guardiao', 0);          // 'guardiao' = spritesheet; 0 = frame inicial
    cena.add.existing(this);
    cena.physics.add.existing(this);
    this.setScale(1.3).setDepth(8).setCollideWorldBounds(true);   // não sai dos limites da arena
    this.body.setSize(26, 26).setOffset(11, 12);                  // caixa de colisão menor que o desenho

    this.direcao = 'baixo';        // direção para onde está virado
    this.alvo = null;              // ponto para onde o rato/toque mandou ir ({x, y} ou null)
    this.carregando = [];          // lista de dados que o Guardião leva consigo
    this.invulneravelAte = 0;      // depois de um roubo fica protegido até este instante (ms)
    this.escondidoAte = 0;         // (reservado ao power-up VPN: trackers deixam de o detetar)
  }

  // Chamado em cada frame pela GameScene. "teclas" vem de createCursorKeys + addKeys.
  atualizar(teclas) {
    // vx, vy = direção do movimento (-1, 0 ou 1 em cada eixo)
    let vx = 0, vy = 0;
    if (teclas.left.isDown || teclas.a.isDown) vx -= 1;
    if (teclas.right.isDown || teclas.d.isDown) vx += 1;
    if (teclas.up.isDown || teclas.w.isDown) vy -= 1;
    if (teclas.down.isDown || teclas.s.isDown) vy += 1;

    if (vx || vy) {
      this.alvo = null;                                  // o teclado tem prioridade sobre o rato
      const n = Math.hypot(vx, vy);                      // normaliza: na diagonal não anda mais depressa
      vx /= n; vy /= n;
    } else if (this.alvo) {
      // Sem teclado: anda em direção ao ponto clicado com o rato/toque
      const dx = this.alvo.x - this.x, dy = this.alvo.y - this.y;
      const dist = Math.hypot(dx, dy);                   // distância até ao alvo
      if (dist < 8) this.alvo = null;                    // chegou: pára
      else { vx = dx / dist; vy = dy / dist; }           // vetor unitário em direção ao alvo
    }

    // Define a velocidade do corpo físico (píxeis por segundo)
    this.setVelocity(vx * JOGO.velocidadeJogador, vy * JOGO.velocidadeJogador);

    // --- Animação conforme a direção ---
    if (vx || vy) {
      // Decide a direção dominante: horizontal (esq/dir) ou vertical (cima/baixo)
      this.direcao = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'esq' : 'dir') : (vy < 0 ? 'cima' : 'baixo');
      this.anims.play('guardiao_' + this.direcao, true);  // true = não reinicia se já estiver a tocar
    } else {
      this.anims.stop();                                  // parado: pára a animação...
      this.setFrame(LINHA[this.direcao] * 4);             // ...e mostra o frame "parado" dessa direção
    }

    // Os dados carregados ficam empilhados por cima da cabeça do Guardião.
    // Clamp limita o x para os dados (130 px de largura) não saírem do ecrã junto às bordas.
    const xPilha = Phaser.Math.Clamp(this.x, 85, 875);
    this.carregando.forEach((item, i) => item.setPosition(xPilha, this.y - 52 - i * 30));
  }
}
