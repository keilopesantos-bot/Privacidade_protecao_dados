# PrivaGuard – Fuga da Rede

Jogo em **HTML5 + Phaser v4** (Desktop e Mobile) para a unidade curricular de Sistemas Multimédia
(Engenharia da Computação Gráfica e Multimédia – IPVC).

**Tema:** Privacidade, identidade digital e proteção de dados.

## Como se joga
O jogador controla o **Guardião**. Cada serviço online (Loja online, App de saúde) pede alguns dados pessoais:
1. Ler o **pedido** no topo do ecrã.
2. Apanhar **só** os dados pedidos.
3. Levá-los ao **Encriptador** (ficar 2 segundos) para os cifrar.
4. Entregá-los na zona **Entregar**.
5. Fugir dos **Trackers**, que roubam os dados que estejam sem cifrar.

Entregas seguidas sem erros aumentam o **combo**. Cada erro enche a barra de **Exposição**; aos 100 % o jogo acaba.
Controlos: setas ou WASD, ou rato/toque (o Guardião vai para onde clicas).

## Conceitos técnicos do tema
1. **Minimização de dados (RGPD):** o serviço só deve receber os dados necessários. Dados a mais são penalizados (`ServiceRequest.js`, `GameScene.atualizarEntrega`).
2. **Encriptação:** os dados têm de ser cifrados (cifra de César) antes de serem entregues; os Trackers só roubam dados em claro (`utils.js`, `DataItem.js`, `GameScene.atualizarEncriptador`).

## Como executar
O jogo tem de ser servido por um servidor web (não abre com duplo clique no `index.html`).
- **XAMPP:** colocar a pasta em `C:\xampp\htdocs\...`, iniciar o Apache e abrir `http://localhost/.../Privacidade_protecao_dados/`.
- Ou, com Python: `python -m http.server 8000` dentro da pasta e abrir `http://localhost:8000`.

## Estrutura
```
index.html            página que carrega o Phaser e o jogo
lib/phaser.min.js     Phaser v4
js/main.js            configuração do Phaser
js/config.js          constantes e configuração dos níveis
js/utils.js           funções auxiliares (cifra, botões, recorde)
js/scenes/            Boot (pré-carregamento), Menu, Instruções, Jogo, GameOver
js/classes/           Player, Tracker, DataItem, Station, ServiceRequest, ScoreManager, HUD
assets/img, audio     gráficos e sons originais
tools/gerar_assets.py script que gera os gráficos e sons
docs/diario.md        diário de desenvolvimento
```

## Créditos
- Framework [Phaser](https://phaser.io) v4 (MIT).
- Gráficos e sons originais, gerados pelo script `tools/gerar_assets.py`.
