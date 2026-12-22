# Modo Carreira

Jogo de futebol em que você é o treinador. Roda no navegador, sem instalar nada.

Você escolhe um clube, monta o time, treina, negocia, pega empréstimo e joga as partidas controlando os jogadores.

## Como rodar

```bash
git clone https://github.com/EnzoCoutinh0/manager_club.git
cd manager_club
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`. Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia a leitura dos arquivos de dados.

## O que o jogo tem

- 2.376 clubes em 184 ligas de cerca de 100 países, cada um com copa nacional.
- Torneios continentais com o formato e, na primeira temporada, os participantes reais: Liga dos Campeões, Liga Europa e Liga Conferência com fase de liga de 36 clubes, Libertadores e Sul-Americana com prévia, grupos e mata-mata em ida e volta, e as copas da Concacaf, da África e da Ásia.
- Recopa, Supercopa da UEFA, supercopas nacionais, Copa Intercontinental todo ano e Mundial de Clubes com 32 times em 2029 e 2033.
- Prorrogação e pênaltis, chave do mata-mata, artilheiros e galeria de campeões de cada copa.
- 57.918 jogadores reais em 2.104 clubes, com os elencos de 2026/27, e cerca de mil jogadores sem clube no mercado.
- 11.980 fotos reais, com autor e licença na ficha de cada jogador.
- Calendário que avança dia a dia até o próximo jogo.
- Treino, evolução, queda de rendimento, aposentadoria e promessas da base.
- Negociação de jogadores com proposta, contraproposta, salário e multa rescisória.
- Transfer ban, empréstimos em bancos e investimentos.
- Partida jogável em pixel art, no teclado ou no celular.
- Som de estádio gravado de verdade: apito, chute, rede, trave e torcida. 26 clubes têm cantos gravados com a própria torcida: Flamengo, Vasco da Gama, Atlético-MG, Southampton, Brentford, Benfica, Cambuur, RB Leipzig, Aris, Copenhague, Viking, River Plate, Fenerbahçe, Belgrano, Chelsea, Feyenoord, Portland, Boca Juniors, Union Berlin, New York Red Bulls, Strasbourg, 1. FC Saarbrücken, Lech, Pumas UNAM, Toluca e Real Madrid. Nos outros toca a torcida do país ou da região.
- Áudio seu na torcida de qualquer clube, na tela do clube. O arquivo fica só no aparelho.
- Uniformes desenhados como são na vida real, com camisa, calção e meia: 3.932 de 2026/27 e 25.162 de temporadas passadas, desde 1990.
- Uniformes novos a cada temporada. O jogo olha o que o clube já vestiu, escolhe um entre 600 modelos reais e pinta com as cores dele. De vez em quando o clube relança um uniforme antigo.
- Salvamento automático no aparelho.

## Controles

| Tecla | Ação |
|---|---|
| W A S D | Correr |
| Shift | Arrancada |
| J | Passe (sem a bola: dar o bote) |
| I | Enfiada |
| L | Cruzamento ou lançamento |
| K | Chute, segure para dar força (sem a bola: carrinho) |
| Espaço | Trocar de jogador |
| P | Pausar |

## De onde vêm os jogadores

Os elencos foram montados com as páginas dos clubes e dos jogadores na Wikipédia em seis línguas e com a Wikidata. Nome, país, posição, nascimento, clube e empréstimo são reais sempre que a fonte informa.

Estes dados são do jogo, não da vida real:

- **Força e potencial** saem de uma fórmula própria, que usa carreira, jogos pela seleção, idade, nível da liga e o quanto a página do jogador é visitada.
- **Contrato, pé preferido e idade** são sorteados quando nenhuma fonte informa.
- **Clubes sem elenco nas fontes** recebem jogadores fictícios, sempre iguais para o mesmo clube.

## O que não está aqui

Este repositório só tem código e dados livres. Ficam de fora os escudos dos clubes, que são marcas registradas, e bases de jogadores de jogos comerciais. No lugar do escudo o jogo desenha um símbolo simples com as cores do clube.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `motor.js` | Regras: calendário, mercado, treino, finanças e simulação dos jogos |
| `grupo.js` | Vestiário: personalidade, moral, conversas e quem força a saída |
| `copas.js`, `copas_telas.js` | Formatos, sorteios e calendário das copas, e as telas delas |
| `campo.js` | Partida jogável: física, passes, goleiros e inteligência dos times |
| `jogar.js` | Desenho da partida, teclado e toque |
| `som.js` | Som da partida: torcida, cantos e lances |
| `telas.js` | Telas do jogo |
| `uniformes.js` | Pintura e criação dos uniformes |
| `elencos.js` | Jogadores fictícios para completar clubes |
| `jogadores_livres.json` | Jogadores reais |
| `fotos_livres.json`, `img/` | Fotos dos jogadores em folhas de 100 rostos |
| `creditos.json` | Autor, licença e arquivo original de cada foto |
| `mundo.json` | Países, ligas, clubes e cores |
| `kits.json` | Cores e estilo dos uniformes por temporada |
| `desenhos.json` | Onde está o desenho de cada uniforme nas folhas `img/u*.webp` |
| `creditos_uniformes.json` | Autor, licença e arquivo original de cada desenho |
| `sons.json`, `som/` | Gravações cortadas em trechos e juntas em pacotes MP3 |
| `creditos_sons.json` | Autor, licença e página original de cada gravação |
| `bandeiras.json` | Bandeiras |

Os créditos e as licenças estão em [CREDITOS.md](CREDITOS.md).
