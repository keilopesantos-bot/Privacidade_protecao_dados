// ============================================================
// DataItem – um dado pessoal (EMAIL, NIF, ...) que existe no mapa.
// Pode estar: no chão, a ser carregado pelo Guardião, em claro ou cifrado.
// ============================================================
import { TIPOS_DADOS } from '../config.js';
import { cifrar } from '../utils.js';

export default class DataItem extends Phaser.Physics.Arcade.Sprite {
  constructor(cena, x, y, tipo) {
    super(cena, x, y, 'chip_normal');
    cena.add.existing(this);
    cena.physics.add.existing(this);
    this.tipo = tipo;
    this.cifrado = false;
    this.carregado = false;
    this.setDepth(5);
    this.body.setSize(110, 30);

    // Texto com o nome do dado (segue o sprite)
    this.rotulo = cena.add.text(x, y, TIPOS_DADOS[tipo].rotulo, {
      fontFamily: 'Arial', fontSize: '16px', fontStyle: 'bold', color: '#FFFFFF',
    }).setOrigin(0.5).setDepth(6);
  }

  // Encriptar: o dado passa a "texto cifrado" e deixa de poder ser roubado
  cifrar(chave) {
    this.cifrado = true;
    this.setTexture('chip_cifrado');
    this.rotulo.setText(cifrar(TIPOS_DADOS[this.tipo].rotulo, chave));
    this.rotulo.setColor('#0B1026');
  }

  // Quando o dado está a ser carregado, aparece por cima de tudo
  carregar() {
    this.carregado = true;
    this.body.enable = false;        // deixa de colidir/sobrepor-se
    this.setDepth(12);
    this.rotulo.setDepth(13);
  }

  preUpdate(tempo, delta) {
    super.preUpdate(tempo, delta);
    this.rotulo.setPosition(this.x, this.y);
  }

  destroy(daCena) {
    if (this.rotulo) this.rotulo.destroy();
    super.destroy(daCena);
  }
}
