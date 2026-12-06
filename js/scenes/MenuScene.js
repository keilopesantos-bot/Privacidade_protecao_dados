// ============================================================
// MenuScene – ecrã inicial: Jogar | Instruções
// ============================================================
import { LARGURA, CSS } from '../config.js';
import { criarBotao, lerRecorde } from '../utils.js';

export default class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    // Fundo (setOrigin(0) coloca o canto superior esquerdo da imagem em (0, 0))
    this.add.image(0, 0, 'fundo_menu').setOrigin(0);

    // Título com efeito de brilho neon (setShadow: x, y, cor, desfoque, desenhar no contorno, no preenchimento)
    const titulo = this.add.text(LARGURA / 2, 100, 'PRIVAGUARD', {
      fontFamily: 'Arial', fontSize: '84px', fontStyle: 'bold', color: CSS.ciano,
    }).setOrigin(0.5);
    titulo.setShadow(0, 0, CSS.ciano, 18, true, true);
    this.add.text(LARGURA / 2, 168, 'Protege os teus dados. Foge dos trackers.', {
      fontFamily: 'Arial', fontSize: '22px', color: '#8890B5',
    }).setOrigin(0.5);

    // Personagens animadas, uma de cada lado, viradas uma para a outra
    const guardiao = this.add.sprite(170, 330, 'guardiao').setScale(4);
    guardiao.play('guardiao_dir');                     // animação criada no BootScene
    const tracker = this.add.sprite(LARGURA - 170, 330, 'tracker').setScale(4).setFlipX(true);
    tracker.play('tracker_andar');
    // Tween = animação de uma propriedade: o tracker sobe e desce (yoyo) para sempre (repeat: -1)
    this.tweens.add({ targets: tracker, y: 315, yoyo: true, repeat: -1, duration: 600, ease: 'Sine.easeInOut' });

    // Botões. "this.scene.start('Jogo', {...})" muda de cena e envia dados (nível e pontos iniciais)
    criarBotao(this, LARGURA / 2, 270, '▶  JOGAR', () => this.scene.start('Jogo', { nivel: 0, pontos: 0 }), true);
    criarBotao(this, LARGURA / 2, 350, 'INSTRUÇÕES', () => this.scene.start('Instrucoes'));

    // Recorde guardado no localStorage
    this.add.text(LARGURA / 2, 440, 'Recorde: ' + lerRecorde(), {
      fontFamily: 'Arial', fontSize: '22px', fontStyle: 'bold', color: CSS.amarelo,
    }).setOrigin(0.5);
    this.add.text(LARGURA / 2, 500, 'Teclado (setas/WASD) ou rato · Toca no ecrã em Mobile', {
      fontFamily: 'Arial', fontSize: '15px', color: '#8890B5',
    }).setOrigin(0.5);
  }
}
