# – Diário de desenvolvimento

# Sessão	O que fiz	Problemas e soluções com IA / decisões minhas

# Sessão 1 
1. 	Preparei a estrutura do projeto em Phaser 4, as cenas, as classes e o funcionamento do primeiro nível. 
2. Também foram criados gráficos e sons por script.	
3. Usei nomes de teclas que não existiam, por isso corrigi-os para left/right/up/down, devolvidos por createCursorKeys(). 
4. Para evitar dados sobrepostos, passei a verificar a distância nos eixos x e y.	
5. O Claude ajudou a criar a base do código e os recursos. Eu testei o jogo e indiquei os erros.


# Sessão 2- 24 nov
1. Implementei a cifra de César em Cifra.js, a apresentação ### dos dados cifrados, a chave por pedido, a tecla X para apagar dados a mais e a mochila no HUD. 

2. Também reduzi as áreas de deteção dos Trackers.	Os cliques nos botões moviam o Guardião, os botões ficavam tapados e a mensagem aparecia fora do ecrã. Usei hitTestPointer, reposicionei os botões e apliquei Clamp.

3. Pedi a implementação da cifra e os ajustes após o feedback do professor. 

4. Depois testei tudo no navegador.


# Sessão 3- 3 dez
1. Adicionei um ecrã de preparação antes de cada nível, com o botão COMEÇAR, e atualizei as instruções. 
2. Os Trackers ficam parados durante 2 segundos.	
3. O nível começava sem aviso. Resolvi isso com o ecrã de preparação.	
4. A ideia surgiu depois de eu testar o segundo nível.


# Sessão 4-  6 dez	
1. Retirei os botões −/+ e a estação APAGAR. 
2. O Encriptador passou a usar a chave do serviço e a tecla X permite apagar dados a mais. 
3. Também organizei os commits e a documentação.	
4. O navegador mostrava uma versão antiga. 
5. Confirmei o ficheiro servido pelo Apache, na pasta htdocs, e a data da última alteração.	
6. Decidi simplificar depois de perceber, nos testes, que escolher a chave K=3 era confuso.

# Sessão 5-  7  dez
1. Acrescentei os power-ups VPN (os trackers deixam de ver e de roubar o Guardião durante 5 s) e Firewall (congela os trackers durante 4 s). 

2. Atualizei o README, escrevi o relatório final e preparei o vídeo promocional.

3. Com a VPN ativa os trackers deixavam de perseguir, mas ainda roubavam se tocassem no Guardião. Passei a ignorar o contacto enquanto a VPN está ativa (escondidoAte).

4. Os power-ups prometidos na fase 1 e testei os dois efeitos. 

5. O vídeo foi gravado para  simular o jogo, com  o rato e o teclado, e depois editado em cortes.

# Contributos da IA (Claude)

1. Corrigiu a mecânica que me confundia: o Encriptador passou a usar a chave do serviço automaticamente (sem K manual, sem botão de apagar). 
2. Agora apaga um dado a mais com a tecla X.

3. Fase 1: VPN (os trackers deixam de ver o jogador durante 5 s) e Firewall (congela-os durante 4 s).

4. Me ajudou com as alterações que  não apareciam porque os ficheiros em C:\xampp\htdocs nunca tinham sido substituídos/lugar errado. 

5. A ia me ajudou com um comando do PowerShell que colei no terminal do VS Code. Depois disso confirmei que funcionava sem erros.

