// ============================================================
// BootScene – carrega todos os recursos (com barra de progresso)
// e cria as animações. Depois passa para o Menu.
// ============================================================
import { LARGURA, ALTURA, CSS, COR } from '../config.js';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // --- Barra de pré-carregamento ---
    const cx = LARGURA / 2, cy = ALTURA / 2;
    this.add.text(cx, cy - 50, 'PRIVAGUARD', { fontFamily: 'Arial', fontSize: '48px', fontStyle: 'bold', color: CSS.ciano }).setOrigin(0.5);
    const texto = this.add.text(cx, cy + 40, 'A carregar... 0 %', { fontFamily: 'Arial', fontSize: '18px', color: CSS.branco }).setOrigin(0.5);
    const moldura = this.add.graphics();
    moldura.lineStyle(3, COR.ciano, 1).strokeRect(cx - 200, cy, 400, 24);
    const barra = this.add.graphics();
    this.load.on('progress', (p) => {
      barra.clear().fillStyle(COR.ciano, 1).fillRect(cx - 197, cy + 3, 394 * p, 18);
      texto.setText('A carregar... ' + Math.round(p * 100) + ' %');
    });

    // --- Imagens ---
    this.load.setPath('assets/img/');
    this.load.image('fundo', 'fundo.png');
    this.load.image('fundo_menu', 'fundo_menu.png');
    this.load.image('chip_normal', 'chip_normal.png');
    this.load.image('chip_cifrado', 'chip_cifrado.png');
    this.load.image('estacao_encriptar', 'estacao_encriptar.png');
    this.load.image('estacao_entregar', 'estacao_entregar.png');
    this.load.image('powerup_vpn', 'powerup_vpn.png');
    this.load.image('powerup_firewall', 'powerup_firewall.png');
    this.load.image('faisca', 'faisca.png');
    // Spritesheets: cada frame tem 48x48 píxeis
    this.load.spritesheet('guardiao', 'guardiao.png', { frameWidth: 48, frameHeight: 48 });
    this.load.spritesheet('tracker', 'tracker.png', { frameWidth: 48, frameHeight: 48 });

    // --- Sons ---
    this.load.setPath('assets/audio/');
    ['clique', 'recolher', 'encriptar', 'entregar', 'roubo', 'erro', 'pedido', 'vitoria', 'derrota', 'musica']
      .forEach(nome => this.load.audio(nome, nome + '.wav'));
  }

  create() {
    // Animações do Guardião: uma por direção (4 frames cada, linha da spritesheet)
    ['baixo', 'esq', 'dir', 'cima'].forEach((dir, linha) => {
      this.anims.create({
        key: 'guardiao_' + dir,
        frames: this.anims.generateFrameNumbers('guardiao', { start: linha * 4, end: linha * 4 + 3 }),
        frameRate: 9, repeat: -1,
      });
    });
    // Animação do tracker (4 frames)
    this.anims.create({
      key: 'tracker_andar',
      frames: this.anims.generateFrameNumbers('tracker', { start: 0, end: 3 }),
      frameRate: 6, repeat: -1,
    });
    this.scene.start('Menu');
  }
}
