// ============================================================
// GameOverScene – fim de nível ou game over: mostra resultados e opções.
// Recebe da GameScene (via init) um objeto com:
//   vitoria        = true se o nível foi concluído, false se perdeu
//   pontos         = pontuação final
//   nivel          = índice do nível jogado (0 ou 1)
//   pontosIniciais = pontos com que o nível começou (para "repetir")
//   estatisticas   = números do nível (pedidos, cifrados, roubados, excesso, apagados)
// ============================================================
import { LARGURA, CSS, NIVEIS } from '../config.js';
import { criarBotao, guardarRecorde, lerRecorde } from '../utils.js';

export default class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }

  // init recebe os dados enviados por this.scene.start('GameOver', dados)
  init(dados) { this.dados = dados; }

  create() {
    const { vitoria, pontos, nivel, pontosIniciais, estatisticas } = this.dados;
    guardarRecorde(pontos);                                  // grava no localStorage se for recorde
    this.add.image(0, 0, 'fundo_menu').setOrigin(0);
    this.sound.play(vitoria ? 'vitoria' : 'derrota');        // som diferente para vitória e derrota

    // Há próximo nível? (só se ganhou e ainda existe um nível a seguir)
    const temProximo = vitoria && nivel + 1 < NIVEIS.length;
    const titulo = !vitoria ? 'GAME OVER' : (temProximo ? `NÍVEL ${nivel + 1} CONCLUÍDO` : 'JOGO CONCLUÍDO!');
    this.add.text(LARGURA / 2, 70, titulo, {
      fontFamily: 'Arial', fontSize: '56px', fontStyle: 'bold', color: vitoria ? CSS.ciano : CSS.magenta,
    }).setOrigin(0.5);
    if (!vitoria) this.add.text(LARGURA / 2, 120, 'A tua identidade digital ficou demasiado exposta!', { fontFamily: 'Arial', fontSize: '20px', color: '#8890B5' }).setOrigin(0.5);

    // Pontuação final e recorde
    this.add.text(LARGURA / 2, 175, 'PONTUAÇÃO FINAL', { fontFamily: 'Arial', fontSize: '20px', color: '#8890B5' }).setOrigin(0.5);
    this.add.text(LARGURA / 2, 225, String(pontos), { fontFamily: 'Arial', fontSize: '68px', fontStyle: 'bold', color: CSS.amarelo }).setOrigin(0.5);
    this.add.text(LARGURA / 2, 275, 'Recorde: ' + lerRecorde(), { fontFamily: 'Arial', fontSize: '20px', color: CSS.branco }).setOrigin(0.5);

    // Estatísticas do nível
    const linhas = [
      `Pedidos concluídos: ${estatisticas.pedidos}`,
      `Dados encriptados: ${estatisticas.cifrados}`,
      `Dados roubados por trackers: ${estatisticas.roubados}`,
      `Dados entregues a mais: ${estatisticas.excesso}`,
      `Dados a mais apagados: ${estatisticas.apagados}`,
    ];
    this.add.text(LARGURA / 2, 320, linhas, { fontFamily: 'Arial', fontSize: '18px', color: CSS.branco, align: 'center', lineSpacing: 6 }).setOrigin(0.5, 0);

    // --- Botões ---
    const y = 470;
    if (temProximo) {
      // Ganhou e há nível 2: botão principal passa ao nível seguinte (levando os pontos)
      criarBotao(this, LARGURA / 2 - 300, y, `NÍVEL ${nivel + 2} ▶`, () => this.scene.start('Jogo', { nivel: nivel + 1, pontos }), true);
    } else {
      // Perdeu ou acabou o jogo: "jogar novamente" (se ganhou volta ao nível 1 com 0 pontos;
      // se perdeu repete o mesmo nível com os pontos com que o tinha começado)
      criarBotao(this, LARGURA / 2 - 170, y, 'JOGAR NOVAMENTE', () => this.scene.start('Jogo', { nivel: vitoria ? 0 : nivel, pontos: vitoria ? 0 : pontosIniciais }), true);
    }
    criarBotao(this, temProximo ? LARGURA / 2 : LARGURA / 2 + 170, y, temProximo ? 'REPETIR' : 'MENU', () => {
      if (temProximo) this.scene.start('Jogo', { nivel, pontos: pontosIniciais });   // repete o nível que acabou de jogar
      else this.scene.start('Menu');
    });
    if (temProximo) criarBotao(this, LARGURA / 2 + 300, y, 'MENU', () => this.scene.start('Menu'));
  }
}
