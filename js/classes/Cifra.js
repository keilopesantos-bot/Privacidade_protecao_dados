// ============================================================
// Cifra – implementação PRÓPRIA do algoritmo de encriptação do jogo.
//
// CONCEITO TÉCNICO 2: ENCRIPTAÇÃO.
// Usa a CIFRA DE CÉSAR (cifra de substituição por deslocamento), uma cifra
// SIMÉTRICA: a mesma chave serve para cifrar e para decifrar.
//
//   cifrar:   cada letra avança "chave" posições no alfabeto
//             (ex.: chave 3 -> A->D, B->E ... X->A, Y->B, Z->C)
//   decifrar: cada letra recua "chave" posições (operação inversa)
//   dígitos:  também são deslocados (0-9), para esconder números como o NIF
//   outros símbolos (@ . espaço , -) não se alteram
//
// Exemplo (chave 3):  "ana@mail.pt"  ->  "dqd@pdlo.sw"
//                     "123456789"    ->  "456789012"
//
// Nota: a cifra de César é MUITO fraca (só 25 chaves possíveis) e serve aqui
// para explicar o conceito; na vida real usam-se algoritmos como o AES.
// ============================================================

export default class Cifra {
  // Desloca cada caracter "deslocamento" posições (positivo = cifrar, negativo = decifrar).
  // "static" = método da classe, usa-se assim: Cifra.cifrar('texto', 3)
  static deslocar(texto, deslocamento) {
    let saida = '';
    for (const c of texto) {
      const codigo = c.charCodeAt(0);                            // código do caracter (A=65, a=97, 0=48)
      if (codigo >= 65 && codigo <= 90) {                        // letra MAIÚSCULA (A-Z)
        saida += String.fromCharCode(Cifra.rodar(codigo - 65, deslocamento, 26) + 65);
      } else if (codigo >= 97 && codigo <= 122) {                // letra minúscula (a-z)
        saida += String.fromCharCode(Cifra.rodar(codigo - 97, deslocamento, 26) + 97);
      } else if (codigo >= 48 && codigo <= 57) {                 // dígito (0-9)
        saida += String.fromCharCode(Cifra.rodar(codigo - 48, deslocamento, 10) + 48);
      } else {
        saida += c;                                              // símbolo: fica igual
      }
    }
    return saida;
  }

  // Soma "deslocamento" a uma posição e "dá a volta" (módulo "tamanho").
  // O "+ tamanho" antes do último % evita resultados negativos quando se decifra.
  static rodar(posicao, deslocamento, tamanho) {
    return (((posicao + deslocamento) % tamanho) + tamanho) % tamanho;
  }

  // Cifra um texto com uma chave (1 a 9)
  static cifrar(texto, chave) { return Cifra.deslocar(texto, chave); }

  // Decifra um texto com a MESMA chave (desloca no sentido contrário)
  static decifrar(texto, chave) { return Cifra.deslocar(texto, -chave); }
}
