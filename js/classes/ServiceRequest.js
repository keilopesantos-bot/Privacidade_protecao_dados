// ============================================================
// ServiceRequest – um pedido de dados feito por um serviço online.
// CONCEITO TÉCNICO 1: minimização de dados (RGPD). O serviço só deve
// receber os dados estritamente necessários; o resto é penalizado.
// ============================================================

export default class ServiceRequest {
  // nivel = objeto do nivel (config.js); rng = gerador aleatório com seed
  constructor(nivel, rng) {
    this.servico = nivel.servico;
    const quantos = rng.between(nivel.minDados, nivel.maxDados);
    const baralhados = rng.shuffle([...nivel.tiposPedido]);
    this.necessarios = baralhados.slice(0, quantos);   // ex.: ['EMAIL', 'MORADA']
    this.entregues = new Set();                         // o que já foi entregue
  }

  // O serviço ainda precisa deste tipo de dado?
  precisa(tipo) { return this.necessarios.includes(tipo) && !this.entregues.has(tipo); }

  aceitar(tipo) { this.entregues.add(tipo); }

  get completo() { return this.entregues.size === this.necessarios.length; }
}
