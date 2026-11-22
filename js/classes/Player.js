// ============================================================
// Player – o Guardião (avatar da identidade digital do jogador).
// Controlo: teclado (setas/WASD) OU rato/toque (move-se para onde clicas).
// ============================================================
import { JOGO } from '../config.js';

const LINHA = { baixo: 0, esq: 1, dir: 2, cima: 3 };   // linha de cada direção na spritesheet

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(cena, x, y) {
    super(cena, x, y, 'guardiao', 0);
    cena.add.existing(this);
    cena.physics.add.existing(this);
    this.setScale(1.3).setDepth(8).setCollideWorldBounds(true);
    this.body.setSize(26, 26).setOffset(11, 12);

    this.direcao = 'baixo';
    this.alvo = null;              // ponto para onde o rato/toque mandou ir
    this.carregando = [];          // dados que o Guardião leva consigo
    this.invulneravelAte = 0;      // depois de um roubo fica protegido um instante
    this.escondidoAte = 0;         // (power-up VPN: trackers deixam de o detetar)
  }

  atualizar(teclas) {
    let vx = 0, vy = 0;
    if (teclas.left.isDown || teclas.a.isDown) vx -= 1;
    if (teclas.right.isDown || teclas.d.isDown) vx += 1;
    if (teclas.up.isDown || teclas.w.isDown) vy -= 1;
    if (teclas.down.isDown || teclas.s.isDown) vy += 1;

    if (vx || vy) {
      this.alvo = null;                                   // o teclado tem prioridade sobre o rato
      const n = Math.hypot(vx, vy); vx /= n; vy /= n;
    } else if (this.alvo) {
      const dx = this.alvo.x - this.x, dy = this.alvo.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 8) this.alvo = null;
      else { vx = dx / dist; vy = dy / dist; }
    }

    this.setVelocity(vx * JOGO.velocidadeJogador, vy * JOGO.velocidadeJogador);

    // Animação conforme a direção
    if (vx || vy) {
      this.direcao = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'esq' : 'dir') : (vy < 0 ? 'cima' : 'baixo');
      this.anims.play('guardiao_' + this.direcao, true);
    } else {
      this.anims.stop();
      this.setFrame(LINHA[this.direcao] * 4);
    }

    // Os dados carregados ficam empilhados por cima da cabeça
    this.carregando.forEach((item, i) => item.setPosition(this.x, this.y - 52 - i * 30));
  }
}
