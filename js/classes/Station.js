// ============================================================
// Station – estação fixa no mapa (Encriptador ou Zona de entrega).
// Não se mexe, por isso usa um corpo físico "estático".
// ============================================================

export default class Station {
  // textura = nome da imagem; titulo = texto mostrado; corTexto = cor CSS do texto;
  // deslocTitulo = quantos píxeis acima do centro fica o título (omissão: 8)
  constructor(cena, x, y, textura, titulo, corTexto, deslocTitulo = 8) {
    // staticImage = imagem com corpo físico que não se move (mais eficiente)
    this.sprite = cena.physics.add.staticImage(x, y, textura).setDepth(2);
    this.titulo = cena.add.text(x, y - deslocTitulo, titulo, {
      fontFamily: 'Arial', fontSize: '16px', fontStyle: 'bold', color: corTexto, align: 'center',
    }).setOrigin(0.5).setDepth(3);
    this.barra = cena.add.graphics().setDepth(3);   // Graphics = onde se desenha a barra de progresso
    this.x = x; this.y = y;
  }

  // Mostra uma barra de progresso (p entre 0 e 1) por baixo do título.
  // Usada no Encriptador para mostrar quanto falta para cifrar os dados.
  mostrarProgresso(p) {
    this.barra.clear();                 // apaga o desenho anterior
    if (p <= 0) return;                 // sem progresso: não desenha nada
    this.barra.fillStyle(0x0B1026, 1).fillRect(this.x - 50, this.y + 14, 100, 10);                   // fundo da barra
    this.barra.fillStyle(0x00E5FF, 1).fillRect(this.x - 50, this.y + 14, 100 * Math.min(p, 1), 10); // parte preenchida
  }
}
