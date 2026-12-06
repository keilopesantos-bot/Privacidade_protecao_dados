// ============================================================
// utils.js – funções auxiliares usadas em várias cenas
// ============================================================
import { CSS } from './config.js';

// ------------------------------------------------------------
// formatarTempo(segundos) -> "m:ss"   (ex.: 75 -> "1:15")
// ------------------------------------------------------------
export function formatarTempo(segundos) {
  const s = Math.floor(segundos);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');   // padStart: 5 -> "05"
}

// ------------------------------------------------------------
// criarBotao(cena, x, y, texto, aoClicar, primario)
// Cria um botão de texto clicável (funciona com rato e com toque).
//   cena     = a Scene onde o botão aparece
//   aoClicar = função chamada quando se clica no botão
//   primario = true -> botão preenchido a ciano (ação principal)
// ------------------------------------------------------------
export function criarBotao(cena, x, y, texto, aoClicar, primario = false) {
  const corFundo = primario ? CSS.ciano : CSS.painel;
  const corTexto = primario ? CSS.fundo : CSS.ciano;
  const botao = cena.add.text(x, y, texto, {
    fontFamily: 'Arial', fontSize: '26px', fontStyle: 'bold',
    color: corTexto, backgroundColor: corFundo, padding: { x: 34, y: 12 },
  }).setOrigin(0.5)                                        // centra o texto na posição (x, y)
    .setInteractive({ useHandCursor: true });              // torna-o clicável (cursor de mãozinha)

  // Eventos do rato/toque: o botão aumenta quando o rato passa por cima
  botao.on('pointerover', () => botao.setScale(1.06));
  botao.on('pointerout', () => botao.setScale(1));
  botao.on('pointerdown', () => { cena.sound.play('clique'); aoClicar(); });
  return botao;
}

// ------------------------------------------------------------
// Recorde guardado no navegador com localStorage (não se perde ao fechar a página)
// ------------------------------------------------------------
export function lerRecorde() {
  // getItem devolve null se ainda não existir -> "|| 0" usa 0 nesse caso
  return Number(localStorage.getItem('privaguard_recorde') || 0);
}
export function guardarRecorde(pontos) {
  if (pontos > lerRecorde()) localStorage.setItem('privaguard_recorde', String(pontos));
}
