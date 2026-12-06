// ============================================================
// Tracker – "cookie" inimigo que persegue o jogador para roubar dados.
//
// Comportamento (IA simples, máquina de estados):
//   PATRULHA  -> anda entre pontos aleatórios do mapa
//   PERSEGUE  -> se o jogador entra no raio de deteção, vai atrás dele
//   ATORDOADO -> depois de tocar no jogador, recua e fica parado um instante
// ============================================================
import { ARENA } from '../config.js';

export default class Tracker extends Phaser.Physics.Arcade.Sprite {
  // velocidade = velocidade de perseguição; deteccao = raio de deteção (píxeis)
  constructor(cena, x, y, velocidade, deteccao) {
    super(cena, x, y, 'tracker', 0);
    cena.add.existing(this);
    cena.physics.add.existing(this);
    this.setScale(1.3).setDepth(9).setCollideWorldBounds(true);
    this.body.setCircle(16, 8, 8);       // caixa de colisão circular (raio, desvio x, desvio y)

    this.velocidade = velocidade;
    this.raio = deteccao;
    this.estado = 'patrulha';            // 'patrulha' ou 'persegue'
    this.destino = null;                 // ponto para onde patrulha
    this.mudarDestinoEm = 0;             // instante (ms) em que escolhe novo destino
    this.atordoadoAte = 0;               // instante (ms) até ao qual está atordoado
    this.play('tracker_andar');          // animação criada no BootScene
  }

  // Chamado em cada frame. tempo = relógio do jogo (ms); rng = gerador aleatório com seed
  atualizar(tempo, jogador, rng) {
    if (tempo < this.atordoadoAte) return;               // está atordoado: não decide nada

    // O tracker "vê" o jogador se estiver dentro do raio E o jogador não estiver escondido (VPN)
    const distancia = Phaser.Math.Distance.Between(this.x, this.y, jogador.x, jogador.y);
    const veJogador = distancia < this.raio && tempo >= jogador.escondidoAte;

    if (veJogador) {
      // ESTADO PERSEGUE: move-se diretamente para o jogador
      this.estado = 'persegue';
      this.scene.physics.moveToObject(this, jogador, this.velocidade);
      this.anims.timeScale = 2;                          // anima mais depressa quando persegue
    } else {
      // ESTADO PATRULHA: vai de ponto em ponto
      this.estado = 'patrulha';
      this.anims.timeScale = 1;
      const chegou = this.destino && Phaser.Math.Distance.Between(this.x, this.y, this.destino.x, this.destino.y) < 12;
      if (!this.destino || chegou || tempo > this.mudarDestinoEm) {
        // Escolhe um novo ponto aleatório (aleatoriedade controlada pelo rng com seed)
        this.destino = { x: rng.between(ARENA.x + 40, ARENA.x + ARENA.w - 40), y: rng.between(ARENA.y + 40, ARENA.y + ARENA.h - 40) };
        this.mudarDestinoEm = tempo + rng.between(2000, 4000);   // e muda outra vez daqui a 2-4 s
      }
      this.scene.physics.moveTo(this, this.destino.x, this.destino.y, this.velocidade * 0.55);   // patrulha mais devagar
    }
    this.setFlipX(this.body.velocity.x < 0);             // vira a imagem consoante a direção horizontal
  }

  // Depois de tocar no jogador, o tracker recua e fica parado "ms" milissegundos
  atordoar(tempo, ms, jogador) {
    this.atordoadoAte = tempo + ms;
    // Ângulo do jogador para o tracker: dá a direção para onde o tracker é empurrado
    const ang = Phaser.Math.Angle.Between(jogador.x, jogador.y, this.x, this.y);
    this.setVelocity(Math.cos(ang) * 160, Math.sin(ang) * 160);
  }
}
