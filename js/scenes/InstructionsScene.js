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

    // Cada elemento do array é uma linha de texto ('' = linha em branco)
    const linhas = [
      '1. Lê o PEDIDO no topo: o serviço só precisa de certos dados e usa uma CHAVE.',
      '2. Apanha SÓ esses dados (passa por cima deles).',
      '3. Leva-os ao ENCRIPTADOR e fica lá 2 segundos: os dados passam a ###',
      '    (ficam cifrados com a CHAVE do serviço, K, de forma automática).',
      '4. Leva-os à zona ENTREGAR. Chave errada ou dados a mais não são aceites!',
      '5. Apanhaste dados a mais? Carrega na tecla X para os apagar.',
      '6. Foge dos TRACKERS: roubam os dados que estejam sem cifrar.',
      '7. Power-ups: VPN (os trackers deixam de te ver) e FIREWALL (congela-os).',
      '',
      'Entregas seguidas sem erros aumentam o COMBO (×2, ×3, ×4).',
      'Cada erro enche a barra de EXPOSIÇÃO. Aos 100 % o jogo acaba.',
      'Controlos: setas ou WASD, ou clica/toca onde queres ir.',
    ];
    // O Phaser aceita um array de strings e escreve uma por linha (lineSpacing = espaço extra entre linhas)
    this.add.text(LARGURA / 2, 115, linhas, {
      fontFamily: 'Arial', fontSize: '19px', color: CSS.branco, align: 'center', lineSpacing: 6,
    }).setOrigin(0.5, 0);

    criarBotao(this, LARGURA / 2, 480, 'VOLTAR', () => this.scene.start('Menu'), true);
  }
}
