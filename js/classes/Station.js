// ============================================================
// Station – estação fixa no mapa (Encriptador ou Zona de entrega).
// ============================================================

export default class Station {
  constructor(cena, x, y, textura, titulo, corTexto) {
    this.sprite = cena.physics.add.staticImage(x, y, textura).setDepth(2);
    this.titulo = cena.add.text(x, y - 8, titulo, {
      fontFamily: 'Arial', fontSize: '16px', fontStyle: 'bold', color: corTexto, align: 'center',
    }).setOrigin(0.5).setDepth(3);
    this.barra = cena.add.graphics().setDepth(3);
    this.x = x; this.y = y;
  }

  // Mostra uma barra de progresso (0 a 1) por baixo do título
  mostrarProgresso(p) {
    this.barra.clear();
    if (p <= 0) return;
    this.barra.fillStyle(0x0B1026, 1).fillRect(this.x - 50, this.y + 14, 100, 10);
    this.barra.fillStyle(0x00E5FF, 1).fillRect(this.x - 50, this.y + 14, 100 * Math.min(p, 1), 10);
  }
}
