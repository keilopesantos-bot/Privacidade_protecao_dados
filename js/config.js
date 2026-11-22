// ============================================================
// config.js – constantes e configuração dos níveis do PrivaGuard
// ============================================================

export const LARGURA = 960;
export const ALTURA = 540;

// Zona de jogo (arena) dentro do ecrã. O HUD fica por cima (y < 120).
export const ARENA = { x: 20, y: 120, w: 920, h: 400 };

// Cores da paleta neon (em hexadecimal para Phaser e em texto para CSS)
export const COR = { fundo: 0x0B1026, painel: 0x141B3D, ciano: 0x00E5FF, magenta: 0xFF2E93, amarelo: 0xFFD600 };
export const CSS = { fundo: '#0B1026', painel: '#141B3D', ciano: '#00E5FF', magenta: '#FF2E93', amarelo: '#FFD600', branco: '#FFFFFF' };

// Tipos de dados pessoais. "sensivel" = dado mais crítico (vale mais pontos).
export const TIPOS_DADOS = {
  EMAIL:  { rotulo: 'EMAIL',  pontos: 100, sensivel: false },
  MORADA: { rotulo: 'MORADA', pontos: 100, sensivel: false },
  NIF:    { rotulo: 'NIF',    pontos: 100, sensivel: false },
  GPS:    { rotulo: 'GPS',    pontos: 100, sensivel: false },
  PASS:   { rotulo: 'PASS',   pontos: 100, sensivel: false },
  SAUDE:  { rotulo: 'SAÚDE',  pontos: 150, sensivel: true },
  BIOM:   { rotulo: 'BIOM.',  pontos: 150, sensivel: true },
};

// Parâmetros de jogo
export const JOGO = {
  velocidadeJogador: 220,
  maxCarregados: 3,          // quantos dados o Guardião consegue levar ao mesmo tempo
  tempoEncriptar: 2,         // segundos a ficar no Encriptador
  exposicaoRoubo: 15,        // % de exposição quando um tracker rouba um dado
  exposicaoExcesso: 10,      // % de exposição ao entregar um dado que não foi pedido
  penalizacao: 50,           // pontos perdidos em cada erro
  comboMaximo: 4,            // multiplicador máximo
};

// Configuração dos níveis (o nível 2 é mais difícil)
export const NIVEIS = [
  {
    id: 1, servico: 'Loja online',
    pedidos: 3, trackers: 2, velocidadeTracker: 110, deteccao: 130,
    tipos: ['EMAIL', 'MORADA', 'NIF', 'GPS', 'PASS'],     // dados que aparecem no mapa
    tiposPedido: ['EMAIL', 'MORADA', 'NIF'],               // dados que o serviço pode pedir
    minDados: 2, maxDados: 2, itensNoMapa: 5, chave: 3,
  },
  {
    id: 2, servico: 'App de saúde',
    pedidos: 5, trackers: 3, velocidadeTracker: 150, deteccao: 150,
    tipos: ['EMAIL', 'NIF', 'GPS', 'PASS', 'SAUDE', 'BIOM'],
    tiposPedido: ['SAUDE', 'BIOM', 'NIF', 'EMAIL'],
    minDados: 2, maxDados: 3, itensNoMapa: 6, chave: 5,
  },
];
