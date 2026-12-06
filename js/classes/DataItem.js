// ============================================================
// DataItem – um dado pessoal (EMAIL, NIF, ...) que existe no mapa.
// Estados possíveis:
//   - no chão ou a ser carregado pelo Guardião (carregado)
//   - em claro ou cifrado (cifrado)
// "extends Phaser.Physics.Arcade.Sprite" = é um sprite com corpo físico,
// por isso consegue detetar sobreposições (overlap) com o jogador.
// ============================================================
import { TIPOS_DADOS } from '../config.js';
import Cifra from './Cifra.js';

export default class DataItem extends Phaser.Physics.Arcade.Sprite {
  // cena = Scene onde aparece; (x, y) = posição; tipo = 'EMAIL', 'NIF', ...
  constructor(cena, x, y, tipo) {
    super(cena, x, y, 'chip_normal');   // 'chip_normal' = nome da imagem carregada no BootScene
    cena.add.existing(this);            // adiciona o sprite à cena (fica visível)
    cena.physics.add.existing(this);    // dá-lhe um corpo físico Arcade
    this.tipo = tipo;
    this.valor = TIPOS_DADOS[tipo].exemplo;   // valor REAL do dado (ex.: 'ana@mail.pt'): é isto que se cifra
    this.cifrado = false;               // começa em claro (pode ser roubado)
    this.chaveUsada = null;             // chave com que foi cifrado (null = ainda em claro)
    this.textoCifrado = null;           // resultado da cifra (ex.: 'dqd@pdlo.sw')
    this.carregado = false;             // começa no chão
    this.setDepth(5);                   // profundidade: números maiores ficam à frente
    this.body.setSize(110, 30);         // tamanho da caixa de colisão (um pouco menor que a imagem)

    // Texto com o nome do dado. Vai ser movido para acompanhar o sprite (ver preUpdate).
    this.rotulo = cena.add.text(x, y, TIPOS_DADOS[tipo].rotulo, {
      fontFamily: 'Arial', fontSize: '16px', fontStyle: 'bold', color: '#FFFFFF',
    }).setOrigin(0.5).setDepth(6);
  }

  // CONCEITO TÉCNICO 2: ENCRIPTAÇÃO.
  // Aplica a cifra (classe Cifra) ao valor real do dado, com a chave escolhida pelo jogador.
  // No ecrã o dado passa a mostrar "###" (ninguém vê o conteúdo), e os Trackers
  // deixam de o conseguir roubar. Se já estava cifrado com outra chave, é cifrado de novo
  // a partir do valor original com a chave nova.
  cifrar(chave) {
    this.cifrado = true;
    this.chaveUsada = chave;
    this.textoCifrado = Cifra.cifrar(this.valor, chave);   // guarda o texto cifrado
    this.setTexture('chip_cifrado');                        // muda a imagem para a versão ciano
    this.rotulo.setText('###');                             // o conteúdo fica escondido
    this.rotulo.setColor('#0B1026');                        // texto escuro sobre fundo ciano
  }

  // Chamado quando o Guardião apanha o dado
  carregar() {
    this.carregado = true;
    this.body.enable = false;           // desliga a física: deixa de detetar sobreposições
    this.setDepth(12);                  // aparece por cima do Guardião
    this.rotulo.setDepth(13);
  }

  // preUpdate é chamado pelo Phaser em cada frame (cerca de 60x por segundo)
  preUpdate(tempo, delta) {
    super.preUpdate(tempo, delta);      // obrigatório quando se substitui preUpdate num Sprite
    this.rotulo.setPosition(this.x, this.y);   // o texto acompanha o sprite
  }

  // Ao destruir o dado, destrói também o texto (senão ficava "órfão" no ecrã)
  destroy(daCena) {
    if (this.rotulo) this.rotulo.destroy();
    super.destroy(daCena);
  }
}
