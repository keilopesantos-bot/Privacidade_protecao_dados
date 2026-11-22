// ============================================================
// utils.js – funções auxiliares usadas em várias cenas
// ============================================================
import { CSS } from './config.js';

// Cifra de César: desloca cada letra A-Z "chave" posições (ex.: EMAIL, K=3 -> HPDLO).
// É o exemplo de encriptação usado no jogo (conceito técnico do tema).
export function cifrar(texto, chave) {
  const limpo = texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  let saida = '';
  for (const c of limpo) {
    const codigo = c.charCodeAt(0);
    if (codigo >= 65 && codigo <= 90) saida += String.fromCharCode(((codigo - 65 + chave) % 26) + 65);
    else saida += c;
  }
  return saida;
}

// Converte segundos em "m:ss"
export function formatarTempo(segundos) {
  const s = Math.floor(segundos);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

// Cria um botão de texto clicável (rato ou toque)
export function criarBotao(cena, x, y, texto, aoClicar, primario = false) {
  const corFundo = primario ? CSS.ciano : CSS.painel;
  const corTexto = primario ? CSS.fundo : CSS.ciano;
  const botao = cena.add.text(x, y, texto, {
    fontFamily: 'Arial', fontSize: '26px', fontStyle: 'bold',
    color: corTexto, backgroundColor: corFundo, padding: { x: 34, y: 12 },
  }).setOrigin(0.5).setInteractive({ useHandCursor: true });
  botao.on('pointerover', () => botao.setScale(1.06));
  botao.on('pointerout', () => botao.setScale(1));
  botao.on('pointerdown', () => { cena.sound.play('clique'); aoClicar(); });
  return botao;
}

// Recorde guardado no navegador (localStorage)
export function lerRecorde() { return Number(localStorage.getItem('privaguard_recorde') || 0); }
export function guardarRecorde(pontos) {
  if (pontos > lerRecorde()) localStorage.setItem('privaguard_recorde', String(pontos));
}
