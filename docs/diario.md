 – Diário de desenvolvimento

# Sessão	O que fiz	Problemas e solução	IA / decisões minhas
# Sessão 1 
1. 22 nov	Preparei a estrutura do projeto em Phaser 4, as cenas, as classes e o funcionamento do primeiro nível. 
2. Também foram criados gráficos e sons por script.	
3. Usei nomes de teclas que não existiam, por isso corrigi-os para left/right/up/down, devolvidos por createCursorKeys(). 
4. Para evitar dados sobrepostos, passei a verificar a distância nos eixos x e y.	
5. O Claude ajudou a criar a base do código e os recursos. Eu testei o jogo e indiquei os erros.


# Sessão 2 
24 nov	Implementei a cifra de César em Cifra.js, a apresentação ### dos dados cifrados, a chave por pedido, a tecla X para apagar dados a mais e a mochila no HUD. Também reduzi as áreas de deteção dos Trackers.	Os cliques nos botões moviam o Guardião, os botões ficavam tapados e a mensagem aparecia fora do ecrã. Usei hitTestPointer, reposicionei os botões e apliquei Clamp.	Pedi a implementação da cifra e os ajustes após o feedback do professor. Depois testei tudo no navegador.


# Sessão 3 
1. 3 dez	Adicionei um ecrã de preparação antes de cada nível, com o botão COMEÇAR, e atualizei as instruções. 
2. Os Trackers ficam parados durante 2 segundos.	
3. O nível começava sem aviso. Resolvi isso com o ecrã de preparação.	
4. A ideia surgiu depois de eu testar o segundo nível.


# Sessão 4 
1. 6 dez	Retirei os botões −/+ e a estação APAGAR. 
2. O Encriptador passou a usar a chave do serviço e a tecla X permite apagar dados a mais. 
3. Também organizei os commits e a documentação.	
4. O navegador mostrava uma versão antiga. 
5. Confirmei o ficheiro servido pelo Apache, na pasta htdocs, e a data da última alteração.	
6. Decidi simplificar depois de perceber, nos testes, que escolher a chave K=3 era confuso.
