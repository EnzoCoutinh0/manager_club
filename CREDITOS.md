# Créditos e licenças

| O que | De onde vem | Licença |
|---|---|---|
| Desenhos dos uniformes (`img/u*.webp`) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Football_kits), 1.282 autores | A de cada desenho (CC0, domínio público, CC BY e CC BY-SA), listada em `creditos_uniformes.json` |
| Quem vestiu o quê e cores (`kits.json`, `desenhos.json`) | Wikipédia em [inglês](https://en.wikipedia.org/), português, espanhol, francês, alemão, turco, russo, árabe e chinês, páginas dos clubes, das temporadas e dos jogos | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Jogadores (`jogadores_livres.json`) | Wikipédia em [inglês](https://en.wikipedia.org/), [português](https://pt.wikipedia.org/), [espanhol](https://es.wikipedia.org/), [francês](https://fr.wikipedia.org/), [alemão](https://de.wikipedia.org/) e [turco](https://tr.wikipedia.org/), páginas dos clubes e dos jogadores, e [Wikidata](https://www.wikidata.org/) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (Wikidata: [CC0](https://creativecommons.org/publicdomain/zero/1.0/)) |
| Fotos dos jogadores (`img/fot*.webp`) | [Wikimedia Commons](https://commons.wikimedia.org/) | A de cada foto, listada em `creditos.json` |
| Bandeiras (`bandeiras.json`) | [country-flag-icons](https://www.npmjs.com/package/country-flag-icons) | [MIT](licencas/country-flag-icons.txt) |
| Fonte Archivo | [Google Fonts](https://fonts.google.com/specimen/Archivo) | [SIL Open Font License 1.1](https://openfontlicense.org/) |

## Fotos

As fotos foram recortadas no rosto e reduzidas. Autor, licença e arquivo original de cada uma estão em `creditos.json` e aparecem na ficha do jogador e na tela Créditos do jogo. O recorte de uma foto CC BY-SA continua com a licença dela.

Essas licenças tratam do direito do fotógrafo. A imagem de cada jogador continua sendo dele. O jogo usa as fotos só para identificar quem é quem, sem fins comerciais. Quem quiser vender o jogo precisa da autorização dos jogadores.

Em `creditos.json`, a posição na lista é a posição da foto nas folhas, da esquerda para a direita e de cima para baixo, com 100 fotos por folha. `f` é o arquivo no Commons, `a` aponta para o autor em `au` e `l` aponta para a licença em `li`.

## Uniformes

Cada uniforme junta até cinco desenhos do Commons: duas mangas, corpo, calção e meias. O jogo tirou o contorno, reduziu as cores e montou tudo em folhas. Tocar em um uniforme na tela do clube mostra quem desenhou, com o link do arquivo original.

Os uniformes das próximas temporadas são adaptações: o jogo pinta um desenho real com as cores de outro clube. Eles seguem a licença do desenho de origem, e as folhas com algum desenho CC BY-SA seguem a CC BY-SA 4.0.

Em `creditos_uniformes.json`, cada item de `ar` é `nome|peças|autor|licença`, com os números na base 36. As peças são a soma de 1 (manga esquerda), 2 (corpo), 4 (manga direita), 8 (calção) e 16 (meias), e o arquivo original se chama `Kit_body_nome.png` e assim por diante. As listas `c` (folhas `uc`), `h` (`uh`) e `m` (`um`) dizem, para cada posição (da esquerda para a direita e de cima para baixo, 400 por folha), quais itens foram usados.

Os desenhos mostram uniformes de clubes e marcas reais, que continuam sendo dos donos. Aparecem só para identificar cada time.

## Dados

As cores dos uniformes foram lidas dos próprios desenhos. Os dados dos jogadores foram combinados entre as línguas e receberam força, potencial e valores calculados pelo jogo. `kits.json`, `desenhos.json` e `jogadores_livres.json` seguem a licença da fonte, CC BY-SA 4.0.

Nomes de clubes, ligas e bancos aparecem só como referência. O projeto não tem ligação com eles, e as condições dos bancos no jogo são inventadas.
