// ============================================================
// main.js – ponto de entrada: configura e arranca o Phaser
// ------------------------------------------------------------
// É o primeiro ficheiro JavaScript do jogo a ser executado (ver index.html).
// Importa todas as Scenes e entrega-as ao Phaser.
// "Phaser" já existe como variável global porque o index.html carrega lib/phaser.min.js.
// ============================================================
import { LARGURA, ALTURA } from './config.js';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import InstructionsScene from './scenes/InstructionsScene.js';
import GameScene from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';

const config = {
  type: Phaser.AUTO,              // usa WebGL (ou Canvas se não for possível)
  width: LARGURA,
  height: ALTURA,
  parent: 'jogo',                 // id da <div> do index.html onde o jogo aparece
  backgroundColor: '#0B1026',
  // Adapta o jogo ao tamanho do ecrã e centra-o (Desktop e Mobile)
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  // Motor de físicas Arcade (usado para colisões/sobreposições)
  physics: { default: 'arcade', arcade: { debug: false } },   // debug:true mostra as caixas de colisão
  input: { activePointers: 3 },   // permite vários toques em simultâneo (Mobile)
  // Lista de cenas. A PRIMEIRA (BootScene) é a que arranca.
  scene: [BootScene, MenuScene, InstructionsScene, GameScene, GameOverScene],
};

// Cria o jogo. Fica em window.game para se poder inspecionar na consola do navegador (F12).
window.game = new Phaser.Game(config);
