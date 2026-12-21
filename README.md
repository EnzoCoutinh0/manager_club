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

- 2.376 clubes em 184 ligas de cerca de 100 países, com copas nacionais e torneios continentais.
- Calendário que avança dia a dia até o próximo jogo.
- Treino, evolução, queda de rendimento, aposentadoria e promessas da base.
- Negociação de jogadores com proposta, contraproposta, salário e multa rescisória.
- Transfer ban, empréstimos em bancos e investimentos.
- Partida jogável em pixel art, no teclado ou no celular.
- Uniformes com as cores de 2026/27. Nas temporadas seguintes o jogo cria modelos novos a partir do histórico de cada clube.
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

## O que não está aqui

Este repositório só tem código e dados livres. Ficam de fora os escudos dos clubes, que são marcas registradas, e bases de jogadores de jogos comerciais.

Sem esses arquivos o jogo desenha um escudo simples com as cores do clube e cria elencos fictícios, sempre iguais para o mesmo clube.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `motor.js` | Regras: calendário, mercado, treino, finanças e simulação dos jogos |
| `campo.js` | Partida jogável: física, passes, goleiros e inteligência dos times |
| `jogar.js` | Desenho da partida, teclado, toque e som |
| `telas.js` | Telas do jogo |
| `uniformes.js` | Desenho e criação dos uniformes |
| `elencos.js` | Elencos fictícios |
| `mundo.json` | Países, ligas, clubes e cores |
| `kits.json` | Cores dos uniformes por temporada |
| `bandeiras.json` | Bandeiras |

Os créditos e as licenças estão em [CREDITOS.md](CREDITOS.md).
