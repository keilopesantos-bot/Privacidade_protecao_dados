// ============================================================
// BootScene – primeira cena: carrega todos os recursos (imagens e
// sons) com uma barra de progresso e cria as animações.
// Quando termina, passa para o Menu.
// Uma "Scene" do Phaser é um ecrã do jogo, com ciclo de vida:
//   preload() -> create() -> update() (repetido em cada frame)
// ============================================================
import { LARGURA, ALTURA, CSS, COR } from '../config.js';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }     // 'Boot' = nome usado para chamar esta cena (this.scene.start('Boot'))

  // preload: o Phaser espera que tudo o que for pedido aqui acabe de carregar antes de chamar create()
  preload() {
    // --- Barra de pré-carregamento ---
    const cx = LARGURA / 2, cy = ALTURA / 2;   // centro do ecrã
    this.add.text(cx, cy - 50, 'PRIVAGUARD', { fontFamily: 'Arial', fontSize: '48px', fontStyle: 'bold', color: CSS.ciano }).setOrigin(0.5);
    const texto = this.add.text(cx, cy + 40, 'A carregar... 0 %', { fontFamily: 'Arial', fontSize: '18px', color: CSS.branco }).setOrigin(0.5);
    const moldura = this.add.graphics();
    moldura.lineStyle(3, COR.ciano, 1).strokeRect(cx - 200, cy, 400, 24);   // contorno da barra
    const barra = this.add.graphics();
    // O evento 'progress' é chamado várias vezes durante o carregamento; p vai de 0 a 1
    this.load.on('progress', (p) => {
      barra.clear().fillStyle(COR.ciano, 1).fillRect(cx - 197, cy + 3, 394 * p, 18);   // parte preenchida
      texto.setText('A carregar... ' + Math.round(p * 100) + ' %');
    });

    // --- Imagens (setPath define a pasta; load.image(nome, ficheiro)) ---
    this.load.setPath('assets/img/');
    this.load.image('fundo', 'fundo.png');                       // fundo do jogo (com a arena)
    this.load.image('fundo_menu', 'fundo_menu.png');             // fundo dos menus
    this.load.image('chip_normal', 'chip_normal.png');           // dado em claro
    this.load.image('chip_cifrado', 'chip_cifrado.png');         // dado cifrado
    this.load.image('estacao_encriptar', 'estacao_encriptar.png');
    this.load.image('estacao_entregar', 'estacao_entregar.png');
    this.load.image('estacao_apagar', 'estacao_apagar.png');     // onde se deitam fora os dados a mais
    this.load.image('powerup_vpn', 'powerup_vpn.png');           // (power-ups: a usar nas próximas sessões)
    this.load.image('powerup_firewall', 'powerup_firewall.png');
    this.load.image('faisca', 'faisca.png');                     // partícula dos efeitos
    // Spritesheets: uma imagem com vários frames do mesmo tamanho (48x48 píxeis)
    this.load.spritesheet('guardiao', 'guardiao.png', { frameWidth: 48, frameHeight: 48 });   // 4 linhas x 4 colunas
    this.load.spritesheet('tracker', 'tracker.png', { frameWidth: 48, frameHeight: 48 });     // 1 linha x 4 colunas

    // --- Sons (ficheiros .wav; o nome é usado depois em this.sound.play('nome')) ---
    this.load.setPath('assets/audio/');
    ['clique', 'apagar', 'recolher', 'encriptar', 'entregar', 'roubo', 'erro', 'pedido', 'vitoria', 'derrota', 'musica']
      .forEach(nome => this.load.audio(nome, nome + '.wav'));
  }

  // create: corre uma vez quando o carregamento termina
  create() {
    // Animações do Guardião: uma por direção. Cada linha da spritesheet tem 4 frames.
    // Ex.: 'baixo' usa os frames 0-3, 'esq' os 4-7, 'dir' os 8-11, 'cima' os 12-15.
    ['baixo', 'esq', 'dir', 'cima'].forEach((dir, linha) => {
      this.anims.create({
        key: 'guardiao_' + dir,
        frames: this.anims.generateFrameNumbers('guardiao', { start: linha * 4, end: linha * 4 + 3 }),
        frameRate: 9,        // frames por segundo
        repeat: -1,          // -1 = repete para sempre
      });
    });
    // Animação do tracker (4 frames)
    this.anims.create({
      key: 'tracker_andar',
      frames: this.anims.generateFrameNumbers('tracker', { start: 0, end: 3 }),
      frameRate: 6, repeat: -1,
    });
    this.scene.start('Menu');   // passa para a cena do Menu
  }
}
