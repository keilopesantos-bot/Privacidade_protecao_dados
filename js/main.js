// ============================================================
// main.js – ponto de entrada: configura e arranca o Phaser
// ============================================================
import { LARGURA, ALTURA } from './config.js';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import InstructionsScene from './scenes/InstructionsScene.js';
import GameScene from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';

const config = {
  type: Phaser.AUTO,
  width: LARGURA,
  height: ALTURA,
  parent: 'jogo',
  backgroundColor: '#0B1026',
  // Adapta o jogo ao tamanho do ecrã (Desktop e Mobile)
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { debug: false } },
  input: { activePointers: 3 },
  scene: [BootScene, MenuScene, InstructionsScene, GameScene, GameOverScene],
};

window.game = new Phaser.Game(config);
