// ============================================================
// GameScene – o jogo em si (usado para o nível 1 e para o nível 2).
//
// Ciclo de jogo:
//   1. Aparece um PEDIDO (ex.: "a loja só precisa de EMAIL e MORADA")
//   2. O Guardião apanha esses dados no mapa
//   3. Leva-os ao ENCRIPTADOR (2 s) -> ficam cifrados (os trackers não os roubam)
//   4. Entrega-os na zona ENTREGAR -> pontos (com combo)
//   Dados a mais, ou roubados, aumentam a EXPOSIÇÃO. A 100 % = Game Over.
// ============================================================
import { ARENA, CSS, JOGO, NIVEIS, TIPOS_DADOS } from '../config.js';
import Player from '../classes/Player.js';
import Tracker from '../classes/Tracker.js';
import DataItem from '../classes/DataItem.js';
import Station from '../classes/Station.js';
import ServiceRequest from '../classes/ServiceRequest.js';
import ScoreManager from '../classes/ScoreManager.js';
import HUD from '../classes/HUD.js';

export default class GameScene extends Phaser.Scene {
  constructor() { super('Jogo'); }

  // Recebe do menu: qual o nível (0 ou 1) e os pontos com que começa
  init(dados) {
    this.indiceNivel = dados.nivel ?? 0;
    this.nivel = NIVEIS[this.indiceNivel];
    this.pontosIniciais = dados.pontos ?? 0;
  }

  create() {
    // Gerador aleatório com seed (aleatoriedade controlada por código)
    this.rng = new Phaser.Math.RandomDataGenerator([String(Date.now()), String(this.indiceNivel)]);

    this.add.image(0, 0, 'fundo').setOrigin(0);
    this.physics.world.setBounds(ARENA.x, ARENA.y, ARENA.w, ARENA.h);

    // --- Estado do jogo ---
    this.pontuacao = new ScoreManager(this.pontosIniciais);
    this.exposicao = 0;
    this.pedidoAtual = 0;
    this.terminado = false;
    this.progEncriptar = 0;
    this.proximaEntrega = 0;
    this.proximaMensagem = 0;
    this.estatisticas = { pedidos: 0, cifrados: 0, roubados: 0, excesso: 0 };
    this.inicioNivel = this.time.now;
    this.inicioPedido = this.time.now;

    // --- Estações ---
    this.estEncriptar = new Station(this, 120, ARENA.y + ARENA.h - 70, 'estacao_encriptar', `ENCRIPTADOR\n(chave K=${this.nivel.chave})`, CSS.ciano);
    this.estEntregar = new Station(this, ARENA.x + ARENA.w - 100, ARENA.y + ARENA.h / 2, 'estacao_entregar', 'ENTREGAR', CSS.amarelo);

    // --- Jogador, dados e trackers ---
    this.jogador = new Player(this, ARENA.x + ARENA.w / 2, ARENA.y + ARENA.h / 2);
    this.itens = this.add.group();
    this.trackers = this.add.group();
    for (let i = 0; i < this.nivel.trackers; i++) this.criarTracker();
    this.raios = this.add.graphics().setDepth(1);   // círculos de deteção dos trackers

    // --- Controlos ---
    this.teclas = {
      ...this.input.keyboard.createCursorKeys(),
      ...this.input.keyboard.addKeys({ w: 'W', a: 'A', s: 'S', d: 'D' }),
    };
    this.input.on('pointerdown', (p) => { if (p.y > ARENA.y - 10) this.marcarClique(p.worldX, p.worldY); });

    // --- Colisões / sobreposições (Arcade Physics) ---
    this.physics.add.overlap(this.jogador, this.itens,
      (j, item) => this.apanhar(item),
      (j, item) => !item.carregado && j.carregando.length < JOGO.maxCarregados);
    this.physics.add.overlap(this.jogador, this.trackers, (j, t) => this.contactoTracker(t));

    // --- Interface, pedido e música ---
    this.hud = new HUD(this, this.nivel, this.nivel.pedidos);
    this.novoPedido();
    this.time.addEvent({ delay: 1500, loop: true, callback: () => this.garantirDados() });

    this.musica = this.sound.add('musica', { loop: true, volume: 0.25 });
    this.musica.play();
    this.events.once('shutdown', () => this.musica.stop());
  }

  update(tempo, delta) {
    if (this.terminado) return;

    // Rato / toque: enquanto o botão estiver carregado, o Guardião segue o cursor
    const ponteiro = this.input.activePointer;
    if (ponteiro.isDown && ponteiro.y > ARENA.y - 10) this.jogador.alvo = { x: ponteiro.worldX, y: ponteiro.worldY };

    this.jogador.atualizar(this.teclas);
    this.trackers.getChildren().forEach(t => t.atualizar(tempo, this.jogador, this.rng));

    this.atualizarEncriptador(delta);
    this.atualizarEntrega(tempo);

    // Desenha o raio de deteção dos trackers
    this.raios.clear().lineStyle(1, 0xFF2E93, 0.25);
    this.trackers.getChildren().forEach(t => this.raios.strokeCircle(t.x, t.y, t.raio));

    this.hud.atualizar({
      pontos: this.pontuacao.pontos, combo: this.pontuacao.combo, exposicao: this.exposicao,
      tempo: (this.time.now - this.inicioNivel) / 1000, pedidoAtual: this.pedidoAtual,
    });
  }

  // ---------------- Pedidos e geração de dados ----------------

  novoPedido() {
    this.pedido = new ServiceRequest(this.nivel, this.rng);
    this.inicioPedido = this.time.now;
    this.hud.definirPedido(this.pedido);
    this.garantirDados();
  }

  // Garante que os dados pedidos existem no mapa e enche o resto com dados "a mais"
  garantirDados() {
    if (this.terminado) return;
    const presentes = new Set();
    this.itens.getChildren().forEach(i => presentes.add(i.tipo));

    this.pedido.necessarios.forEach(tipo => {
      if (!presentes.has(tipo) && !this.pedido.entregues.has(tipo)) { this.criarDado(tipo); presentes.add(tipo); }
    });

    const livres = this.rng.shuffle(this.nivel.tipos.filter(t => !presentes.has(t)));
    let noChao = this.itens.getChildren().filter(i => !i.carregado).length;
    while (noChao < this.nivel.itensNoMapa && livres.length) { this.criarDado(livres.pop()); noChao++; }
  }

  // Cria um dado numa posição aleatória, longe do jogador, das estações e de outros dados
  criarDado(tipo) {
    let x, y;
    for (let tentativa = 0; tentativa < 40; tentativa++) {
      x = this.rng.between(ARENA.x + 90, ARENA.x + ARENA.w - 90);
      y = this.rng.between(ARENA.y + 40, ARENA.y + ARENA.h - 40);
      const longeJogador = Phaser.Math.Distance.Between(x, y, this.jogador.x, this.jogador.y) > 140;
      const longeEstacoes = [this.estEncriptar, this.estEntregar].every(e => Phaser.Math.Distance.Between(x, y, e.x, e.y) > 130);
      // os dados são retângulos (130x38): não podem ficar sobrepostos
      const longeItens = this.itens.getChildren().every(i => i.carregado || Math.abs(x - i.x) > 150 || Math.abs(y - i.y) > 55);
      if (longeJogador && longeEstacoes && longeItens) break;
    }
    const item = new DataItem(this, x, y, tipo);
    this.itens.add(item);
    item.setScale(0.2);
    this.tweens.add({ targets: item, scale: 1, duration: 250, ease: 'Back.easeOut' });   // efeito de "aparecer"
  }

  criarTracker() {
    let x, y;
    do {
      x = this.rng.between(ARENA.x + 40, ARENA.x + ARENA.w - 40);
      y = this.rng.between(ARENA.y + 40, ARENA.y + ARENA.h - 40);
    } while (Phaser.Math.Distance.Between(x, y, this.jogador.x, this.jogador.y) < 250);
    this.trackers.add(new Tracker(this, x, y, this.nivel.velocidadeTracker, this.nivel.deteccao));
  }

  // ---------------- Ações do jogador ----------------

  apanhar(item) {
    item.carregar();
    this.jogador.carregando.push(item);
    this.sound.play('recolher');
    this.explosao(item.x, item.y, 0x00E5FF, 8);
  }

  // CONCEITO TÉCNICO 2: encriptação. Ficar 2 s no Encriptador cifra os dados em claro
  // que o Guardião leva; os trackers só conseguem roubar dados em claro.
  atualizarEncriptador(delta) {
    const sobre = this.physics.overlap(this.jogador, this.estEncriptar.sprite);
    const temClaro = this.jogador.carregando.some(i => !i.cifrado);
    if (sobre && temClaro) {
      this.progEncriptar += delta / 1000 / JOGO.tempoEncriptar;
      if (this.progEncriptar >= 1) {
        this.jogador.carregando.filter(i => !i.cifrado).forEach(i => { i.cifrar(this.nivel.chave); this.estatisticas.cifrados++; });
        this.sound.play('encriptar');
        this.explosao(this.estEncriptar.x, this.estEncriptar.y, 0x00E5FF, 20);
        this.progEncriptar = 0;
      }
    } else {
      this.progEncriptar = 0;
    }
    this.estEncriptar.mostrarProgresso(this.progEncriptar);
  }

  // CONCEITO TÉCNICO 1: minimização de dados. Só os dados pedidos dão pontos.
  atualizarEntrega(tempo) {
    const sobre = this.physics.overlap(this.jogador, this.estEntregar.sprite);
    if (!sobre || !this.jogador.carregando.length || tempo < this.proximaEntrega) return;

    const item = this.jogador.carregando.find(i => i.cifrado);
    if (!item) {   // só há dados em claro: não são aceites
      if (tempo > this.proximaMensagem) { this.textoFlutuante(this.jogador.x, this.jogador.y - 80, 'Encripta primeiro!', CSS.magenta); this.proximaMensagem = tempo + 1500; }
      return;
    }
    this.proximaEntrega = tempo + 350;
    this.jogador.carregando.splice(this.jogador.carregando.indexOf(item), 1);

    if (this.pedido.precisa(item.tipo)) {
      this.pedido.aceitar(item.tipo);
      const ganhos = this.pontuacao.entregaCorreta(TIPOS_DADOS[item.tipo].pontos);
      this.sound.play('entregar');
      this.textoFlutuante(this.estEntregar.x, this.estEntregar.y - 60, `+${ganhos} ×${this.pontuacao.combo}`, CSS.amarelo);
      this.explosao(this.estEntregar.x, this.estEntregar.y, 0xFFD600, 16);
    } else {
      // Dado que o serviço não pediu -> viola a minimização de dados
      this.estatisticas.excesso++;
      this.pontuacao.penalizar(JOGO.penalizacao);
      this.aumentarExposicao(JOGO.exposicaoExcesso);
      this.sound.play('erro');
      this.textoFlutuante(this.estEntregar.x, this.estEntregar.y - 60, 'Dado a mais! -50', CSS.magenta);
      this.cameras.main.shake(150, 0.006);
    }
    item.destroy();

    if (this.pedido.completo) this.pedidoConcluido();
  }

  // O tracker tocou no Guardião: rouba um dado em claro (se houver)
  contactoTracker(tracker) {
    const tempo = this.time.now;
    if (this.terminado || tempo < tracker.atordoadoAte || tempo < this.jogador.invulneravelAte) return;

    const roubado = this.jogador.carregando.find(i => !i.cifrado);
    if (roubado) {
      this.jogador.carregando.splice(this.jogador.carregando.indexOf(roubado), 1);
      this.explosao(roubado.x, roubado.y, 0xFF2E93, 18);
      roubado.destroy();
      this.estatisticas.roubados++;
      this.pontuacao.penalizar(JOGO.penalizacao);
      this.aumentarExposicao(JOGO.exposicaoRoubo);
      this.sound.play('roubo');
      this.textoFlutuante(this.jogador.x, this.jogador.y - 80, 'Dado roubado! -50', CSS.magenta);
      this.cameras.main.shake(200, 0.01);
      this.jogador.invulneravelAte = tempo + 1200;
      this.tweens.add({ targets: this.jogador, alpha: 0.3, yoyo: true, repeat: 5, duration: 100, onComplete: () => this.jogador.setAlpha(1) });
      tracker.atordoar(tempo, 1500, this.jogador);
    } else {
      tracker.atordoar(tempo, 600, this.jogador);   // sem nada para roubar: só é empurrado
    }
  }

  pedidoConcluido() {
    this.estatisticas.pedidos++;
    const segundos = (this.time.now - this.inicioPedido) / 1000;
    const bonus = Math.max(0, Math.round((30 - segundos) * 2));     // bónus de rapidez
    this.pontuacao.bonus(bonus);
    this.textoFlutuante(this.jogador.x, this.jogador.y - 110, `PEDIDO CONCLUÍDO! +${bonus}`, CSS.ciano);
    this.sound.play('pedido');
    this.pedidoAtual++;
    if (this.pedidoAtual >= this.nivel.pedidos) this.terminar(true);
    else this.novoPedido();
  }

  aumentarExposicao(valor) {
    this.exposicao = Math.min(100, this.exposicao + valor);
    if (this.exposicao >= 100) this.terminar(false);
  }

  terminar(vitoria) {
    if (this.terminado) return;
    this.terminado = true;
    this.jogador.setVelocity(0, 0);
    this.trackers.getChildren().forEach(t => t.setVelocity(0, 0));
    this.time.delayedCall(900, () => this.scene.start('GameOver', {
      vitoria, pontos: this.pontuacao.pontos, nivel: this.indiceNivel,
      pontosIniciais: this.pontosIniciais, estatisticas: this.estatisticas,
    }));
  }

  // ---------------- Efeitos visuais ----------------

  textoFlutuante(x, y, texto, cor) {
    const t = this.add.text(x, y, texto, { fontFamily: 'Arial', fontSize: '22px', fontStyle: 'bold', color: cor, stroke: '#0B1026', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(30);
    this.tweens.add({ targets: t, y: y - 50, alpha: 0, duration: 1000, onComplete: () => t.destroy() });
  }

  explosao(x, y, cor, quantidade) {
    const emissor = this.add.particles(x, y, 'faisca', {
      speed: { min: 60, max: 200 }, lifespan: 450, scale: { start: 1.2, end: 0 }, tint: cor, emitting: false,
    }).setDepth(25);
    emissor.explode(quantidade);
    this.time.delayedCall(700, () => emissor.destroy());
  }

  // Pequeno círculo onde se clicou (feedback do controlo por rato)
  marcarClique(x, y) {
    const anel = this.add.circle(x, y, 6).setStrokeStyle(3, 0x00E5FF).setDepth(4);
    this.tweens.add({ targets: anel, scale: 3, alpha: 0, duration: 400, onComplete: () => anel.destroy() });
  }
}
