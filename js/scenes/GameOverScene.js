// ============================================================
// GameOverScene – fim de nível / game over: resultados e opções
// ============================================================
import { LARGURA, CSS, NIVEIS } from '../config.js';
import { criarBotao, guardarRecorde, lerRecorde } from '../utils.js';

export default class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }

  init(dados) { this.dados = dados; }

  create() {
    const { vitoria, pontos, nivel, pontosIniciais, estatisticas } = this.dados;
    guardarRecorde(pontos);
    this.add.image(0, 0, 'fundo_menu').setOrigin(0);
    this.sound.play(vitoria ? 'vitoria' : 'derrota');

    const temProximo = vitoria && nivel + 1 < NIVEIS.length;
    const titulo = !vitoria ? 'GAME OVER' : (temProximo ? `NÍVEL ${nivel + 1} CONCLUÍDO` : 'JOGO CONCLUÍDO!');
    this.add.text(LARGURA / 2, 70, titulo, {
      fontFamily: 'Arial', fontSize: '56px', fontStyle: 'bold', color: vitoria ? CSS.ciano : CSS.magenta,
    }).setOrigin(0.5);
    if (!vitoria) this.add.text(LARGURA / 2, 120, 'A tua identidade digital ficou demasiado exposta!', { fontFamily: 'Arial', fontSize: '20px', color: '#8890B5' }).setOrigin(0.5);

    this.add.text(LARGURA / 2, 175, 'PONTUAÇÃO FINAL', { fontFamily: 'Arial', fontSize: '20px', color: '#8890B5' }).setOrigin(0.5);
    this.add.text(LARGURA / 2, 225, String(pontos), { fontFamily: 'Arial', fontSize: '68px', fontStyle: 'bold', color: CSS.amarelo }).setOrigin(0.5);
    this.add.text(LARGURA / 2, 275, 'Recorde: ' + lerRecorde(), { fontFamily: 'Arial', fontSize: '20px', color: CSS.branco }).setOrigin(0.5);

    // Estatísticas do nível
    const linhas = [
      `Pedidos concluídos: ${estatisticas.pedidos}`,
      `Dados encriptados: ${estatisticas.cifrados}`,
      `Dados roubados por trackers: ${estatisticas.roubados}`,
      `Dados entregues a mais: ${estatisticas.excesso}`,
    ];
    this.add.text(LARGURA / 2, 320, linhas, { fontFamily: 'Arial', fontSize: '18px', color: CSS.branco, align: 'center', lineSpacing: 6 }).setOrigin(0.5, 0);

    // Botões
    const y = 470;
    if (temProximo) {
      criarBotao(this, LARGURA / 2 - 300, y, `NÍVEL ${nivel + 2} ▶`, () => this.scene.start('Jogo', { nivel: nivel + 1, pontos }), true);
    } else {
      criarBotao(this, LARGURA / 2 - 170, y, 'JOGAR NOVAMENTE', () => this.scene.start('Jogo', { nivel: vitoria ? 0 : nivel, pontos: vitoria ? 0 : pontosIniciais }), true);
    }
    criarBotao(this, temProximo ? LARGURA / 2 : LARGURA / 2 + 170, y, temProximo ? 'REPETIR' : 'MENU', () => {
      if (temProximo) this.scene.start('Jogo', { nivel, pontos: pontosIniciais });
      else this.scene.start('Menu');
    });
    if (temProximo) criarBotao(this, LARGURA / 2 + 300, y, 'MENU', () => this.scene.start('Menu'));
  }
}
