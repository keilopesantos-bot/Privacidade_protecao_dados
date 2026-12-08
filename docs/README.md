# PrivaGuard – Fuga da Rede

Jogo em **HTML5 + Phaser v4** (Desktop e Mobile) para a unidade curricular de Sistemas Multimédia
(Engenharia da Computação Gráfica e Multimédia – IPVC).

**Tema:** Privacidade, identidade digital e proteção de dados.

Autora: Keila de Pina Lopes dos Santos (n.º 34668)
Tema: j Privacidade, identidade digital e proteção de dados
Repositório: https://github.com/keilopesantos-bot/Privacidade_protecao_dados.git

## Como se joga
O jogador controla o **Guardião**. Cada serviço online (Loja online, App de saúde) pede alguns dados pessoais:
1. Ler o pedido e a chave do serviço (ex.: K=3) no topo do ecrã.

2. Apanhar só os dados pedidos (passar por cima deles).

3. Levá-los ao Encriptador e ficar 2 segundos: os dados passam a ### e ficam cifrados com a chave do serviço (automaticamente).

4. Entregá-los na zona Entregar. O serviço decifra cada dado e só o aceita se o resultado for o valor original; dados a mais não são aceites.

5. Apanhou um dado a mais? Carregar na tecla X para o apagar.

6. Fugir dos Trackers, que roubam os dados que estejam sem cifrar.

7. Apanhar os power-ups que aparecem no mapa:
VPN: durante 5 s os trackers deixam de ver e de roubar o Guardião.
Firewall: os trackers ficam congelados durante 4 s.

Entregas seguidas sem erros aumentam o combo (até ×4). Cada erro enche a barra de Exposição; aos 100 % o jogo acaba. Há 2 níveis: Loja online (3 pedidos, 2 trackers) e App de saúde (5 pedidos, 3 trackers mais rápidos, dados sensíveis e uma chave diferente em cada pedido).

## Conceitos técnicos do tema
1. Minimização de dados (RGPD, art. 5.º, n.º 1, alínea c): o serviço só deve receber os dados necessários. Cada pedido sorteia a lista exata de dados de que precisa; dados a mais são penalizados na entrega (−50 pontos, +10 % de exposição) e podem ser apagados antes com a tecla X (ServiceRequest.js, GameScene.atualizarEntrega, tecla X em GameScene.update).
2. Encriptação: implementação própria da cifra de César (cifra simétrica) em js/classes/Cifra.js. O Encriptador cifra o valor real de cada dado com a chave do serviço (ex.: K=3: ana@mail.pt → dqd@pdlo.sw); o serviço decifra com a sua chave e só aceita o dado se o resultado coincidir com o original. Os Trackers só roubam dados em claro (DataItem.cifrar, GameScene.atualizarEncriptador, GameScene.atualizarEntrega). A cifra de César é muito fraca (poucas chaves); serve aqui para demonstrar o conceito de chave.

## Como executar
O jogo tem de ser servido por um servidor web (não abre com duplo clique no `index.html`).
- **XAMPP:** colocar a pasta em `C:\xampp\htdocs\...`, iniciar o Apache e abrir `http://localhost/.../Privacidade_protecao_dados/`.
- Ou, com Python: `python -m http.server 8000` dentro da pasta e abrir `http://localhost:8000`.

## Estrutura
```
index.html              página que carrega o Phaser e o jogo
lib/phaser.min.js       Phaser v4 (fornecido pelo professor)
js/main.js              configuração do Phaser
js/config.js            constantes e configuração dos níveis e dos power-ups
js/utils.js             funções auxiliares (botões, tempo, recorde)
js/scenes/              Boot (pré-carregamento), Menu, Instruções, Jogo, GameOver
js/classes/             Player, Tracker, DataItem, Station, ServiceRequest, ScoreManager, HUD, Cifra
assets/img, audio       gráficos e sons originais
tools/gerar_assets.py   script (Python + Pillow) que gera os gráficos e os sons
docs/                   diário de desenvolvimento e relatório final
```

## Créditos
- Framework [Phaser](https://phaser.io) v4 (MIT).
- Gráficos e sons originais, gerados pelo script `tools/gerar_assets.py`.
