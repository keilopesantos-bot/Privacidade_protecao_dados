// ============================================================
// InstructionsScene – explica como se joga
// ============================================================
import { LARGURA, CSS } from '../config.js';
import { criarBotao } from '../utils.js';

export default class InstructionsScene extends Phaser.Scene {
  constructor() { super('Instrucoes'); }

  create() {
    this.add.image(0, 0, 'fundo_menu').setOrigin(0);
    this.add.text(LARGURA / 2, 60, 'COMO JOGAR', { fontFamily: 'Arial', fontSize: '48px', fontStyle: 'bold', color: CSS.ciano }).setOrigin(0.5);

    const linhas = [
      '1. Lê o PEDIDO no topo: o serviço só precisa de certos dados.',
      '2. Apanha SÓ esses dados (passa por cima deles).',
      '3. Leva-os ao ENCRIPTADOR e fica lá 2 segundos para os cifrar.',
      '4. Leva-os à zona ENTREGAR. Dados a mais são penalizados!',
      '5. Foge dos TRACKERS: roubam os dados que estejam sem cifrar.',
      '',
      'Entregas seguidas sem erros aumentam o COMBO (×2, ×3, ×4).',
      'Cada erro enche a barra de EXPOSIÇÃO. Aos 100 % o jogo acaba.',
      '',
      'Controlos: setas ou WASD, ou clica/toca onde queres ir.',
    ];
    this.add.text(LARGURA / 2, 130, linhas, {
      fontFamily: 'Arial', fontSize: '20px', color: CSS.branco, align: 'center', lineSpacing: 8,
    }).setOrigin(0.5, 0);

    criarBotao(this, LARGURA / 2, 480, 'VOLTAR', () => this.scene.start('Menu'), true);
  }
}
