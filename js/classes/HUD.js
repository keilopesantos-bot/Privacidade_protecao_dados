// ============================================================
// HUD – interface durante o jogo: pontos, combo, tempo, barra de
// Exposição (as "vidas") e o pedido atual do serviço.
// ============================================================
import { CSS, COR, TIPOS_DADOS } from '../config.js';
import { formatarTempo } from '../utils.js';

export default class HUD {
  constructor(cena, nivel, totalPedidos) {
    this.cena = cena;
    this.totalPedidos = totalPedidos;
    const est = (tam, cor, bold = true) => ({ fontFamily: 'Arial', fontSize: tam + 'px', fontStyle: bold ? 'bold' : 'normal', color: cor });

    // Linha 1
    cena.add.text(24, 12, `NÍVEL ${nivel.id} · ${nivel.servico}`, est(18, CSS.branco)).setDepth(20);
    this.txtPontos = cena.add.text(470, 8, '', est(28, CSS.amarelo)).setOrigin(0.5, 0).setDepth(20);
    this.txtCombo = cena.add.text(680, 12, '', { ...est(18, CSS.amarelo), backgroundColor: CSS.painel, padding: { x: 10, y: 3 } }).setDepth(20);
    this.txtTempo = cena.add.text(936, 10, '', est(24, CSS.branco)).setOrigin(1, 0).setDepth(20);

    // Linha 2: barra de exposição
    cena.add.text(24, 52, 'EXPOSIÇÃO', est(14, CSS.magenta)).setDepth(20);
    this.barra = cena.add.graphics().setDepth(20);
    this.txtExpo = cena.add.text(440, 51, '', est(14, CSS.magenta)).setDepth(20);
    cena.add.text(560, 51, '(100 % = game over)', est(13, '#8890B5', false)).setDepth(20);

    // Linha 3: pedido do serviço
    const painel = cena.add.graphics().setDepth(19);
    painel.fillStyle(COR.painel, 1).fillRoundedRect(20, 78, 920, 36, 8);
    painel.lineStyle(2, COR.ciano, 1).strokeRoundedRect(20, 78, 920, 36, 8);
    this.txtPedido = cena.add.text(34, 96, '', est(16, CSS.branco)).setOrigin(0, 0.5).setDepth(20);
    this.txtProgresso = cena.add.text(926, 96, '', est(16, CSS.ciano)).setOrigin(1, 0.5).setDepth(20);
    this.etiquetas = [];
  }

  // Mostra os dados que o novo pedido exige
  definirPedido(pedido) {
    this.pedido = pedido;
    this.txtPedido.setText(`PEDIDO: a ${pedido.servico.toLowerCase()} só precisa de →`);
    this.etiquetas.forEach(e => e.destroy());
    // Etiquetas lado a lado, cada uma logo a seguir à anterior
    let x = this.txtPedido.x + this.txtPedido.width + 16;
    this.etiquetas = pedido.necessarios.map((tipo) => {
      const etiqueta = this.cena.add.text(x, 96, TIPOS_DADOS[tipo].rotulo + ' ✔', {
        fontFamily: 'Arial', fontSize: '16px', fontStyle: 'bold', color: CSS.ciano,
        backgroundColor: CSS.fundo, padding: { x: 10, y: 3 },
      }).setOrigin(0, 0.5).setDepth(20);
      x += etiqueta.width + 12;
      return etiqueta;
    });
  }

  atualizar(estado) {
    this.txtPontos.setText('PONTOS ' + String(estado.pontos).padStart(4, '0'));
    this.txtCombo.setText('COMBO ×' + estado.combo);
    this.txtTempo.setText(formatarTempo(estado.tempo));

    this.barra.clear();
    this.barra.fillStyle(COR.fundo, 1).fillRect(120, 54, 300, 16);
    this.barra.fillStyle(COR.magenta, 1).fillRect(120, 54, 300 * estado.exposicao / 100, 16);
    this.barra.lineStyle(2, COR.magenta, 1).strokeRect(120, 54, 300, 16);
    this.txtExpo.setText(Math.round(estado.exposicao) + ' %');

    this.txtProgresso.setText(`PEDIDO ${Math.min(estado.pedidoAtual + 1, this.totalPedidos)}/${this.totalPedidos}`);
    this.pedido.necessarios.forEach((tipo, i) => {
      const feito = this.pedido.entregues.has(tipo);
      this.etiquetas[i].setText(TIPOS_DADOS[tipo].rotulo + (feito ? ' ✔' : ''));
      this.etiquetas[i].setColor(feito ? CSS.amarelo : CSS.ciano);
    });
  }
}
