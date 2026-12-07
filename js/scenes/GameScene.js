// >>> VERSAO FINAL 7-DEZ (power-ups VPN e Firewall) <<<
// ============================================================
// GameScene – o jogo em si (usado para o nível 1 e para o nível 2).
//
// Ciclo de jogo:
//   1. Aparece um PEDIDO (ex.: "a loja só precisa de EMAIL e MORADA")
//   2. O Guardião apanha esses dados no mapa
//   3. Leva-os ao ENCRIPTADOR (2 s) -> ficam cifrados (os trackers não os roubam)
//   4. Entrega-os na zona ENTREGAR -> pontos (com combo)
//   Dados a mais, ou roubados, aumentam a EXPOSIÇÃO. A 100 % = Game Over.
//
// Os 2 conceitos técnicos do tema (ver métodos assinalados):
//   - Minimização de dados (RGPD)  -> atualizarEntrega() e tecla X (update)
//   - Encriptação (cifra de César)  -> atualizarEncriptador(), atualizarEntrega() (o serviço
//                                      decifra com a sua chave) e contactoTracker()
// ============================================================
import { ARENA, CSS, JOGO, NIVEIS, TIPOS_DADOS } from '../config.js';
import { criarBotao } from '../utils.js';
import Player from '../classes/Player.js';
import Tracker from '../classes/Tracker.js';
import DataItem from '../classes/DataItem.js';
import Station from '../classes/Station.js';
import ServiceRequest from '../classes/ServiceRequest.js';
import ScoreManager from '../classes/ScoreManager.js';
import HUD from '../classes/HUD.js';
import Cifra from '../classes/Cifra.js';

export default class GameScene extends Phaser.Scene {
  constructor() { super('Jogo'); }

  // init recebe os dados enviados por this.scene.start('Jogo', { nivel, pontos })
  // nivel = 0 (nível 1) ou 1 (nível 2); pontos = pontos com que começa
  init(dados) {
    this.indiceNivel = dados.nivel ?? 0;          // "??" usa 0 se não vier nenhum valor
    this.nivel = NIVEIS[this.indiceNivel];        // configuração deste nível (config.js)
    this.pontosIniciais = dados.pontos ?? 0;
  }

  // create: corre uma vez quando a cena arranca. Cria tudo o que existe no jogo.
  create() {
    // Gerador aleatório do Phaser com "seed" (semente). Todas as decisões aleatórias do jogo
    // (posições dos dados, pedidos, rotas dos trackers) usam este gerador -> aleatoriedade
    // controlada por código. Se a seed for sempre a mesma, o jogo repete-se igual.
    this.rng = new Phaser.Math.RandomDataGenerator([String(Date.now()), String(this.indiceNivel)]);

    this.add.image(0, 0, 'fundo').setOrigin(0);
    // Limites do mundo físico: o Guardião e os trackers não saem da arena
    this.physics.world.setBounds(ARENA.x, ARENA.y, ARENA.w, ARENA.h);

    // --- Estado do jogo ---
    this.pontuacao = new ScoreManager(this.pontosIniciais);
    this.exposicao = 0;               // barra de exposição (0 a 100)
    this.pedidoAtual = 0;             // quantos pedidos já foram concluídos
    this.terminado = false;           // true quando o nível acaba (para parar o update)
    this.progEncriptar = 0;           // progresso da encriptação (0 a 1)
    this.proximaEntrega = 0;          // evita entregar todos os dados no mesmo instante
    this.proximaMensagem = 0;         // evita repetir a mensagem "Encripta primeiro!"
    this.estatisticas = { pedidos: 0, cifrados: 0, roubados: 0, excesso: 0, apagados: 0, powerups: 0 };   // mostradas no fim
    this.inicioNivel = this.time.now;
    this.inicioPedido = this.time.now;

    // --- Estações fixas no mapa ---
    // Encriptador (em baixo à esquerda): cifra os dados com a chave do serviço (automática)
    this.estEncriptar = new Station(this, 120, ARENA.y + ARENA.h - 70, 'estacao_encriptar', 'ENCRIPTADOR', CSS.ciano, 24);
    // Entregar (à direita): entrega os dados ao serviço, que os decifra com a sua chave
    this.estEntregar = new Station(this, ARENA.x + ARENA.w - 100, ARENA.y + ARENA.h / 2, 'estacao_entregar', 'ENTREGAR', CSS.amarelo);
    // (Não há estação para apagar: os dados a mais apagam-se com a tecla X)

    // Texto dentro do Encriptador: mostra a chave que ele usa (é sempre a chave do serviço)
    this.txtChaveEnc = this.add.text(this.estEncriptar.x, this.estEncriptar.y - 2, '', {
      fontFamily: 'Arial', fontSize: '22px', fontStyle: 'bold', color: CSS.amarelo,
    }).setOrigin(0.5).setDepth(3);
    this.add.text(this.estEncriptar.x, this.estEncriptar.y + 30, '(chave do serviço)', { fontFamily: 'Arial', fontSize: '12px', color: '#8890B5' }).setOrigin(0.5).setDepth(3);
    this.atualizarTextoChave();

    // --- Jogador, dados e trackers ---
    this.jogador = new Player(this, ARENA.x + ARENA.w / 2, ARENA.y + ARENA.h / 2);
    this.itens = this.add.group();      // grupo com todos os dados (para os percorrer e testar colisões)
    this.trackers = this.add.group();   // grupo com todos os trackers
    for (let i = 0; i < this.nivel.trackers; i++) this.criarTracker();
    this.raios = this.add.graphics().setDepth(1);   // desenha os círculos de deteção dos trackers

    // --- Controlos ---
    this.teclas = {
      ...this.input.keyboard.createCursorKeys(),                            // setas: left, right, up, down
      ...this.input.keyboard.addKeys({ w: 'W', a: 'A', s: 'S', d: 'D' }),   // teclas WASD
      ...this.input.keyboard.addKeys({ x: 'X' }),                          // X = apagar dado a mais
    };
    // Clique/toque na arena: mostra um anel no ponto clicado (o movimento é tratado no update)
    // (se o clique foi num botão da interface, não conta como "ir para ali")
    this.input.on('pointerdown', (p) => { if (p.y > ARENA.y - 10 && !this.cliqueEmBotao(p)) this.marcarClique(p.worldX, p.worldY); });

    // --- Colisões / sobreposições (Arcade Physics) ---
    // overlap(objetoA, objetoB, funçãoQuandoSobrepõem, funçãoFiltro)
    // O filtro decide se a sobreposição conta: só se o dado estiver no chão e houver espaço para o levar.
    this.physics.add.overlap(this.jogador, this.itens,
      (j, item) => this.apanhar(item),
      (j, item) => !item.carregado && j.carregando.length < JOGO.maxCarregados);
    this.physics.add.overlap(this.jogador, this.trackers, (j, t) => this.contactoTracker(t));

    // --- Power-ups: VPN (trackers deixam de ver o Guardião) e FIREWALL (congela os trackers) ---
    // staticGroup = objetos que não se mexem mas detetam sobreposição com o Guardião
    this.powerups = this.physics.add.staticGroup();
    this.powerup = null;                      // power-up que está no mapa agora (só há um de cada vez)
    this.proximoPowerup = Infinity;           // só passa a ter valor quando o jogador carregar em COMEÇAR
    this.vpnAtiva = false;
    this.txtPowerup = this.add.text(ARENA.x + ARENA.w - 12, ARENA.y + 12, '', {
      fontFamily: 'Arial', fontSize: '20px', fontStyle: 'bold', color: CSS.ciano, stroke: '#0B1026', strokeThickness: 4,
    }).setOrigin(1, 0).setDepth(20);
    this.physics.add.overlap(this.jogador, this.powerups, (j, p) => this.apanharPowerup(p));

    // --- Interface, pedido e música ---
    this.hud = new HUD(this, this.nivel, this.nivel.pedidos);
    this.novoPedido();
    // De 1,5 em 1,5 segundos garante que os dados pedidos continuam a existir no mapa
    this.time.addEvent({ delay: 1500, loop: true, callback: () => this.garantirDados() });

    this.musica = this.sound.add('musica', { loop: true, volume: 0.25 });
    this.musica.play();
    // Quando a cena termina, pára a música (senão continuava a tocar no menu)
    this.events.once('shutdown', () => this.musica.stop());

    // --- Ecrã de preparação: o nível só começa quando o jogador carregar em COMEÇAR ---
    this.atualizarHUD();                // mostra já os valores iniciais (pontos, pedido, chave...)
    this.aComecar = true;               // enquanto for true, o jogo está "em pausa" (ver update)
    this.ignorarPonteiroAte = 0;
    this.mostrarIntro();
  }

  // update: corre em CADA frame (~60x por segundo). tempo = relógio (ms); delta = ms desde o último frame
  update(tempo, delta) {
    if (this.terminado || this.aComecar) return;   // nada se mexe antes de o jogador começar

    // Rato / toque: enquanto o botão estiver carregado, o Guardião segue o cursor
    const ponteiro = this.input.activePointer;
    if (ponteiro.isDown && this.time.now > this.ignorarPonteiroAte && ponteiro.y > ARENA.y - 10 && !this.cliqueEmBotao(ponteiro)) this.jogador.alvo = { x: ponteiro.worldX, y: ponteiro.worldY };

    // Tecla X: apaga o último dado a mais que o Guardião leva
    if (Phaser.Input.Keyboard.JustDown(this.teclas.x)) {
      const extra = [...this.jogador.carregando].reverse().find(i => !this.pedido.precisa(i.tipo));
      if (extra) this.apagarItem(extra);
    }

    this.jogador.atualizar(this.teclas);
    this.trackers.getChildren().forEach(t => t.atualizar(tempo, this.jogador, this.rng));

    this.atualizarEncriptador(delta);
    this.atualizarEntrega(tempo);
    this.atualizarPowerups(tempo);

    // Desenha o raio de deteção dos trackers (círculo cor-de-rosa discreto)
    this.raios.clear().lineStyle(1, 0xFF2E93, 0.25);
    this.trackers.getChildren().forEach(t => this.raios.strokeCircle(t.x, t.y, t.raio));

    this.atualizarHUD();
  }

  // Passa os valores atuais ao HUD para este os mostrar
  atualizarHUD() {
    this.atualizarTextoChave();      // o texto "K = n" do Encriptador acompanha o pedido atual
    this.hud.atualizar({
      pontos: this.pontuacao.pontos, combo: this.pontuacao.combo, exposicao: this.exposicao,
      tempo: (this.time.now - this.inicioNivel) / 1000, pedidoAtual: this.pedidoAtual,
      mochila: this.textoMochila(),
    });
  }

  // ---------------- Ecrã de preparação (antes de o nível começar) ----------------

  // Mostra o nome do nível, uma dica e o botão COMEÇAR por cima do jogo (que fica parado)
  mostrarIntro() {
    const est = (tam, cor, bold = true) => ({ fontFamily: 'Arial', fontSize: tam + 'px', fontStyle: bold ? 'bold' : 'normal', color: cor, align: 'center', wordWrap: { width: 720 } });
    // O retângulo é interativo para "apanhar" os cliques e não deixar o Guardião andar por baixo
    const fundo = this.add.rectangle(480, 270, 960, 540, 0x0B1026, 0.85).setDepth(50).setInteractive();
    const titulo = this.add.text(480, 140, `NÍVEL ${this.nivel.id} · ${this.nivel.servico}`, est(44, CSS.ciano)).setOrigin(0.5).setDepth(51);
    const dica = this.add.text(480, 240, this.nivel.dica, est(22, CSS.branco, false)).setOrigin(0.5).setDepth(51);
    const apagar = this.add.text(480, 315, 'Apanhaste um dado por engano? Carrega em X para o apagar.', est(17, CSS.magenta, false)).setOrigin(0.5).setDepth(51);
    const botao = criarBotao(this, 480, 395, '▶  COMEÇAR', () => this.comecar(), true).setDepth(51);
    const aviso = this.add.text(480, 460, 'ou carrega em ESPAÇO / ENTER', est(15, '#8890B5', false)).setOrigin(0.5).setDepth(51);
    this.intro = [fundo, titulo, dica, apagar, botao, aviso];
    this.input.keyboard.on('keydown-SPACE', this.comecar, this);
    this.input.keyboard.on('keydown-ENTER', this.comecar, this);
  }

  // O jogador carregou em COMEÇAR: remove o ecrã de preparação e o nível arranca
  comecar() {
    if (!this.aComecar) return;
    this.aComecar = false;
    this.intro.forEach(o => o.destroy());
    this.input.keyboard.off('keydown-SPACE', this.comecar, this);
    this.input.keyboard.off('keydown-ENTER', this.comecar, this);
    const agora = this.time.now;
    this.inicioNivel = agora;                    // o relógio do nível só começa agora
    this.inicioPedido = agora;
    this.proximoPowerup = agora + JOGO.powerups.primeiro;   // o 1.º power-up aparece daqui a alguns segundos
    this.ignorarPonteiroAte = agora + 400;       // o clique no botão não conta como "ir para ali"
    this.jogador.alvo = null;
    // Os trackers ficam 2 segundos parados para dar tempo ao jogador de se orientar
    this.trackers.getChildren().forEach(t => { t.atordoadoAte = agora + 2000; });
  }

  // ---------------- Pedidos e geração de dados ----------------

  // Cria um pedido novo (sorteia os dados que o serviço vai pedir)
  novoPedido() {
    this.pedido = new ServiceRequest(this.nivel, this.rng);
    this.inicioPedido = this.time.now;
    this.hud.definirPedido(this.pedido);
    this.garantirDados();
  }

  // Garante que os dados pedidos existem no mapa e enche o resto com dados "a mais" (distratores)
  garantirDados() {
    if (this.terminado) return;
    // Conjunto (Set) com os tipos de dados que já existem no mapa
    const presentes = new Set();
    this.itens.getChildren().forEach(i => presentes.add(i.tipo));

    // 1) Se faltar algum dado pedido (e ainda não foi entregue), cria-o
    this.pedido.necessarios.forEach(tipo => {
      if (!presentes.has(tipo) && !this.pedido.entregues.has(tipo)) { this.criarDado(tipo); presentes.add(tipo); }
    });

    // 2) Enche o mapa com dados que o serviço NÃO pediu, até ao máximo do nível
    const livres = this.rng.shuffle(this.nivel.tipos.filter(t => !presentes.has(t)));
    let noChao = this.itens.getChildren().filter(i => !i.carregado).length;
    while (noChao < this.nivel.itensNoMapa && livres.length) { this.criarDado(livres.pop()); noChao++; }
  }

  // Cria um dado numa posição aleatória, longe do jogador, das estações e de outros dados
  criarDado(tipo) {
    let x, y;
    // Tenta até 40 posições aleatórias até encontrar uma que cumpra as condições
    for (let tentativa = 0; tentativa < 40; tentativa++) {
      x = this.rng.between(ARENA.x + 90, ARENA.x + ARENA.w - 90);
      y = this.rng.between(ARENA.y + 40, ARENA.y + ARENA.h - 40);
      const longeJogador = Phaser.Math.Distance.Between(x, y, this.jogador.x, this.jogador.y) > 140;
      const longeEstacoes = [[this.estEncriptar, 150], [this.estEntregar, 130]]
        .every(([e, minimo]) => Phaser.Math.Distance.Between(x, y, e.x, e.y) > minimo);
      // os dados são retângulos (130x38): não podem ficar sobrepostos uns aos outros
      const longeItens = this.itens.getChildren().every(i => i.carregado || Math.abs(x - i.x) > 150 || Math.abs(y - i.y) > 55);
      if (longeJogador && longeEstacoes && longeItens) break;
    }
    const item = new DataItem(this, x, y, tipo);
    this.itens.add(item);
    item.setScale(0.2);
    // Efeito de "aparecer": cresce de 20 % até ao tamanho normal
    this.tweens.add({ targets: item, scale: 1, duration: 250, ease: 'Back.easeOut' });
  }

  // Cria um tracker numa posição aleatória, pelo menos a 250 px do jogador (não nasce em cima dele)
  criarTracker() {
    let x, y;
    do {
      x = this.rng.between(ARENA.x + 40, ARENA.x + ARENA.w - 40);
      y = this.rng.between(ARENA.y + 40, ARENA.y + ARENA.h - 40);
    } while (Phaser.Math.Distance.Between(x, y, this.jogador.x, this.jogador.y) < 250);
    this.trackers.add(new Tracker(this, x, y, this.nivel.velocidadeTracker, this.nivel.deteccao));
  }

  // ---------------- Ações do jogador ----------------

  // O Guardião passou por cima de um dado: apanha-o
  apanhar(item) {
    item.carregar();
    this.jogador.carregando.push(item);
    this.sound.play('recolher');
    this.explosao(item.x, item.y, 0x00E5FF, 8);
  }

  // CONCEITO TÉCNICO 2: ENCRIPTAÇÃO (cifra de César, ver classes/Cifra.js).
  // Ficar 2 s no Encriptador cifra os dados que o Guardião leva usando a CHAVE do
  // serviço. Dados já cifrados com outra chave (de um pedido anterior) são cifrados de novo.
  // Os trackers só conseguem roubar dados em claro (ver contactoTracker).
  atualizarEncriptador(delta) {
    // physics.overlap devolve true se os dois corpos estão sobrepostos neste momento
    const sobre = this.physics.overlap(this.jogador, this.estEncriptar.sprite);
    // Dados que precisam de ser (re)cifrados: ainda em claro OU cifrados com uma chave diferente da atual
    const pendentes = this.jogador.carregando.filter(i => !i.cifrado || i.chaveUsada !== this.chaveEncriptador);
    if (sobre && pendentes.length) {
      // delta está em ms -> /1000 converte para segundos; /tempoEncriptar dá a fração (0 a 1)
      this.progEncriptar += delta / 1000 / JOGO.tempoEncriptar;
      if (this.progEncriptar >= 1) {
        pendentes.forEach((item, n) => {
          if (!item.cifrado) this.estatisticas.cifrados++;
          item.cifrar(this.chaveEncriptador);
          // Mostra a cifra a funcionar: valor original -> texto cifrado (assim vê-se o algoritmo)
          this.textoFlutuante(this.estEncriptar.x + 175, this.estEncriptar.y - 40 - n * 28,
            `${item.valor} → ${item.textoCifrado}`, CSS.ciano, 2600, true);
        });
        this.sound.play('encriptar');
        this.explosao(this.estEncriptar.x, this.estEncriptar.y, 0x00E5FF, 20);
        this.progEncriptar = 0;
      }
    } else {
      this.progEncriptar = 0;           // saiu da estação ou não há nada para cifrar: o progresso volta a zero
    }
    this.estEncriptar.mostrarProgresso(this.progEncriptar);
  }

  // CONCEITO TÉCNICO 1: MINIMIZAÇÃO DE DADOS + CONCEITO 2 (o serviço DECIFRA).
  // Para um dado ser aceite tem de estar cifrado com a chave do serviço (o serviço decifra e
  // compara com o valor original) e de ter sido pedido. Dados a mais são penalizados.
  // Entrega um dado de cada vez (de 350 em 350 ms) para se ver o efeito.
  atualizarEntrega(tempo) {
    const sobre = this.physics.overlap(this.jogador, this.estEntregar.sprite);
    if (!sobre || !this.jogador.carregando.length || tempo < this.proximaEntrega) return;

    // O serviço tenta decifrar com a SUA chave: só funciona se a chave for a mesma da cifra.
    // decifrar(textoCifrado, chaveServiço) tem de dar de volta o valor original.
    const legivel = (i) => i.cifrado && Cifra.decifrar(i.textoCifrado, this.pedido.chave) === i.valor;
    const item = this.jogador.carregando.find(legivel);

    if (!item) {   // nenhum dado pode ser aceite: explica porquê
      if (tempo > this.proximaMensagem) {
        const haCifrados = this.jogador.carregando.some(i => i.cifrado);
        const msg = haCifrados ? `Chave errada! O serviço usa K=${this.pedido.chave}` : 'Encripta primeiro!';
        this.textoFlutuante(this.jogador.x, this.jogador.y - 80, msg, CSS.magenta);
        this.sound.play('erro');
        this.proximaMensagem = tempo + 1500;
      }
      return;
    }
    this.proximaEntrega = tempo + 350;
    this.jogador.carregando.splice(this.jogador.carregando.indexOf(item), 1);   // tira o dado da lista de carregados

    if (this.pedido.precisa(item.tipo)) {
      // Entrega correta: o serviço pediu este dado e conseguiu decifrá-lo
      this.pedido.aceitar(item.tipo);
      const ganhos = this.pontuacao.entregaCorreta(TIPOS_DADOS[item.tipo].pontos);
      this.sound.play('entregar');
      this.textoFlutuante(this.estEntregar.x, this.estEntregar.y - 60, `+${ganhos} ×${this.pontuacao.combo}`, CSS.amarelo);
      this.explosao(this.estEntregar.x, this.estEntregar.y, 0xFFD600, 16);
    } else {
      // Dado que o serviço NÃO pediu -> viola a minimização de dados: erro
      this.estatisticas.excesso++;
      this.pontuacao.penalizar(JOGO.penalizacao);
      this.aumentarExposicao(JOGO.exposicaoExcesso);
      this.sound.play('erro');
      this.textoFlutuante(this.estEntregar.x, this.estEntregar.y - 60, 'Dado a mais! -50', CSS.magenta);
      this.cameras.main.shake(150, 0.006);           // efeito de tremor do ecrã
    }
    item.destroy();                                   // o dado entregue desaparece

    if (this.pedido.completo) this.pedidoConcluido();
  }

  // ---------------- Apagar dados a mais ----------------

  // MINIMIZAÇÃO DE DADOS: quem recolheu dados que o serviço não pediu pode apagá-los em vez
  // de os entregar. Carregando em X apaga-se o último dado "a mais" da mochila (ver update).

  // Elimina um dado que o Guardião leva (sem penalização)
  apagarItem(item) {
    this.jogador.carregando.splice(this.jogador.carregando.indexOf(item), 1);
    this.estatisticas.apagados++;
    this.sound.play('apagar');
    this.explosao(item.x, item.y, 0xFF2E93, 10);
    this.textoFlutuante(item.x, item.y - 30, 'Apagado!', CSS.magenta);
    item.destroy();
  }

  // ---------------- Chave do Encriptador ----------------

  // O Encriptador usa SEMPRE a chave do serviço do pedido atual (o jogador não tem de a escolher).
  // "get" = propriedade calculada: this.chaveEncriptador devolve a chave do pedido em curso.
  get chaveEncriptador() { return this.pedido ? this.pedido.chave : 1; }

  atualizarTextoChave() { this.txtChaveEnc.setText('K = ' + this.chaveEncriptador); }

  // O ponteiro está por cima de algum botão da interface?
  cliqueEmBotao(ponteiro) { return this.input.hitTestPointer(ponteiro).length > 0; }

  // Texto da "mochila": o que o Guardião leva e em que estado está cada dado
  textoMochila() {
    const itens = this.jogador.carregando;
    if (!itens.length) return `MOCHILA (0/${JOGO.maxCarregados}): vazia`;
    const partes = itens.map(i => `${TIPOS_DADOS[i.tipo].rotulo} ${i.cifrado ? '[cifrado K=' + i.chaveUsada + ']' : '[em claro]'}`);
    return `MOCHILA (${itens.length}/${JOGO.maxCarregados}): ` + partes.join('  ·  ');
  }

  // O tracker tocou no Guardião: rouba um dado em claro (se houver).
  // Dados cifrados NÃO são roubados (é a vantagem da encriptação).
  contactoTracker(tracker) {
    const tempo = this.time.now;
    // Ignora se o jogo acabou, se o tracker está atordoado ou se o jogador está protegido (invulnerável)
    // (com a VPN ativa o Guardião está "invisível": os trackers passam por ele sem roubar)
    if (this.terminado || tempo < tracker.atordoadoAte || tempo < this.jogador.invulneravelAte || tempo < this.jogador.escondidoAte) return;

    const roubado = this.jogador.carregando.find(i => !i.cifrado);   // primeiro dado em claro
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
      this.jogador.invulneravelAte = tempo + 1200;   // 1,2 s sem poder ser roubado outra vez
      // O Guardião pisca (alpha 1 -> 0,3 -> 1) enquanto está protegido
      this.tweens.add({ targets: this.jogador, alpha: 0.3, yoyo: true, repeat: 5, duration: 100, onComplete: () => this.jogador.setAlpha(1) });
      tracker.atordoar(tempo, 1500, this.jogador);   // o tracker recua 1,5 s
    } else {
      tracker.atordoar(tempo, 600, this.jogador);    // sem nada para roubar: o tracker só é empurrado
    }
  }

  // ---------------- Power-ups ----------------

  // Corre em cada frame: faz aparecer/desaparecer power-ups e mostra o efeito da VPN
  atualizarPowerups(tempo) {
    // Se não há nenhum no mapa e já passou o tempo de espera, cria um novo
    if (!this.powerup && tempo >= this.proximoPowerup) this.criarPowerup();
    // Se ninguém o apanhou a tempo, desaparece
    if (this.powerup && tempo >= this.powerup.expira) this.removerPowerup();

    // VPN ativa: o Guardião fica meio transparente e aparece uma contagem decrescente
    const vpn = tempo < this.jogador.escondidoAte;
    if (vpn !== this.vpnAtiva) {              // só muda quando a VPN liga ou desliga
      this.vpnAtiva = vpn;
      this.jogador.setAlpha(vpn ? 0.45 : 1);
    }
    this.txtPowerup.setText(vpn ? `VPN ativa: ${Math.ceil((this.jogador.escondidoAte - tempo) / 1000)} s` : '');
  }

  // Cria um power-up (VPN ou Firewall, à sorte) numa posição livre do mapa
  criarPowerup() {
    const tipo = this.rng.pick(['vpn', 'firewall']);
    let x, y;
    for (let tentativa = 0; tentativa < 40; tentativa++) {
      x = this.rng.between(ARENA.x + 60, ARENA.x + ARENA.w - 60);
      y = this.rng.between(ARENA.y + 50, ARENA.y + ARENA.h - 50);
      const longeJogador = Phaser.Math.Distance.Between(x, y, this.jogador.x, this.jogador.y) > 140;
      const longeEstacoes = [this.estEncriptar, this.estEntregar]
        .every(e => Phaser.Math.Distance.Between(x, y, e.x, e.y) > 130);
      const longeDados = this.itens.getChildren().every(i => i.carregado || Phaser.Math.Distance.Between(x, y, i.x, i.y) > 100);
      if (longeJogador && longeEstacoes && longeDados) break;
    }
    const p = this.powerups.create(x, y, 'powerup_' + tipo).setDepth(8);
    p.tipo = tipo;
    p.expira = this.time.now + JOGO.powerups.duracaoNoMapa;
    // Nome por baixo do ícone, para o jogador perceber o que é
    p.etiqueta = this.add.text(x, y + 32, tipo === 'vpn' ? 'VPN' : 'FIREWALL', {
      fontFamily: 'Arial', fontSize: '14px', fontStyle: 'bold', color: CSS.branco, stroke: '#0B1026', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(8);
    // O ícone pisca devagar para chamar a atenção
    this.tweens.add({ targets: p, alpha: 0.45, yoyo: true, repeat: -1, duration: 400 });
    this.powerup = p;
  }

  // Tira o power-up do mapa (apanhado ou expirado) e agenda o próximo
  removerPowerup() {
    if (!this.powerup) return;
    this.tweens.killTweensOf(this.powerup);
    this.powerup.etiqueta.destroy();
    this.powerup.destroy();
    this.powerup = null;
    const [min, max] = JOGO.powerups.espera;
    this.proximoPowerup = this.time.now + this.rng.between(min, max);
  }

  // O Guardião passou por cima de um power-up
  apanharPowerup(p) {
    if (this.terminado || p !== this.powerup) return;
    const tempo = this.time.now;
    this.estatisticas.powerups++;
    this.sound.play('recolher');
    if (p.tipo === 'vpn') {
      // VPN: durante uns segundos os trackers não veem nem roubam (usa jogador.escondidoAte)
      this.jogador.escondidoAte = tempo + JOGO.powerups.duracaoVPN;
      this.explosao(p.x, p.y, 0x00E5FF, 16);
      this.textoFlutuante(p.x, p.y - 30, 'VPN! Trackers não te veem', CSS.ciano, 1600);
    } else {
      // Firewall: todos os trackers ficam congelados (e azuis) durante uns segundos
      const ms = JOGO.powerups.duracaoFirewall;
      this.trackers.getChildren().forEach(t => {
        t.atordoadoAte = tempo + ms;
        t.setVelocity(0, 0);
        t.setTint(0x7FD8FF);
        this.time.delayedCall(ms, () => t.clearTint());
      });
      // Onda de choque: um círculo que cresce a partir do Guardião
      const onda = this.add.circle(this.jogador.x, this.jogador.y, 20).setStrokeStyle(4, 0x7FD8FF).setDepth(25);
      this.tweens.add({ targets: onda, scale: 18, alpha: 0, duration: 600, onComplete: () => onda.destroy() });
      this.textoFlutuante(p.x, p.y - 30, 'FIREWALL! Trackers congelados', CSS.ciano, 1600);
    }
    this.removerPowerup();
  }

  // Todos os dados do pedido foram entregues
  pedidoConcluido() {
    this.estatisticas.pedidos++;
    const segundos = (this.time.now - this.inicioPedido) / 1000;
    const bonus = Math.max(0, Math.round((30 - segundos) * 2));     // bónus de rapidez: 2 pontos por cada segundo abaixo de 30
    this.pontuacao.bonus(bonus);
    this.textoFlutuante(this.jogador.x, this.jogador.y - 110, `PEDIDO CONCLUÍDO! +${bonus}`, CSS.ciano);
    this.sound.play('pedido');
    this.pedidoAtual++;
    if (this.pedidoAtual >= this.nivel.pedidos) this.terminar(true);   // concluiu todos os pedidos: nível ganho
    else this.novoPedido();
  }

  // Sobe a barra de exposição; a 100 % é game over
  aumentarExposicao(valor) {
    this.exposicao = Math.min(100, this.exposicao + valor);
    if (this.exposicao >= 100) this.terminar(false);
  }

  // Termina o nível (vitoria = true/false) e passa à cena de resultados
  terminar(vitoria) {
    if (this.terminado) return;          // evita terminar duas vezes
    this.terminado = true;
    this.jogador.setVelocity(0, 0);
    this.trackers.getChildren().forEach(t => t.setVelocity(0, 0));
    // Espera 0,9 s (para se ver o último efeito) e muda para a cena GameOver, enviando os resultados
    this.time.delayedCall(900, () => this.scene.start('GameOver', {
      vitoria, pontos: this.pontuacao.pontos, nivel: this.indiceNivel,
      pontosIniciais: this.pontosIniciais, estatisticas: this.estatisticas,
    }));
  }

  // ---------------- Efeitos visuais ----------------

  // Texto que sobe e desaparece (ex.: "+200 ×2"). duracao em ms (omissão: 1000).
  // alinharEsq = true -> (x, y) é o canto esquerdo do texto (em vez do centro).
  textoFlutuante(x, y, texto, cor, duracao = 1000, alinharEsq = false) {
    const t = this.add.text(x, y, texto, { fontFamily: 'Arial', fontSize: '22px', fontStyle: 'bold', color: cor, stroke: '#0B1026', strokeThickness: 4 })
      .setOrigin(alinharEsq ? 0 : 0.5, 0.5).setDepth(30);
    // Garante que o texto não sai do ecrã (Clamp limita um número entre um mínimo e um máximo)
    const metade = alinharEsq ? 0 : t.width / 2;
    t.x = Phaser.Math.Clamp(x, 10 + metade, 950 - t.width + metade);
    this.tweens.add({ targets: t, y: y - 50, alpha: 0, duration: duracao, onComplete: () => t.destroy() });
  }

  // Explosão de partículas (faíscas) numa posição, com uma cor e uma quantidade
  explosao(x, y, cor, quantidade) {
    const emissor = this.add.particles(x, y, 'faisca', {
      speed: { min: 60, max: 200 }, lifespan: 450, scale: { start: 1.2, end: 0 }, tint: cor, emitting: false,
    }).setDepth(25);
    emissor.explode(quantidade);                              // dispara todas as partículas de uma vez
    this.time.delayedCall(700, () => emissor.destroy());      // limpa o emissor depois
  }

  // Pequeno círculo onde se clicou (feedback do controlo por rato/toque)
  marcarClique(x, y) {
    const anel = this.add.circle(x, y, 6).setStrokeStyle(3, 0x00E5FF).setDepth(4);
    this.tweens.add({ targets: anel, scale: 3, alpha: 0, duration: 400, onComplete: () => anel.destroy() });
  }
}
