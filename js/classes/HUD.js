// ============================================================
// HUD – interface durante o jogo: pontos, combo, tempo, barra de
// Exposição (as "vidas") e o pedido atual do serviço.
// ============================================================
import { CSS, COR, TIPOS_DADOS } from '../config.js';
import { formatarTempo } from '../utils.js';

export default class HUD {
  // nivel = configuração do nível; totalPedidos = pedidos a concluir (para mostrar "1/3")
  constructor(cena, nivel, totalPedidos) {
    this.cena = cena;
    this.totalPedidos = totalPedidos;
    // Função auxiliar que devolve um estilo de texto (tamanho, cor, negrito)
    const est = (tam, cor, bold = true) => ({ fontFamily: 'Arial', fontSize: tam + 'px', fontStyle: bold ? 'bold' : 'normal', color: cor });

    // --- Linha 1: nível, pontos, combo e tempo ---
    cena.add.text(24, 12, `NÍVEL ${nivel.id} · ${nivel.servico}`, est(18, CSS.branco)).setDepth(20);
    this.txtPontos = cena.add.text(470, 8, '', est(28, CSS.amarelo)).setOrigin(0.5, 0).setDepth(20);
    this.txtCombo = cena.add.text(680, 12, '', { ...est(18, CSS.amarelo), backgroundColor: CSS.painel, padding: { x: 10, y: 3 } }).setDepth(20);
    this.txtTempo = cena.add.text(936, 10, '', est(24, CSS.branco)).setOrigin(1, 0).setDepth(20);

    // --- Linha 2: barra de exposição (as "vidas") ---
    cena.add.text(24, 52, 'EXPOSIÇÃO', est(14, CSS.magenta)).setDepth(20);
    this.barra = cena.add.graphics().setDepth(20);     // a barra é redesenhada em cada frame
    this.txtExpo = cena.add.text(440, 51, '', est(14, CSS.magenta)).setDepth(20);
    cena.add.text(560, 51, '(100 % = game over)', est(13, '#8890B5', false)).setDepth(20);
    // Chave que o serviço atual usa para decifrar (o jogador tem de a igualar no Encriptador)
    this.txtChave = cena.add.text(936, 51, '', est(14, CSS.amarelo)).setOrigin(1, 0).setDepth(20);
    // "Mochila": lista, por baixo da arena, dos dados que o Guardião leva e do seu estado
    this.txtMochila = cena.add.text(480, 507, '', est(14, CSS.branco)).setOrigin(0.5).setDepth(20);

    // --- Linha 3: painel do pedido do serviço ---
    const painel = cena.add.graphics().setDepth(19);
    painel.fillStyle(COR.painel, 1).fillRoundedRect(20, 78, 920, 36, 8);
    painel.lineStyle(2, COR.ciano, 1).strokeRoundedRect(20, 78, 920, 36, 8);
    this.txtPedido = cena.add.text(34, 96, '', est(16, CSS.branco)).setOrigin(0, 0.5).setDepth(20);
    this.txtProgresso = cena.add.text(926, 96, '', est(16, CSS.ciano)).setOrigin(1, 0.5).setDepth(20);
    this.etiquetas = [];                               // uma etiqueta por cada dado pedido
  }

  // Mostra os dados que o novo pedido exige (chamado sempre que aparece um pedido novo)
  definirPedido(pedido) {
    this.pedido = pedido;
    this.txtPedido.setText(`PEDIDO: a ${pedido.servico.toLowerCase()} só precisa de →`);
    this.txtChave.setText(`CHAVE DO SERVIÇO: K=${pedido.chave}`);
    this.etiquetas.forEach(e => e.destroy());          // apaga as etiquetas do pedido anterior

    // Cria as etiquetas lado a lado, cada uma logo a seguir à anterior
    let x = this.txtPedido.x + this.txtPedido.width + 16;
    this.etiquetas = pedido.necessarios.map((tipo) => {
      const etiqueta = this.cena.add.text(x, 96, TIPOS_DADOS[tipo].rotulo + ' ✔', {
        fontFamily: 'Arial', fontSize: '16px', fontStyle: 'bold', color: CSS.ciano,
        backgroundColor: CSS.fundo, padding: { x: 10, y: 3 },
      }).setOrigin(0, 0.5).setDepth(20);
      x += etiqueta.width + 12;                        // posição da próxima etiqueta
      return etiqueta;
    });
  }

  // Atualiza todos os valores. "estado" traz os números atuais da GameScene.
  atualizar(estado) {
    this.txtPontos.setText('PONTOS ' + String(estado.pontos).padStart(4, '0'));   // 120 -> "0120"
    this.txtCombo.setText('COMBO ×' + estado.combo);
    this.txtTempo.setText(formatarTempo(estado.tempo));

    // Barra de exposição: fundo + parte preenchida proporcional à exposição (0-100) + contorno
    this.barra.clear();
    this.barra.fillStyle(COR.fundo, 1).fillRect(120, 54, 300, 16);
    this.barra.fillStyle(COR.magenta, 1).fillRect(120, 54, 300 * estado.exposicao / 100, 16);
    this.barra.lineStyle(2, COR.magenta, 1).strokeRect(120, 54, 300, 16);
    this.txtExpo.setText(Math.round(estado.exposicao) + ' %');

    this.txtMochila.setText(estado.mochila);          // texto já preparado pela GameScene
    this.txtProgresso.setText(`PEDIDO ${Math.min(estado.pedidoAtual + 1, this.totalPedidos)}/${this.totalPedidos}`);

    // Etiquetas do pedido: ficam amarelas e com ✔ quando o dado já foi entregue
    this.pedido.necessarios.forEach((tipo, i) => {
      const feito = this.pedido.entregues.has(tipo);
      this.etiquetas[i].setText(TIPOS_DADOS[tipo].rotulo + (feito ? ' ✔' : ''));
      this.etiquetas[i].setColor(feito ? CSS.amarelo : CSS.ciano);
    });
  }
}
