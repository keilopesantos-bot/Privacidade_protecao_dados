// ============================================================
// Tracker – "cookie" inimigo que persegue o jogador para roubar dados.
// Comportamento (IA simples, máquina de estados):
//   PATRULHA  -> anda entre pontos aleatórios
//   PERSEGUE  -> se o jogador entra no raio de deteção, vai atrás dele
//   ATORDOADO -> depois de roubar, fica um instante parado/a fugir
// ============================================================
import { ARENA } from '../config.js';

export default class Tracker extends Phaser.Physics.Arcade.Sprite {
  constructor(cena, x, y, velocidade, deteccao) {
    super(cena, x, y, 'tracker', 0);
    cena.add.existing(this);
    cena.physics.add.existing(this);
    this.setScale(1.3).setDepth(9).setCollideWorldBounds(true);
    this.body.setCircle(16, 8, 8);

    this.velocidade = velocidade;
    this.raio = deteccao;
    this.estado = 'patrulha';
    this.destino = null;
    this.mudarDestinoEm = 0;
    this.atordoadoAte = 0;
    this.play('tracker_andar');
  }

  atualizar(tempo, jogador, rng) {
    if (tempo < this.atordoadoAte) return;               // está atordoado: não decide nada

    const distancia = Phaser.Math.Distance.Between(this.x, this.y, jogador.x, jogador.y);
    const veJogador = distancia < this.raio && tempo >= jogador.escondidoAte;

    if (veJogador) {
      this.estado = 'persegue';
      this.scene.physics.moveToObject(this, jogador, this.velocidade);
      this.anims.timeScale = 2;                          // anima mais depressa quando persegue
    } else {
      this.estado = 'patrulha';
      this.anims.timeScale = 1;
      const chegou = this.destino && Phaser.Math.Distance.Between(this.x, this.y, this.destino.x, this.destino.y) < 12;
      if (!this.destino || chegou || tempo > this.mudarDestinoEm) {
        // novo ponto aleatório (aleatoriedade controlada pelo rng com seed)
        this.destino = { x: rng.between(ARENA.x + 40, ARENA.x + ARENA.w - 40), y: rng.between(ARENA.y + 40, ARENA.y + ARENA.h - 40) };
        this.mudarDestinoEm = tempo + rng.between(2000, 4000);
      }
      this.scene.physics.moveTo(this, this.destino.x, this.destino.y, this.velocidade * 0.55);
    }
    this.setFlipX(this.body.velocity.x < 0);
  }

  // Depois de tocar no jogador, o tracker recua e fica parado um momento
  atordoar(tempo, ms, jogador) {
    this.atordoadoAte = tempo + ms;
    const ang = Phaser.Math.Angle.Between(jogador.x, jogador.y, this.x, this.y);
    this.setVelocity(Math.cos(ang) * 160, Math.sin(ang) * 160);
  }
}
