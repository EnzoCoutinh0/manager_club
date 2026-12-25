# Modo Carreira

Jogo de futebol em que você é o treinador do clube ou um dos jogadores. Roda no navegador, sem instalar nada.

Você escolhe um clube, monta o time, treina, negocia, pega empréstimo e joga as partidas controlando os jogadores.

## Como rodar

```bash
git clone https://github.com/EnzoCoutinh0/manager_club.git
cd manager_club
node servidor.js
```

Depois abra `http://localhost:8000`. O servidor só precisa do [Node](https://nodejs.org) 18 ou mais novo, sem baixar nenhum pacote. Com o Python também funciona, com `python3 -m http.server 8000`, mas aí não dá para jogar contra um amigo. Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia a leitura dos arquivos de dados.

**Para jogar contra um amigo**, a outra pessoa abre no celular ou no computador dela o endereço que o servidor mostra como "No mesmo Wi-Fi", e os dois entram em *Contra um amigo*. No Windows, permita o Node em redes privadas quando o sistema perguntar. Para jogar cada um na sua casa, rode o mesmo comando num serviço de hospedagem que aceite Node: a porta vem da variável `PORT`.

## O que o jogo tem

**Mundo**

- 4.090 clubes em 306 ligas de 224 países e territórios, cada um com copa nacional.
- 75.027 jogadores reais em 3.147 clubes, com os elencos de 2026/27, e cerca de mil jogadores sem clube no mercado.
- 14.249 fotos reais, com autor e licença na ficha de cada jogador. Quem não tem foto livre ganha um retrato desenhado, com tom de pele, corte de cabelo, barba e a camisa do clube.
- A ficha conta a carreira real de mais de 34 mil jogadores: clubes, anos, partidas, gols e seleção. O que acontece no jogo entra na mesma lista.
- Foto e aparência de qualquer jogador podem ser trocadas na ficha dele: uma imagem sua, várias de uma vez pelo nome do arquivo, ou pele, cabelo, barba, faixa e formato do rosto no editor. As imagens ficam só no aparelho.
- Nome, lugares e ano de fundação reais dos estádios e clubes, e 3.066 treinadores reais, que são demitidos e trocam de clube ao longo da carreira.
- Torneios continentais com o formato e, na primeira temporada, os participantes reais: Liga dos Campeões, Liga Europa e Liga Conferência com fase de liga de 36 clubes, Libertadores e Sul-Americana com prévia, grupos e mata-mata em ida e volta, e as copas da Concacaf, da América Central, do Caribe, da África, da Ásia e da Oceania.
- A tabela da liga mostra durante o ano quem está indo para cada torneio continental e quem começa na fase prévia. As vagas de cada país saem da força dele no começo da temporada, e os campeões das copas entram na conta.
- Cada clube joga no esquema que combina com o elenco dele e tem um jeito próprio, que muda conforme a força do adversário.
- Sorteio das copas em uma cerimônia: o globo de vidro, as bolinhas de cada pote e o papel com o nome que vai para o grupo. Mostra os grupos, os oito adversários da fase de liga, o mata-mata, a Copa de 2030 e o campeonato entre amigos, e depois diz se o seu grupo é dos mais fortes.
- Recopa, Supercopa da UEFA, supercopas nacionais, Copa Intercontinental todo ano e Mundial de Clubes com 32 times em 2029 e 2033.
- Prorrogação e pênaltis, chave do mata-mata, artilheiros e galeria de campeões de cada copa.

**Carreira**

- Seis espaços para carreiras no aparelho, com cópia em arquivo. Quando os elencos do jogo mudam, as carreiras já começadas continuam com os clubes e os jogadores que tinham.
- Verba extra ao escolher o clube, do valor que você quiser. O teto da folha sobe junto.
- Contrato e salário do treinador, cursos, vagas em outros clubes e pedido de demissão.
- Metas na liga e nas copas, desafios, conquistas, recordes, prêmios do ano e sala de troféus.
- Entrevistas que mexem com o grupo, a diretoria e a torcida, e clássicos reais com peso maior.
- Cenas desenhadas com o seu elenco: a festa do título com o capitão levantando a taça e o técnico jogado para o alto, a apresentação do reforço, a chegada ao clube, a coletiva e o vestiário. A torcida do clube canta na festa, e um botão desliga o som.
- Com o 3D ligado, a coletiva e o vestiário também são em 3D: o treinador fala na mesa dos microfones, os jornalistas perguntam, e o elenco ouve sentado nos bancos e reage à conversa.
- Negociação frente a frente, em 3D: na compra, no contrato, na renovação, no pré-contrato e na venda você senta à mesa com o diretor do outro clube ou com o empresário e o jogador. Cada empresário tem um jeito e uma paciência. Ele pensa, sorri, fecha a cara, aperta a mão e assina, ou levanta e vai embora. O contrato tem papel no time, luvas, bônus por gol e multa rescisória, e o papel combinado é conferido a cada 10 jogos. O seu contrato com o presidente e as propostas do modo jogador usam a mesma sala. Em Opções dá para negociar só pelos números. Os empresários, diretores e presidentes são personagens inventados.
- Os rostos em 3D piscam, falam e mostram o que sentem: quem faz o gol sorri e grita, quem leva abaixa a cara, e o elenco reage à conversa no vestiário.
- Capa de jornal: estreia, goleada, virada, clássico, classificação, título e derrota dura viram a primeira página de um jornal inventado, com manchete, placar, chamadas e a foto do lance em 3D, nas cores do clube. A imagem pode ser salva como página ou em tela de celular, e todas ficam numa coleção. Vale para treinador, para jogador e nas Copas, com cara de jornal antigo até 1966.
- O estádio do seu clube em 3D, para girar, aproximar e olhar de cima, da rua, da arquibancada ou do campo, de dia ou em noite de jogo.
- Obras no estádio: ampliar um lado ou todos, cobertura, teto que fecha, telão, camarotes, luzes, fachada, cadeiras e gramado. Você vê como fica antes de pagar. Cada obra leva semanas e mexe na renda, no público, no apoio da torcida ou nas lesões.
- Estádio novo do zero, com seis tipos, tamanho, nome, cores e ritmo da obra. O clube paga uma entrada e parcelas, e dá para ver a construção inteira acelerada. Guindastes e andaimes aparecem também nas partidas. Na inauguração a casa enche, a torcida faz um mosaico com o nome do estádio e ele sai na capa do jornal.
- O nome do estádio pode ser vendido por alguns anos a marcas inventadas pelo jogo, e parte da torcida reclama. Os outros clubes do mundo também ampliam os estádios com o passar das temporadas.
- Pré-temporada: treinar em casa, jogar um torneio no país ou viajar para um no exterior, com cota, prêmio e o cansaço da viagem.
- Oito torcedores de cada clube comentam resultados, contratações, títulos, lesões e o preço do ingresso.
- Conversa com o time antes do jogo e no intervalo: acalmar, motivar ou cobrar. O efeito vale só naquela partida e depende do placar, do adversário e do momento do grupo.

**Tática e análise**

- Quadro tático com 20 formações prontas ou com o seu próprio esquema: arraste os jogadores no campo com o mouse, o dedo, o teclado ou o controle. Até 12 esquemas ficam guardados no aparelho.
- 29 funções, do goleiro líbero ao falso 9. Cada uma muda o lugar, as corridas e as decisões do jogador em campo, e combina mais ou menos com os atributos dele.
- Sete jeitos de jogar prontos, como posse de bola, contra-ataque e ferrolho, e nove instruções para quando o time tem a bola, está sem ela ou acabou de trocar.
- Planos A, B e C: três táticas prontas para trocar no meio do jogo com um toque.
- O auxiliar lê o seu time e o próximo rival, diz o que combina e sugere um jeito de jogar.
- Análise da partida, no intervalo e no fim: mapa de chutes com a chance de cada um, quem mandou em cada trecho, mapa de calor de cada jogador e a rede de passes do time.

**Crie o seu clube**

- Um clube seu numa liga de qualquer país, no lugar de um que já existe: nome, sigla, cores, estádio, ano de fundação, rival e nome do clássico.
- Escudo montado por peças: 12 formas, 19 desenhos, 89 símbolos, letras, estrelas e as cores de cada parte.
- Três uniformes desenhados por você, com 13 estilos, os modelos de camisas reais e a cor de cada peça. Três jogadores do elenco vestem tudo na hora, no estádio cheio com as suas cores.
- Elenco à escolha: ficar com o do clube que sai, montar com jogadores reais sem clube, só jovens, equilibrado ou de veteranos, com a força que você quiser.
- O clube criado também joga a partida rápida e a partida contra um amigo.
- Uniformes novos podem ser desenhados em qualquer temporada, para qualquer clube que você dirige.

**Carreira de jogador**

- Crie um jogador com nome, país, posição, altura, pé bom, aparência e número, escolha onde ele começa e controle só ele em campo: peça a bola, se posicione e cumpra os pedidos do técnico em cada partida.
- Vaga no time conquistada na confiança do técnico, com titulares, banco e jogos assistidos de fora. O grupo e a torcida também têm opinião sobre você.
- Treino da semana com foco e ritmo, evolução por atributo, lesões, conversas com o técnico, entrevistas, patrocínio e o que fazer com o dinheiro.
- Propostas de clubes que podem pagar, renovação, empréstimo, clube dos sonhos e janela de transferências em cada temporada.
- Convocação para a seleção, Copa do Mundo com o seu jogador, prêmios do ano e recordes.
- Despedida no fim da carreira e convites dos ex-clubes para voltar como treinador.

**Elenco**

- Treino, evolução, queda de rendimento, aposentadoria e promessas da base.
- Time sub-20 com liga própria, capitão e líderes, personalidade, entrosamento e treino em posição nova.
- Escalação automática que junta os onze mais fortes, cada um na posição dele. O titular machucado ou suspenso volta sozinho quando pode jogar.
- Número fixo na camisa de cada jogador, escolhido na contratação ou depois, na ficha dele. Se o número tem dono, os dois trocam.
- Departamento médico: diagnóstico, data de volta, tratamento no clube, na clínica ou com pressa, e quem corre mais risco de se machucar.
- Histórico de cada jogador por temporada e comparação de dois jogadores lado a lado.

**Mercado**

- Proposta, contraproposta, salário e multa rescisória, com troca de jogadores, bônus e parte da revenda.
- Empréstimo com opção de compra, empréstimo dos seus jogadores, favoritos e teto salarial.
- Pré-contrato nos últimos seis meses: quem está em fim de contrato acerta de graça com outro clube, e os seus também podem sair assim.
- Transfer ban, empréstimos em bancos e investimentos.
- Último dia da janela hora a hora, das 10h à meia-noite: propostas com prazo, clubes que baixam o preço, exames, negócios que caem na última hora e a chance de atravessar o acerto de outro clube. O plantão conta o que acontece no mundo, a luz da sala muda até a noite, e à meia-noite sai o balanço com a nota da torcida.

**Técnico**

- Antes de começar, crie o seu técnico: país, idade, rosto, 22 cortes de cabelo, barba, óculos, chapéu, 11 roupas e as cores de cada peça. Ele aparece à beira do campo nos jogos.
- Ou escolha um dos 765 técnicos reais, dos históricos aos atuais e aos das Copas, 746 deles com foto.
- O visual pode mudar no meio da carreira.

**Ultraliga**

- 50 times que fizeram história numa liga só, do Real Madrid de 1960 ao Paris Saint-Germain de 2025: Flamengo de 1981 e de 2019, Santos de Pelé, Real Madrid de Di Stéfano, Barcelona de Messi e muitos outros. Todos contra todos em 49 rodadas, para começar a carreira com o que você quiser.
- 1.033 jogadores reais, cada um com o clube e o ano dele, e mais 939 lendas sem clube para contratar. 1.638 têm foto.
- Uniformes, estádio, técnico, números e história de cada time na época dele.
- Copa Ultraliga, Supercopa, Libertadores ou Champions das Lendas e a decisão intercontinental.
- 270 finais que aconteceram de verdade entre esses clubes aparecem antes do jogo, da Copa do Rei de 1936 às decisões de 2026, e cada time vencido cola uma figurinha no álbum.
- Quem encerra a carreira volta garoto no ano seguinte.

**Copas do Mundo**

- As 23 edições de 1930 a 2026 e a de 2030, para dirigir qualquer seleção do primeiro jogo à final.
- 9.727 jogadores e técnicos convocados na vida real, 6.576 deles com foto, e os grupos, as datas, os estádios e os uniformes de cada edição.
- Regras da época ou as de hoje: pontos por vitória, jogos desempate, prorrogação, gol de ouro em 1998 e 2002, substituições, cartões e critérios de desempate mudam conforme o ano.
- Copa de 2030 com eliminatórias, sorteio dos grupos, convocação de 26 jogadores e 104 jogos nas sedes anunciadas.
- Copa dentro da carreira a cada quatro anos: as seleções convidam você conforme a sua reputação, ou você se oferece a uma delas. Dá para convocar os 26, dirigir a Copa na pausa das ligas e voltar ao clube, com lesões, cansaço e evolução dos convocados. Quem recusa acompanha os jogos.
- Cartaz próprio para cada edição, artilharia, seleção e prêmios da Copa, e a comparação com o que aconteceu de verdade.

**Partida rápida**

- Dois times de qualquer época num jogo só: os 50 da Ultraliga, as seleções de todas as Copas e os clubes de hoje. A busca aceita time, país, ano ou nome de jogador.
- 15 duelos prontos, como o Flamengo de 1981 contra o de 2019 e a final de 1970 de novo, e um sorteio de confrontos parelhos.
- O time da sua carreira também entra, com o elenco, os titulares, o esquema e o uniforme de agora.
- Você escolhe o lado que dirige, os titulares, o esquema, o jeito de jogar, o uniforme, o clima, o estádio, o que vale em caso de empate e se as forças são as reais ou iguais.
- Só os pênaltis: cinco cobranças para cada lado, com a lista de quem bateu. Na hora de defender, você escolhe o canto do goleiro.
- Dois jogadores no mesmo teclado, cada um com um time, com trocas e postura de cada lado no intervalo.
- Dois no mesmo celular: um tempo para cada um. No intervalo o aparelho troca de mão, e nos pênaltis cada um bate os seus.
- Treino dos controles: catorze lições curtas, do passe ao desarme, e depois ataque contra a defesa.

**Momentos históricos**

- 75 jogos para mudar a história, 57 de Copas e 18 de clubes. Você entra em campo no minuto em que tudo se decidiu: o Maracanazo em 1 a 1, o Sarriá em 2 a 2, os pênaltis de 1994, a final de 2022 em 2 a 0.
- O placar, os onze, as trocas, os cartões, os uniformes e as regras são os daquele dia. Você escolhe um dos lados, ou cada pessoa fica com um.
- Três objetivos para cada lado valem medalha de bronze, prata ou ouro.
- O placar do estádio muda com a época: madeira, lâmpadas, LED e o gráfico da televisão.
- Os jogos de todas as Copas também entram: do começo, do segundo tempo, da prorrogação, dos pênaltis ou logo depois de cada gol.
- No fim, uma capa de jornal conta a história que você escreveu, ao lado do que aconteceu na vida real.

**Draft de lendas**

- Um time montado craque por craque: você escolhe o esquema e o capitão, e cada vaga traz cinco opções de todas as épocas. Fica um, e os outros quatro vão embora.
- Entrosamento: quem joga perto se entende melhor quando veio do mesmo time, do mesmo clube em outra época ou do mesmo país. O técnico também conta, e o total muda a força de cada um.
- Mata-mata de quatro jogos, cada adversário mais forte que o anterior, das zebras das Copas às seleções campeãs do mundo. Quem você elimina entrega um dos três melhores jogadores.
- Todos os jogos podem ser jogados em campo, assistidos ou acompanhados por texto. O draft fica guardado no aparelho e continua de onde parou.

**Campeonato entre amigos**

- Até oito pessoas no mesmo aparelho, cada uma com o seu time: histórico, de Copa, de hoje ou o da carreira salva. O computador completa a tabela.
- Mata-mata de 4 a 32 times, pontos corridos de 4 a 20, com turno e returno se quiser, ou grupos com mata-mata. Os amigos ficam longe uns dos outros até o mais tarde possível.
- Nos jogos entre dois amigos dá para dividir o teclado, jogar um tempo cada um no mesmo celular ou, no mata-mata, decidir só nos pênaltis. Contra o computador, vale jogar, assistir ou simular.
- Classificação, chave, artilheiros com foto, disputa do 3º lugar, seis taças para escolher, festa do campeão, pódio e revanche.
- Fica guardado no aparelho: o campeonato continua de onde parou, e a galeria mostra os campeões e quantas taças cada pessoa tem.

**Treino de habilidades**

- Dez desafios em campo: chute nos alvos, falta, pênalti, passe, enfiada, cruzamento, drible, cara a cara, roubar a bola e goleiro.
- Três níveis, Iniciante, Profissional e Craque, com pontos, medalhas e recorde de cada desafio.
- Treine com um craque de qualquer época ou procure qualquer jogador do jogo pelo nome ou pelo time.
- Dentro das duas carreiras, o treino em campo faz o jogador evoluir nos atributos do desafio, com um prêmio por semana conforme a medalha.

**Contra um amigo**

- Cada um no seu aparelho, com o seu time: quem cria a sala escolhe as regras e joga em casa, quem entra aparece na lista e confirma.
- Placar, lances, intervalo, trocas, postura, pênaltis, notas e resultado iguais para os dois, e revanche no fim.
- Partida completa ou só os pênaltis. O time da sua carreira também pode jogar.
- Placar geral com cada pessoa: vitórias, empates, derrotas, gols e o último resultado, guardados no aparelho.
- Reações rápidas durante o jogo, como "Golaço!" e "Que defesa!". Quem não quiser ver desliga na pausa.
- Os comandos de quem entrou são julgados pelo que a pessoa via na tela dela, então a demora da internet não dá vantagem a ninguém.
- Se a internet de alguém cai, o jogo espera. Se a pessoa não volta ou sai, quem ficou termina a partida contra o computador.

**Partida**

- Partida jogável em 3D ou em pixel art, no teclado ou no celular, com jogadores de corpo inteiro em 48 movimentos, o uniforme real e número.
- Jogadores em 3D com ombro, cotovelo, cintura e joelho que dobram sem emenda, queixo, nariz e nuca, 22 cortes de cabelo com volume, o escudo do clube no peito e o nome e o número nas costas. O técnico e a imprensa vestem terno, colete, jaqueta, moletom, agasalho, polo ou sobretudo, com gravata, cachecol, crachá e boné.
- Câmera de TV em 3D, como numa transmissão: a grua desce do alto do estádio na apresentação dos times, a cabine acompanha o jogo, a festa do gol e o cartão são vistos de perto e o replay mostra outros ângulos. As opções trocam o 3D pelo pixel art, e aparelho lento volta para o pixel art sozinho.
- Times perfilados em 3D antes de clássico, final, jogo de seleção e da estreia do treinador: os dois times em fila ao lado da arbitragem, a câmera passando de rosto em rosto com o nome dos craques, a mão no peito ou o abraço na hora do hino e os capitães no cara ou coroa. Um toque pula e as opções desligam.
- Substituição como na TV: a placa do quarto árbitro com os dois números, o cumprimento na linha e o nome de quem sai e de quem entra. Quem você escolhe no menu entra quando a bola para.
- Entrega da taça em 3D: num pódio no meio do campo o capitão ergue a taça, que depois passa de mão em mão com o nome de cada um na tela, com medalhas, papel picado, fitas, fogos, fotógrafos e o técnico jogado para o alto. São oito desenhos próprios de taça, e um toque troca a câmera. Também vale para o acesso. Aparelho lento ou sem placa de vídeo fica com a cena em pixel art.
- Chegada ao clube em 3D: o reforço entra em campo entre os fotógrafos com o nome e o número nas costas, faz embaixadinhas, chuta a bola para a torcida, ergue o cachecol do clube e mostra a camisa ao lado do técnico. Trocar o número muda a camisa na hora. O treinador novo também é recebido, pela torcida e pelo elenco. Um toque passa para a próxima câmera.
- Capitães de verdade em mais de 1.100 clubes de hoje, em 523 seleções das Copas e nos 50 times da Ultraliga. A faixa com a letra C aparece no braço dos dois times e passa para outro jogador quando o capitão sai.
- Cada boneco se parece com o jogador: rosto, pele, altura, barba e 22 tipos de cabelo, lidos da foto dele. Quem mudou de visual aparece como era naquela Copa ou naquele time. A foto de quem você controla fica no canto da tela.
- Câmera com três distâncias: perto, normal ou longe. O replay do gol e a comemoração são vistos de perto.
- 36 comemorações de gol, do soco no ar de Pelé à dança de Vinícius Júnior, cada uma com quem ficou conhecido por ela. Dá para trocar a de qualquer jogador na ficha dele.
- Lei do ex: o pré-jogo mostra quem reencontra o antigo clube, e quem marca contra ele não comemora e levanta as mãos em respeito. O narrador, a imprensa e a torcida comentam. Ex-jogador aceita voltar com mais facilidade, e o mercado filtra quem já jogou no seu clube.
- Imagem em alta definição, que baixa sozinha em aparelho lento. Na pausa dá para escolher.
- Mais de 350 estádios famosos com desenho próprio em 3D, montado por fatos: quantos anéis, que cobertura, pista de atletismo, cor das cadeiras, telões, fachada e o bairro em volta, com mar, rio, morros, prédios ou casas. Os outros saem de regras pelo tamanho, pelo ano e pelo país. Os das Copas e os da Ultraliga mudam com a época. São tipos gerais desenhados pelo jogo: nenhum copia um prédio.
- A partida em 3D abre com a vista aérea do estádio, com nome, cidade, lugares, ano de abertura e recorde de público. Dá para pular ou desligar.
- Clássicos e finais têm festa da torcida: mosaico de cartões com o nome do clube, que vira o ano de fundação, bandeirão, fumaça nas cores do time, sinalizadores e papel picado que fica no gramado. Onde sinalizador não é costume, a festa é só de cartões.
- Estádio de teto que abre fecha quando chove ou neva, e o jogo é no seco. Final em campo neutro tem sede: a que já está marcada na vida real ou um estádio da região.
- Estádio com o tamanho do clube, torcida nas cores do time, árbitros, bancos, placas, dia e noite, e chuva, neve, vento e calor que mudam o ritmo do jogo.
- Passe, enfiada, cruzamento e saída do goleiro calculados pelo tempo da bola e pela corrida de cada jogador. O companheiro vai ao encontro da bola e o rival pode cortar.
- Os times abrem o jogo pelas pontas, viram a bola de lado e cruzam. A zaga recua, fecha o caminho do gol e se joga na frente do chute, e a bola sai em lateral, escanteio e tiro de meta. Troca pedida pelo banco espera a bola parar.
- Drible com corte, pedalada, caneta e lençol, tabela com o companheiro, e gol de cabeça, voleio, bicicleta, peixinho, cavadinha, olímpico ou entrando com a bola nos pés.
- Escanteio com a câmera atrás de quem bate: você leva o alvo pela área, dá a força e o efeito, e a bola vai aonde você escolheu. A defesa disputa pelo alto e o goleiro pode sair do gol.
- Árbitro de vídeo nas partidas: gol por impedimento, pênalti e cartão são revisados com o lance congelado em 3D, as duas linhas no gramado e a distância em centímetros. O árbitro vai ao monitor, os jogadores esperam e a torcida reage. As partidas têm VAR como na vida real (72 campeonatos, copas e Copas do Mundo de 2018 em diante), sempre ou nunca, à sua escolha.
- Câmera de cinema nas cenas de perto: o fundo sai de foco, o corpo faz sombra nele mesmo, a grama tem fios que balançam com o vento e os contornos ficam lisos. Vale na festa do gol, no cartão, no VAR, na falta e no pênalti, na entrada dos times, na entrega da taça, na coletiva, no vestiário, na negociação e na chegada ao clube. Em aparelho lento ela diminui e desliga sozinha.
- Falta para o gol e pênalti em 3D, com a câmera atrás de quem bate: estádio, torcida, barreira e goleiro de perto. Você move o alvo no gol, segura para dar força e puxa para o lado para o efeito. Na hora de defender, escolhe para onde o goleiro pula. Na pausa dá para voltar à câmera da TV.
- Câmera de primeira pessoa: jogue a partida pelos olhos do jogador que você controla, ou logo atrás dele, no estádio em 3D. A troca é pela tecla V, pelo botão do olho ou pelo menu de pausa. Quando a bola vai para um companheiro, a câmera voa até ele. As marcas no campo mostram quem vai receber o passe, onde a bola cai e a mira do chute, e as setas na borda dizem para que lado estão a bola e o gol. Vale na carreira, na carreira de jogador, no treino de habilidades e contra um amigo pela internet.
- Controle de videogame com vibração, mouse para olhar em volta na primeira pessoa e tela cheia nas partidas, pelo menu de pausa ou de configurações.
- Todos os menus funcionam sem mouse: com o direcional do controle, com lista e teclado na tela, ou com as setas do teclado.
- Na falta, a bola faz curva por cima da barreira ou passa por baixo dela. O goleiro sai no pé de quem chega na frente dele.
- O goleiro é seu quando está com a bola na mão, e o time joga sozinho se você parar de mexer.
- Batedores de falta, pênalti e escanteio, trocas programadas por minuto, notas, melhor em campo e replay dos gols.
- Vídeo do gol: o replay vira um arquivo de vídeo com o placar, o nome de quem marcou, a comemoração, a torcida e o narrador, deitado no computador e em pé no celular. Nada sai do aparelho, e os créditos dos sons vão no fim do vídeo.
- Transmissão como na TV: escalações com foto, número e técnico antes do apito inicial, quadros de gol, cartão, troca e lesão com o jogador, e intervalo com quem marcou, os números do jogo e os mais cansados.
- Dá para jogar, assistir no campo ou acompanhar só os lances.
- Som de estádio gravado de verdade: apito, chute, rede, trave e torcida. 26 clubes têm cantos gravados com a própria torcida: Flamengo, Vasco da Gama, Atlético-MG, Southampton, Brentford, Benfica, Cambuur, RB Leipzig, Aris, Copenhague, Viking, River Plate, Fenerbahçe, Belgrano, Chelsea, Feyenoord, Portland, Boca Juniors, Union Berlin, New York Red Bulls, Strasbourg, 1. FC Saarbrücken, Lech, Pumas UNAM, Toluca e Real Madrid. Nos outros toca a torcida do país ou da região.
- Narração em português, que vem desligada e tem dois níveis: só os lances ou completa. O narrador grita gol, diz o clube, quem marcou e quem deu o passe, conta defesas, faltas, cartões e trocas, chama o clássico pelo nome e fala o placar e o tempo de jogo. Na completa, uma comentarista fala depois dele sobre gols, defesas e o ritmo da partida. Ele sabe falar 38.425 nomes de jogadores e 4.211 clubes e seleções. As vozes são artificiais.
- Áudio seu na torcida de qualquer clube, na tela do clube. O arquivo fica só no aparelho.

**Uniformes**

- Desenhados como são na vida real, com camisa, calção e meia: 3.932 de 2026/27 e 24.949 de temporadas passadas, desde 1990.
- Se as duas camisas ficam parecidas em campo, o visitante entra com outra.
- Uniformes novos a cada temporada. O jogo olha o que o clube já vestiu, escolhe um entre 600 modelos reais e pinta com as cores dele. De vez em quando o clube relança um uniforme antigo.

## Controles

| Tecla | Ação |
|---|---|
| W A S D | Correr |
| Shift | Arrancada (segure ao passar para fazer tabela) |
| J | Passe (sem a bola: dar o bote) |
| I | Enfiada |
| L | Cruzamento ou lançamento |
| K | Chute, segure para dar força (sem a bola: carrinho) |
| Espaço | Drible (sem a bola: trocar de jogador) |
| V | Trocar a câmera: TV, primeira pessoa ou atrás do jogador |
| Q E | Virar a cabeça nas câmeras de dentro do campo |
| P | Pausar |

Na primeira pessoa e atrás do jogador, W vai para onde a câmera olha, A e D viram e S dá meia-volta. Um clique no campo liga o mouse: mexer nele vira a cabeça, o botão esquerdo chuta (segure para dar força), o direito passa e Esc pausa. No celular, arraste a tela para olhar em volta.

Também dá para jogar com controle de videogame, por fio ou Bluetooth. Aperte um botão dele durante a partida e ele já vale: A passa, B chuta, X cruza, Y enfia, LB dribla ou troca de jogador, RT corre, o direcional direito dribla ou vira a cabeça, View troca a câmera e Menu pausa. Nos controles de PlayStation, os botões das mesmas posições. No jogo de dois, cada um pode ter o seu.

Nos menus, o direcional anda de botão em botão, A escolhe, B volta, LB e RB trocam de aba, o direcional direito rola a página e Menu avança os dias. No teclado, as setas andam, Enter escolhe, Esc volta, e Q e E trocam de aba.

Na falta para o gol e no pênalti, W A S D ou o mouse movem o alvo. Segure K para dar força e, sem soltar, puxe A ou D para o efeito. Para o seu goleiro pular, A é a esquerda, D a direita e S o meio. Com a bola na mão do goleiro, aponte: J passa e K lança longe. No celular, os botões aparecem na tela.

Contra um amigo, as teclas de 1 a 8 mandam uma reação. No celular, toque no nome da outra pessoa e escolha.

Dois no mesmo teclado:

| Ação | Quem joga à esquerda | Quem joga à direita |
|---|---|---|
| Correr | W A S D | Setas |
| Arrancada | Shift | Enter |
| Passe ou bote | F | J |
| Chute (segure) ou carrinho | G | K |
| Cruzamento | H | L |
| Enfiada | T | I |
| Drible ou trocar de jogador | R | O |

## De onde vêm os jogadores

Os elencos foram montados com as páginas dos clubes e dos jogadores na Wikipédia em seis línguas e com a Wikidata. Nome, país, posição, nascimento, clube e empréstimo são reais sempre que a fonte informa.

O capitão de cada clube vem da página da liga dele na Wikipédia em inglês, e o de cada seleção, das páginas de convocados das Copas. Clube sem capitão na fonte entrega a faixa ao jogador com mais liderança.

Estes dados são do jogo, não da vida real:

- **Força e potencial** saem de uma fórmula própria, que usa carreira, jogos pela seleção, idade, nível da liga e o quanto a página do jogador é visitada.
- **Contrato, pé preferido e idade** são sorteados quando nenhuma fonte informa.
- **Clubes sem elenco nas fontes** recebem jogadores fictícios, sempre iguais para o mesmo clube.
- **Clubes sem treinador nas fontes** recebem um nome fictício. O nível de cada treinador também é do jogo.

## O que não está aqui

Este repositório só tem código e dados livres. Ficam de fora os escudos dos clubes, que são marcas registradas, e bases de jogadores de jogos comerciais. No lugar do escudo o jogo desenha um símbolo simples com as cores do clube.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `carreira.js` | Carreira de cada jogador: por onde passou, partidas e gols, e quem reencontra o antigo clube |
| `motor.js` | Regras: calendário, mercado, treino, finanças e simulação dos jogos |
| `tatica.js`, `tatica_telas.js` | Tática: esquemas próprios, funções, instruções, planos, o auxiliar e o técnico do outro time |
| `analise.js`, `analise_telas.js` | Análise da partida: chance de cada chute, domínio, calor e passes |
| `grupo.js` | Vestiário: personalidade, moral, conversas e quem força a saída |
| `vida.js` | Vida do treinador: contrato, vagas, metas, desafios, entrevistas, notas, prêmios e troca de técnicos |
| `classicos.js` | Clássicos reais de cada país |
| `jovens.js` | Time sub-20 e a liga dele |
| `negocios.js` | Empréstimos, trocas, bônus, revenda, favoritos e teto salarial |
| `pretemporada.js` | Convites, torneios amistosos e o treino antes da estreia |
| `medico.js` | Lesões, tratamento e risco de cada jogador |
| `precontrato.js` | Acertos de graça com quem está em fim de contrato |
| `mesa.js` | Regras da negociação: empresários, paciência, papel no time, luvas, bônus e multa rescisória |
| `arquibancada.js` | Torcedores de cada clube e o que eles comentam |
| `rotina_telas.js` | Telas da pré-temporada, do médico, dos pré-contratos e da torcida |
| `mesa_telas.js` | Telas da negociação frente a frente |
| `copas.js`, `copas_telas.js` | Formatos, sorteios e calendário das copas, e as telas delas |
| `mundial.js`, `mundial_telas.js` | Copas do Mundo: regras de cada época, tabela, chave, prêmios e as telas delas |
| `proxima.js` | Eliminatórias, sorteio e convocação da próxima Copa |
| `selecao.js`, `selecao_telas.js` | Seleção dentro da carreira: convites, candidatura, convocação e a Copa na pausa das ligas |
| `cartazes.js` | Cartazes desenhados para cada Copa |
| `tecnico.js`, `tecnico_telas.js` | Desenho dos treinadores, com rosto, cabelo e roupa, e a tela para criar o seu ou escolher um real |
| `ultra.js`, `ultra_telas.js` | Ultraliga: a liga dos times históricos, o mercado das lendas e as telas dela |
| `amistoso.js`, `amistoso_telas.js` | Partida rápida: junta num jogo só times de épocas diferentes, e as telas dela |
| `rede.js`, `rede_telas.js` | Partida contra um amigo: a troca de dados entre os dois aparelhos, a sala e as telas dela |
| `servidor.js`, `sala.js` | Servidor que entrega o jogo e liga os aparelhos, e o lado do navegador dessa ligação |
| `campo.js` | Partida jogável: física, passes, goleiros e inteligência dos times |
| `treino.js` | Lições do treino dos controles |
| `draft.js`, `draft_telas.js` | Draft de lendas: as opções de cada vaga, o entrosamento, os adversários e os prêmios, e as telas dele |
| `torneio.js`, `torneio_telas.js` | Campeonato entre amigos: sorteio, tabela, grupos, chave, desempate e artilheiros, e as telas dele |
| `skills.js`, `skills_telas.js` | Treino de habilidades: os dez desafios, pontos e medalhas, e as telas dele |
| `cobranca.js` | Falta, pênalti e escanteio com a câmera atrás de quem bate: alvo, força, efeito e canto do goleiro |
| `olhos.js` | Câmeras de dentro do campo: pelos olhos do jogador ou atrás dele, com o direcional, as marcas e as setas dessas câmeras |
| `controle.js`, `inteira.js` | Controle de videogame, com vibração, e tela cheia nas partidas, sem deixar a tela do aparelho apagar |
| `tv3.js` | Câmera da TV em 3D: a grua da apresentação, a cabine, a festa do gol, o replay, o cartão e a partida da tela inicial |
| `var3.js` | Árbitro de vídeo na tela: o lance congelado, as linhas de impedimento, o monitor e o painel da revisão |
| `taca3.js` | Entrega da taça em 3D: o pódio, as taças, as medalhas, o papel picado, os fogos, os movimentos e as câmeras |
| `sala3.js` | Coletiva e vestiário em 3D: a sala, o elenco, os jornalistas, as reações e as câmeras |
| `mesa3.js` | Sala de negociação em 3D: a mesa, as pessoas, os gestos, a assinatura e as câmeras |
| `ultimodia.js`, `ultimo_telas.js` | Último dia da janela: os negócios de cada hora, as oportunidades, a mesa, o plantão e o balanço |
| `jornal.js`, `jornal_telas.js` | Capa de jornal: o que vira notícia, a manchete, o desenho da página e a coleção |
| `momentos_lista.js` | Os 75 momentos históricos: o jogo, o minuto, o lance, o texto e os objetivos |
| `momentos.js`, `momentos_telas.js` | Momentos históricos: a partida montada no minuto certo, os objetivos, as medalhas e as telas, com o placar de cada época |
| `foto3.js` | Foto da capa em 3D: a pose de cada momento, o enquadramento e o recorte do jogador |
| `chega3.js` | Chegada do reforço e do treinador em 3D: a entrada, as embaixadinhas, o cachecol, a camisa e as câmeras |
| `fila3.js` | Times perfilados antes do jogo em 3D: a fila, os gestos, o cara ou coroa, a câmera e os nomes |
| `troca3.js` | Cena da substituição em 3D: a placa do quarto árbitro e o cumprimento na linha |
| `sorteio.js` | Cerimônia do sorteio: o globo de vidro, as bolinhas e o quadro dos grupos ou confrontos |
| `navega.js` | Menus sem mouse, com o controle de videogame ou as setas do teclado |
| `palco.js`, `visao.js`, `corpo3.js` | Imagem em 3D: a tela por cima do campo, o estádio com a torcida e a luz, e o corpo dos jogadores |
| `cinema.js` | Câmera de cinema das cenas de perto: foco e desfoque, sombra do corpo nele mesmo, fios de grama e brilho das luzes |
| `comemora.js` | Comemorações de gol e quem ficou conhecido por cada uma |
| `corpo.js` | Desenho dos jogadores: corpo, movimentos, uniforme e cabelo |
| `rosto.js` | Desenho do rosto: pele, olhos, cabelo e barba |
| `aparencia.js` | Aparência de cada jogador, fotos da pessoa e o editor |
| `cena.js` | Desenho do estádio: gramado, torcida, bancos, placas e clima |
| `arenas.js` | Ficha de cada estádio: planta, anéis, cobertura, fachada, cadeiras, bairro, sedes de campo neutro e estádios das Copas |
| `arena3.js`, `festa3.js` | Estádio em 3D montado pela ficha, com o bairro em volta, e a festa da torcida: mosaico, bandeirão, fumaça, sinalizadores e papel picado |
| `obras.js`, `obras_telas.js` | Obras e estádio novo: custo, prazo, parcelas, efeito em cada jogo, nome vendido e as telas |
| `obra3.js`, `maquete3.js` | A construção em 3D, da terra batida à arquibancada pronta, com guindastes e andaimes, e o estádio para girar |
| `jogar.js` | Câmera, replay, teclado e toque |
| `filme.js` | Vídeo do gol: junta os quadros e o som num arquivo MP4, com a cartela do fim |
| `som.js` | Som da partida: torcida, cantos e lances |
| `voz.js` | Narração: o que o narrador diz em cada lance e quando |
| `telas.js`, `vida_telas.js` | Telas do jogo |
| `uniformes.js` | Pintura e criação dos uniformes |
| `fundar.js`, `fundar_telas.js` | Clube criado por você: vaga na liga, elenco, uniformes desenhados, e as telas de criação |
| `jogador.js`, `jogador_telas.js`, `craque_telas.js` | Carreira de jogador: vaga no time, confiança do técnico, evolução, propostas e seleção, com as telas de criação e do dia a dia |
| `brasao.js`, `simbolos.json` | Escudo montado por peças, e o traço de cada símbolo |
| `elencos.js` | Jogadores fictícios para completar clubes |
| `jogadores_livres.json` | Jogadores reais |
| `fotos_livres.json`, `img/` | Fotos dos jogadores em folhas de 100 rostos |
| `caras.json` | Aparência lida das fotos das Copas e da Ultraliga, a de jogadores conhecidos sem foto e uma amostra por país |
| `creditos.json` | Autor, licença e arquivo original de cada foto |
| `mundo.json` | Países, ligas, clubes e cores |
| `clubes.json` | Estádio, lugares, treinador, fundação, capitão, tipo de bairro, ano de abertura, cidade e recorde de público de cada clube, na ordem de `mundo.json` |
| `kits.json` | Cores e estilo dos uniformes por temporada |
| `desenhos.json` | Onde está o desenho de cada uniforme nas folhas `img/u*.webp` |
| `creditos_uniformes.json` | Autor, licença e arquivo original de cada desenho |
| `tecnicos.json`, `creditos_tecnicos.json` | Técnicos reais, e autor, licença e arquivo original de cada retrato |
| `ultra.json`, `creditos_ultra.json` | Times históricos, lendas e finais entre os clubes, e autor, licença e arquivo original de cada foto |
| `sons.json`, `som/` | Gravações cortadas em trechos e juntas em pacotes MP3 |
| `creditos_sons.json` | Autor, licença e página original de cada gravação |
| `voz.json`, `som/voz/` | Narração: frases em pacotes MP3, clubes e nomes em pacotes Opus (`o*.opus`, cada gravação é uma fila de pacotes de 60 ms), e onde cada um está |
| `voz2.json`, `som/voz/r*.mp3` | Reserva em MP3 com os nomes das ligas mais famosas, usada quando o navegador não abre Opus |
| `copas.json` | Elencos, técnicos, jogos, escalações, gols, trocas, cartões, estádios e cores das Copas do Mundo |
| `carreiras.json` | Clubes, anos, partidas de liga e gols de mais de 34 mil jogadores, em ordem dos jogadores de `jogadores_livres.json` |
| `creditos_copas.json` | Autor, licença e arquivo original das fotos das Copas, nas folhas `img/fc*.webp` |
| `creditos_kits.json` | Autor, licença e arquivo original dos uniformes das seleções, nas folhas `img/un*.webp` |
| `bandeiras.json` | Bandeiras |

Os créditos e as licenças estão em [CREDITOS.md](CREDITOS.md).
