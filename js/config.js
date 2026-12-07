// ============================================================
// config.js – constantes e configuração dos níveis do PrivaGuard
// ------------------------------------------------------------
// Este ficheiro concentra todos os "números mágicos" do jogo.
// Assim, para mudar a dificuldade ou as cores basta editar aqui,
// sem mexer na lógica das cenas e das classes.
// ============================================================

// Tamanho (em píxeis) do ecrã do jogo. O Phaser adapta-o ao ecrã real
// do dispositivo (ver "scale" em main.js).
export const LARGURA = 960;
export const ALTURA = 540;

// Zona de jogo (arena) dentro do ecrã.
// x, y = canto superior esquerdo; w, h = largura e altura.
// A parte de cima (y < 120) fica reservada para o HUD (pontos, pedido...).
export const ARENA = { x: 20, y: 120, w: 920, h: 400 };

// Paleta de cores neon.
// COR: valores numéricos (0xRRGGBB) usados nas formas desenhadas (Graphics).
// CSS: o mesmo em texto, usado nos textos (this.add.text).
export const COR = { fundo: 0x0B1026, painel: 0x141B3D, ciano: 0x00E5FF, magenta: 0xFF2E93, amarelo: 0xFFD600 };
export const CSS = { fundo: '#0B1026', painel: '#141B3D', ciano: '#00E5FF', magenta: '#FF2E93', amarelo: '#FFD600', branco: '#FFFFFF' };

// Tipos de dados pessoais que existem no jogo.
//   rotulo   = texto mostrado no ecrã
//   pontos   = pontos base ganhos ao entregar este dado
//   sensivel = dados mais críticos (saúde, biometria) valem mais
//   exemplo  = valor "real" do dado: é ESTE texto que a cifra transforma e o serviço decifra
export const TIPOS_DADOS = {
  EMAIL:  { rotulo: 'EMAIL',  pontos: 100, sensivel: false, exemplo: 'ana@mail.pt' },
  MORADA: { rotulo: 'MORADA', pontos: 100, sensivel: false, exemplo: 'Rua do Sol 12' },
  NIF:    { rotulo: 'NIF',    pontos: 100, sensivel: false, exemplo: '123456789' },
  GPS:    { rotulo: 'GPS',    pontos: 100, sensivel: false, exemplo: '41.69N 8.83W' },
  PASS:   { rotulo: 'PASS',   pontos: 100, sensivel: false, exemplo: 'abc123xyz' },
  SAUDE:  { rotulo: 'SAÚDE',  pontos: 150, sensivel: true,  exemplo: 'diabetes tipo 2' },
  BIOM:   { rotulo: 'BIOM.',  pontos: 150, sensivel: true,  exemplo: 'digital 0042' },
};

// Parâmetros gerais de jogo (iguais para todos os níveis)
export const JOGO = {
  velocidadeJogador: 220,    // píxeis por segundo
  maxCarregados: 3,          // quantos dados o Guardião leva ao mesmo tempo
  tempoEncriptar: 2,         // segundos que é preciso ficar no Encriptador
  exposicaoRoubo: 15,        // % de exposição quando um tracker rouba um dado
  exposicaoExcesso: 10,      // % de exposição ao entregar um dado que não foi pedido
  penalizacao: 50,           // pontos perdidos em cada erro
  comboMaximo: 4,            // multiplicador máximo de pontos (×4)
  // Power-ups (aparecem um de cada vez, em sítios aleatórios do mapa)
  powerups: {
    primeiro: 8000,              // ms até aparecer o primeiro power-up (depois de o nível começar)
    espera: [12000, 18000],      // ms (mínimo, máximo) até aparecer o seguinte
    duracaoNoMapa: 9000,         // ms que ficam no mapa antes de desaparecerem
    duracaoVPN: 5000,            // ms em que os trackers deixam de ver o Guardião
    duracaoFirewall: 4000,       // ms em que os trackers ficam congelados
  },
};

// Configuração de cada nível. O jogo usa NIVEIS[0] (nível 1) e NIVEIS[1] (nível 2).
//   servico           = nome do serviço online que pede os dados
//   pedidos           = quantos pedidos é preciso concluir para passar de nível
//   trackers          = quantos trackers (inimigos) existem
//   velocidadeTracker = velocidade de perseguição dos trackers
//   deteccao          = raio (em píxeis) a partir do qual o tracker vê o jogador
//   tipos             = dados que podem aparecer no mapa
//   tiposPedido       = dados que o serviço pode pedir
//   minDados/maxDados = quantos dados diferentes cada pedido exige (aleatório entre os dois)
//   itensNoMapa       = quantos dados estão no chão ao mesmo tempo
//   dica              = texto mostrado no ecrã de preparação antes de o nível começar
//   chaves            = chaves possíveis da cifra de César: cada pedido sorteia UMA delas e o
//                       Encriptador usa essa chave automaticamente (nível 1: sempre K=3)
export const NIVEIS = [
  {
    id: 1, servico: 'Loja online',
    pedidos: 3, trackers: 2, velocidadeTracker: 110, deteccao: 110,
    tipos: ['EMAIL', 'MORADA', 'NIF', 'GPS', 'PASS'],
    tiposPedido: ['EMAIL', 'MORADA', 'NIF'],
    minDados: 2, maxDados: 2, itensNoMapa: 5, chaves: [3],
    dica: 'Lê o pedido, apanha só os dados pedidos, passa-os pelo Encriptador e entrega. Foge dos Trackers!',
  },
  {
    id: 2, servico: 'App de saúde',
    pedidos: 5, trackers: 3, velocidadeTracker: 150, deteccao: 130,
    tipos: ['EMAIL', 'NIF', 'GPS', 'PASS', 'SAUDE', 'BIOM'],
    tiposPedido: ['SAUDE', 'BIOM', 'NIF', 'EMAIL'],
    minDados: 2, maxDados: 3, itensNoMapa: 6, chaves: [2, 3, 4, 5, 6, 7, 8],
    dica: 'Atenção: a chave do serviço muda a cada pedido, há 3 Trackers mais rápidos e os dados de saúde valem mais!',
  },
];
