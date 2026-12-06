// ============================================================
// ServiceRequest – um pedido de dados feito por um serviço online.
//
// CONCEITO TÉCNICO 1: MINIMIZAÇÃO DE DADOS (RGPD, art. 5.º, n.º 1, al. c).
// Um serviço só deve receber os dados estritamente necessários.
// Aqui, cada pedido lista exatamente os dados que precisa; entregar
// qualquer outro dado é um erro e é penalizado (ver GameScene.atualizarEntrega).
// ============================================================

export default class ServiceRequest {
  // nivel = objeto do nível (config.js); rng = gerador aleatório com seed
  constructor(nivel, rng) {
    this.servico = nivel.servico;
    // Sorteia quantos dados vai pedir (entre minDados e maxDados)
    const quantos = rng.between(nivel.minDados, nivel.maxDados);
    // Baralha a lista de dados possíveis e fica com os primeiros "quantos"
    const baralhados = rng.shuffle([...nivel.tiposPedido]);   // [...x] copia o array original
    this.necessarios = baralhados.slice(0, quantos);          // ex.: ['EMAIL', 'MORADA']
    this.entregues = new Set();                               // Set = lista sem repetidos (o que já foi entregue)
    // Chave que ESTE serviço usa para decifrar. Só aceita dados cifrados com a mesma chave.
    this.chave = rng.pick(nivel.chaves);
  }

  // O serviço ainda precisa deste tipo de dado?
  // (está na lista dos pedidos E ainda não foi entregue)
  precisa(tipo) { return this.necessarios.includes(tipo) && !this.entregues.has(tipo); }

  // Regista que este tipo de dado foi entregue com sucesso
  aceitar(tipo) { this.entregues.add(tipo); }

  // O pedido está completo quando todos os dados pedidos foram entregues
  get completo() { return this.entregues.size === this.necessarios.length; }
}
