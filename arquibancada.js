// Arquibancada: um grupo fixo de torcedores inventados comenta jogos, contratações, vendas e lesões do seu clube.
'use strict';
const ARQUIBANCADA = x => {
const {R,ri,pick,clamp,hash,idade,dm,art,semAbs}=x, G=()=>x.G, meu=()=>x.meu(), P=i=>x.G.P[i], C=i=>x.G.C[i];
// jeito de cada um: o otimista, c corneteiro, n faz contas, s saudosista, h piadista, f vai com a família
const TIPOS='ocnshf', ROT={o:['acredita até o fim','nunca perde a fé'],c:['corneta de plantão','reclama até de vitória'],n:['faz as contas da tabela','anota tudo num caderno'],s:['torce há mais de 50 anos','viu os times antigos'],h:['conta as piadas do setor','ri para não chorar'],f:['leva a família toda','não perde um jogo em casa']};
// nome e se é mulher (1), por idioma do país
const L=s=>s.split(',').map(n=>n[0]==='*'?[n.slice(1),1]:[n,0]);
const NOMES={pt:L('*Dona Neide,Seu Osvaldo,Marquinhos,*Carol,Tião,*Bia,Juninho,*Vó Lurdes,Renan,*Tia Cida,Nando,*Duda,Zeca,*Michele,Cláudio,*Vanessa,Betinho,*Socorro,Seu Antenor,*Jaque'),PT:L('Zé Manel,*Dona Fátima,Tó,*Rita,Avô Artur,*Inês,Quim,*Graça,Nuno,*Lurdes'),es:L('Paco,*Lupe,Manolo,*Carmen,Nacho,*Marta,Beto,*Pilar,Quique,*Rosa,Chema,*Abuela Inés'),en:L('Dave,*Margaret,Big Tom,*Lucy,Gary,*Beth,Old Pete,*Katie,Ron,*Jean,Stu,*Maggie'),it:L('Gino,*Carla,Beppe,*Nonna Rosa,Luca,*Giulia,Franco,*Silvia,Mimmo,*Teresa'),de:L('Uwe,*Heike,Klaus,*Sabine,Jürgen,*Lena,Opa Karl,*Anke,Dieter,*Steffi'),fr:L('Jean-Luc,*Monique,Thierry,*Amélie,Papi Robert,*Chloé,Gérard,*Sylvie,Momo,*Odile')};
const LINGUA={BR:'pt',PT:'PT',ES:'es',AR:'es',UY:'es',PY:'es',PY1:'es',CL:'es',CO:'es',PE:'es',EC:'es',BO:'es',VE:'es',MX:'es',CR:'es',HN:'es',SV:'es',GT:'es',PA:'es',NI:'es','GB-ENG':'en','GB-SCT':'en','GB-WLS':'en','GB-NIR':'en',IE:'en',US:'en',AU:'en',NZ:'en',CA:'en',IT:'it',DE:'de',AT:'de',CH:'de',FR:'fr',BE:'fr'};

// ---------- falas ----------
// [situação (com * só em jogo de liga), quem pode dizer (vazio = qualquer um), texto]. {j} jogador, {or} {dr} adversário, {t} você, {g} e {s} gols, {n} número, {v} dinheiro, {a} idade, {oa} concorda com quem fala
const F=`v*|o|Três pontos e cabeça no próximo. Esse ano vai.
v|o|Vim rouc{oa} e volto mais rouc{oa} ainda. Que vitória!
v|o|Eu falei que dava. Confiem no time.
v|o|Já posso sonhar? Já estou sonhando.
v|o|Time que corre até o fim merece esse placar.
v|c|Ganhou, mas eu vi muita coisa errada. Não me enganam.
v|c|Venceu e mesmo assim eu sofri. Precisava disso, {t}?
v|c|Hoje passa. Quero ver contra time grande.
v|c|Ganhou {dr} e já querem estátua. Calma.
v|c|Vou elogiar só porque hoje acordei de bom humor.
v*|n|Já são {pt} pontos em {jg} jogos. Está anotado.
v*|n|{g} a {s}. Mais três pontos na coluna certa.
v|n|Nota do {j} no meu caderno: altíssima.
v|n|Gastei a caneta inteira de tanto anotar coisa boa.
v|s|Me lembrou aqueles times que jogavam por música.
v|s|Vitória assim eu guardo o ingresso.
v|s|Cheguei cedo, vi o aquecimento e já sabia.
v|s|Meu pai ia gostar de ver esse jogo.
v|h|Meu chefe torce para {or}. Amanhã chego cedo no trabalho.
v|h|O vizinho reclamou do grito. Como ele torce para {or}, não conta.
v|h|Prometi parar de roer unha se ganhasse. Menti.
v|h|No segundo tempo dei folga para o coração. Ele agradeceu.
v|f|Minha filha pediu a camisa do {j}. Hoje não tem como negar.
v|f|Fomos em sete no mesmo carro. Voltamos cantando.
v|f|O mais novo dormiu com a camisa do time. Hoje eu não lavo.
v|f|Pipoca, vitória e a família toda sem voz. Dia perfeito.
v||Melhor em campo? {j}, sem discussão.
v||{j} jogou muito hoje.
v||Partidaça do {j}. Quem viu, viu.
v||Quem duvidava do {j} já pode pedir desculpa.
V|o|Que passeio! Pode encomendar a faixa.
V|o|Assim dá gosto de ir ao estádio.
V|c|Goleou, mas tirou o pé no fim. Eu reparei.
V|n|{g} gols. Contei duas vezes para ter certeza.
V|n|{g} a {s}. Essa página do caderno eu vou emoldurar.
V|s|Fazia tempo que eu não via um passeio desses.
V|h|Fui buscar um café e perdi dois gols.
V|h|Alguém anotou a placa? Passou um caminhão em cima {dr}.
V|f|As crianças perderam a conta dos gols. Eu também.
V|f|Lá em casa ninguém quis ir embora no apito final.
V||Goleada assim cura até gripe.
1|o|Um gol basta quando a defesa se entrega desse jeito.
1|c|Um a zero magrinho de novo? Meu coração não aguenta.
1*|n|Um chute certo vale três pontos. Matemática simples.
1|s|Um a zero também é resultado de time grande.
1|h|Perdi dois anos de vida nos acréscimos, mas valeu.
1|f|Sofremos até o fim, todo mundo de mãos dadas.
v2|o|No intervalo eu disse que virava. Ninguém acreditou em mim.
v2|c|Virou, mas precisava sair perdendo?
v2|s|Virada boa é aquela que a gente conta por vinte anos.
v2|h|Quem saiu mais cedo por causa do trânsito já se arrependeu.
v2|f|Meu filho queria ir embora no gol deles. Ainda bem que ficamos.
v2||Virada é sempre mais gostosa.
c+|o|Clássico é nosso! A semana vai ser linda.
c+|c|Ganhamos o clássico. Hoje a corneta descansa.
c+|n|Clássico vale mais do que está na tabela. No meu caderno vale.
c+|s|Já vi muito clássico. Esse entra na lista.
c+|h|O grupo da família ficou quieto de repente. Por que será?
c+|f|Meu cunhado torce para {or}. O almoço de domingo promete.
c+||Hoje a cidade tem dono.
p+|o|Nos pênaltis! Eu sabia que o goleiro ia brilhar.
p+|c|Precisava ir para os pênaltis? Alguém pense no meu coração.
p+|h|Não tenho mais unha para o próximo jogo.
p+|f|Na última cobrança só eu fiquei de olho aberto lá em casa.
p+||Passamos do jeito mais sofrido, como sempre.
w-|o|Não valeu, mas foi bonito. {j} vai fazer outro no próximo.
w-|c|Anulado pelo VAR! Queria ver essa linha traçada do outro lado.
w-|n|Gol anulado não entra na conta, mas a chance foi criada.
w-|s|No meu tempo o gol de {j} valia e ninguém discutia.
w-|h|Comemorei, abracei um desconhecido e tive que devolver o abraço.
w-|f|Meu filho perguntou por que o gol sumiu do placar.
w-||Gritei gol duas vezes hoje. Só uma foi de verdade.
w+|o|A linha não mente! Obrigado, VAR.
w+|c|Fomos salvos pelo VAR. Essa defesa dormiu de novo.
w+|n|Um gol a menos contra a gente. A tabela agradece.
w+|s|Antes quem salvava era o bandeirinha. Hoje é a linha.
w+|h|Nunca torci tanto por um desenho na televisão.
w+|f|Aqui em casa todo mundo prendeu a respiração junto com o juiz.
w+||O VAR chamou e eu voltei a respirar.
wq|o|Pênalti pelo VAR! O árbitro fez certo em rever.
wq|c|Sem o monitor ninguém marcava esse pênalti. Nem o juiz.
wq|h|O juiz foi até o monitor e eu fui junto, em pensamento.
wq||Dois minutos de espera que pareceram meia hora.
wr|o|O VAR marcou, faz parte. Bola para a frente.
wr|c|O juiz foi ao monitor e eu já sabia: vinha coisa contra a gente.
wr|s|Antes a gente reclamava de um juiz. Agora é de uma sala inteira.
wr|h|Quero conhecer quem escolhe essas câmeras.
wr||Revisão demorada quase nunca é notícia boa.
m+|o|Passamos de fase! Agora pode sonhar com a taça.
m+|c|Passou. Na próxima fase não vai ter moleza.
m+|n|Mais uma fase riscada no caderno.
m+|s|Mata-mata é com a gente mesmo.
m+|h|Já cancelei tudo no dia da próxima fase. Prioridades.
m+|f|As crianças já perguntaram o dia do próximo jogo.
e*|o|Não perdemos. Tem campeonato pela frente.
e|o|Faltou o gol, não faltou luta.
e|c|Empate com gosto de derrota.
e|c|Dois tempos e nenhuma ideia nova.
e*|n|Um ponto de três possíveis. A conta não fecha.
e|n|{g} a {s}. Anotei com lápis fraco.
e|s|Antigamente, empate assim terminava em vaia.
e|s|Já vi empate bom. Esse não foi.
e|h|Cochilei no segundo tempo e não perdi nada.
e|h|Empate é isso: ninguém brinda e ninguém chora.
e|f|O menino perguntou quem ganhou. Mudei de assunto.
e|f|Voltamos em silêncio. Nem o rádio quis falar.
ef*|o|Ponto fora de casa é ponto bom.
ef*|n|Empate fora entra no caderno com sinal de mais.
ec|c|Empatar em casa com {or}? Assim não dá.
0|c|Noventa minutos e nenhum gol. Quero minha tarde de volta.
0|h|Zero a zero. O gandula foi quem mais correu.
0|n|Zero a zero. A folha ficou em branco.
d|o|Cabeça erguida. Na próxima a gente busca.
d|o|Perdemos uma batalha. Eu continuo aqui.
d|o|Hoje não deu. Amanhã eu já acredito de novo.
d|c|Falta vontade. E não é de hoje.
d|c|{t}, com todo o respeito: assim não dá.
d|c|Eu avisei no primeiro tempo. Ninguém me escuta.
d|c|Troca tudo! Menos a torcida.
d|n|A folha de hoje eu arranquei do caderno.
d|s|No meu tempo o time perdia, mas saía sujo de lama.
d|s|Derrota ensina. Espero que alguém tenha prestado atenção.
d|h|Vou fingir que não teve jogo hoje.
d|h|Troquei de canal e o outro jogo também estava ruim.
d|h|O cachorro latiu o jogo inteiro. Ele tinha razão.
d|f|Meu neto dormiu antes do fim. Sorte a dele.
d|f|As crianças queriam autógrafo. Eu queria explicação.
d||Nem o {j} salvou hoje.
d1|o|Faltou pouco. Muito pouco.
d1|n|{g} a {s}. Um detalhe custou caro.
D|o|Dia ruim todo mundo tem. Semana que vem é outra história.
D|c|Vexame. Alguém precisa explicar isso.
D|c|Devolvam pelo menos o dinheiro do estacionamento.
D|n|{s} gols sofridos. Prefiro não fazer a média.
D|s|Vi derrotas feias na vida. Essa briga pelo pódio.
D|h|Se alguém perguntar, hoje eu torço para o juiz.
D|f|Saímos no terceiro gol para evitar o trânsito. Foi o que eu disse às crianças.
c-|o|Tem volta. E na volta a gente cobra.
c-|c|Perder para {or} não tem desculpa.
c-|h|Meu chefe torce para {or}. Amanhã vou trabalhar de casa.
c-|s|Clássico se perde na bola, nunca na vontade. Hoje foram as duas.
c-|f|Meu cunhado já mandou doze mensagens. Não li nenhuma.
c-||Perder clássico estraga a semana inteira.
x|o|Eliminados, mas eu volto no próximo jogo. Sempre volto.
x|c|Essa eliminação vai para a conta do técnico.
x|n|Fim da linha nessa copa. Fechei a página do caderno.
x|s|Copa se perde. O time continua.
x|h|Agora sobra tempo para lavar o carro.
x||Eliminação dói. Hoje ninguém janta aqui em casa.
2|o|Dois gols do {j}! Renova com ele por dez anos.
2|c|Dois do {j}. Quero ver repetir no próximo.
2|n|{j}, dois gols. Anotei com estrelinha.
2|h|Já encomendei a camisa do {j}. Tamanho único: grande.
2|f|O {j} fez dois e as crianças já imitam a comemoração.
3|n|Três gols do {j}. A bola do jogo é dele por direito.
3|s|Três gols do {j}. Isso eu conto para os netos.
3|h|O {j} pediu música. Eu pedi a camisa.
3||Três do {j}! Levanta e aplaude.
k|o|Com o {j} no gol eu durmo tranquil{oa}.
k|h|Se chutassem até amanhã, o {j} não deixava entrar.
k||{j} fechou o gol.
y|s|{j} tem {a} anos e joga como veterano.
y|f|{j} tem {a} anos! O meu filho dessa idade não arruma o quarto.
y||Gol de garoto é mais bonito. Boa, {j}!
s+|o|{n} vitórias seguidas. Ninguém segura.
s+|c|Está bom demais. Eu já desconfio.
s+|n|{n} vitórias seguidas. Preciso de um caderno maior.
s+|h|Uso a mesma meia há {n} jogos. Não vou lavar agora.
s-|o|Fase ruim passa. Estou com o time.
s-|c|{n} jogos sem vencer e ninguém cobra. Eu cobro.
s-|n|{n} jogos sem vencer. Parei de fazer a conta.
s-|h|Lavei a meia da sorte. A culpa pode ser minha.
t|o|É campeão! Eu disse em janeiro!
t|c|Está bem, {t}. Hoje eu não reclamo de nada.
t|n|Mais uma taça na soma. Essa conta eu gosto de fazer.
t|s|Essa taça me fez voltar a ser criança.
t|h|Amanhã é feriado. Eu decidi.
t|f|Chorei abraçad{oa} com gente que eu nem conhecia.
t||Vou dormir de camisa e bandeira. É campeão!
ac|o|Subimos! Divisão nova, mesma garganta.
ac|s|Já vi esse time cair e subir. Subir é melhor.
ac||Acesso garantido. Valeu cada viagem.
re|o|Caímos de pé. Ano que vem a gente volta.
re|c|Rebaixados. Quero ver quem vai assumir a culpa.
re|f|Lá em casa ninguém muda de time. Nunca.
cp|o|{j} chegou! Já imagino a estreia.
cp|c|{j}? Apresentação bonita não ganha jogo. Vamos ver em campo.
cp|n|{j} por {v}. Se decidir três jogos, já se pagou.
cp|h|Fui ao aeroporto receber o {j} e esqueci onde parei o carro.
cp|f|A criançada já quer a camisa do {j}.
cp|s|{j} me lembra um jogador que eu vi aqui faz tempo.
cg|o|{j} de graça! A diretoria acertou em cheio.
cg|n|{j} por zero. Essa conta fecha bonito.
cg|c|{j} veio de graça. Vamos ver se o barato não sai caro.
cg|h|{j} chegou sem custo. Já eu paguei o estacionamento para ir ver.
cx|o|{j}! Agora ninguém segura esse time.
cx|c|{v}? Por esse valor eu esperava dois.
cx|n|{v} pelo {j}. Vou precisar de uma calculadora nova.
cx|h|{v} no {j}. Eu aceitava jogar por bem menos.
ve|o|Boa sorte, {j}. Obrigad{oa} por tudo.
ve|c|Venderam o {j}. E agora, quem joga?
ve|n|{v} pelo {j}. Quero ver esse dinheiro virar time.
ve|h|Acabei de comprar a camisa do {j}. Alguém quer?
ve|f|As crianças fizeram um cartão de despedida para o {j}.
vx|o|O {j} vai fazer falta, mas o clube é maior que qualquer um.
vx|c|Vender o {j} é vender um pedaço do time.
vx|f|Aqui em casa ninguém aceitou a saída do {j}.
vx|s|Já vi craque sair antes. Dói do mesmo jeito.
pc|o|{j} chega em janeiro e o outro clube não leva nada. Isso é planejamento.
pc|n|{j} no fim do contrato dele: boa conta da diretoria.
pc|h|{j} em janeiro? Já estou com pressa para o ano acabar.
pe|c|Deixaram o contrato do {j} acabar. Agora ele sai de graça.
pe|n|{j} vai embora por zero. Pior conta do ano.
pe|h|{j} de saída e eu ainda pagando a camisa dele.
pe|o|Uma pena perder o {j}. Que jogue bem até lá.
rn|o|{j} fica! Melhor notícia do mês.
rn|n|Contrato novo do {j}. Menos uma preocupação no caderno.
rn|f|{j} renovou. A camisa lá de casa continua valendo.
rn|c|Renovar com o {j} era o mínimo.
bs|s|Time que usa a base não morre nunca. Boa sorte, {j}.
bs|o|{j} subiu do sub-20. É disso que eu gosto.
bs|f|Vi o {j} jogar no sub-20. Podem acreditar nele.
le|o|Força, {j}! Volta logo.
le|c|Sem o {j} por {n} semanas. E o reserva, está pronto?
le|n|{n} semanas sem o {j}. Já contei quantos jogos são.
le|s|Jogador machucado dói na arquibancada também.
le|f|A gente fez um cartaz para o {j}: volta logo!
a+|o|Amistoso não vale nada, mas eu comemorei.
a+|c|Ganhar amistoso é fácil. Quero ver valendo.
a+|n|Amistoso não entra na minha tabela, mas anotei a lápis.
a+|h|Taça de amistoso também se levanta? Eu levanto.
a-|o|Amistoso é para errar mesmo. Errem tudo agora.
a-|c|Se em amistoso já é assim, imagina valendo.
a-|n|Derrota em amistoso eu anoto a lápis e apago depois.
a-|h|Pré-temporada: até eu estou fora de forma.
ct|o|Semana inteira de treino. Quero ver o time voando na estreia.
ct|c|Treinar é bom. Quero ver se aprendem a cruzar.
ct|s|Pré-temporada boa é com treino. Avião não ganha jogo.
ct|h|Semana de treino: quem mais sofre é o gramado.
in|o|Ano novo, mesma fé. Vamos!
in|c|Todo começo de ano é promessa. Quero ver em campo.
in|n|Caderno novo, tabela zerada. Pode começar.
in|s|Mais um ano na mesma cadeira. Que venha a bola.
in|h|Meta do ano: gritar menos. Já falhei.
in|f|Renovamos os ingressos da família inteira.
tc|o|Boa sorte, {t}. A casa é sua.
tc|c|{t}? Vou dar três jogos.
tc|n|{t} chegou. Página nova no caderno.
tc|s|Já vi muito técnico passar por aqui. Boa sorte, {t}.
tc|h|{t}, a corneta fica no setor norte. Não estranhe.
tc|f|{t}, as crianças já decoraram o seu nome.
ob|o|Tem trator dentro do estádio! Adoro barulho de obra.
ob|c|Obra no estádio? E o reforço do ataque, fica para quando?
ob|n|Medi o canteiro da calçada. Já está no caderno.
ob|s|Vi esse estádio nascer. Agora vejo crescer de novo.
ob|h|Fui comprar pipoca e saí com um capacete de obra.
ob|f|As crianças querem morar em cima do guindaste.
ob+|o|Ficou lindo demais. Vou chegar três horas antes do jogo.
ob+|c|Ficou bom, admito. Só não contem para ninguém.
ob+|n|Obra entregue. Risquei mais um item da lista.
ob+|s|Mudou bastante. A alma continua a mesma.
ob+|f|Já escolhemos o nosso lugar novo para a família toda.
nv|o|Estádio novo! Eu vou estar lá no primeiro dia.
nv|c|Bonito no desenho. Quero ver ficar pronto.
nv|n|Fiz as contas dos guindastes. São muitos.
nv|s|Vou guardar um pedacinho da casa antiga comigo.
nv|h|Se faltar pedreiro, eu levo a minha pá.
nv|f|Passamos na frente do terreno todo domingo.
ina|o|Chorei quando vi o gramado pela primeira vez.
ina|c|Casa nova, corneta nova.
ina|n|Primeiro ingresso guardado na pasta de recordes.
ina|s|A casa antiga fica na memória. Essa aqui agora é nossa.
ina|h|Já me perdi duas vezes procurando a cadeira.
ina|f|Três gerações da família na mesma fileira. Que dia.
nm|c|Venderam o nome do estádio. Para mim continua o mesmo de sempre.
nm|s|Eu vou chamar pelo nome antigo até o fim.
nm|h|Quanto será que pagam pelo nome da minha rua?
nm|o|Se o dinheiro virar time bom, eu aprendo o nome novo.
i+|c|Com esse preço, vou a um jogo sim e outro não.
i+|f|Ingresso caro para uma família de cinco. Vamos ver pela janela do vizinho.
i-|f|Com esse preço vai a família toda. Obrigad{oa}, {t}!
i-|o|Ingresso barato é estádio cheio. É assim que se faz.
l+|h|Lei do ex não cabe recurso. {j} neles.
l+|n|Anotei no caderno: {j}, gol contra o ex-clube. É lei.
l+|c|{j} marcou e nem comemorou. Gritei por ele e por mim.
l+|f|As crianças perguntaram por que o {j} não comemorou. Expliquei: é respeito.
l+|s|A lei do ex já valia no meu tempo. O {j} sabe disso.
l+||{j} contra o ex-clube. Estava escrito.
l-|h|Lei do ex: o {j} jogou aqui e marcou hoje. Nem o juiz anula.
l-|c|Quem deixou o {j} ir embora? Está aí a resposta.
l-|o|O {j} nem comemorou. Ainda gosta da gente.
l-|n|Gol do {j} contra nós. Uma hora a conta do ex chega.
l-|s|Vi o {j} jogar aqui. Doeu ver do outro lado.
l-||Tinha que ser o {j}.
vt|o|O {j} voltou para casa! Já posso sonhar.
vt|s|Vi o {j} jogar aqui antes. Que bom ver de novo.
vt|c|{j} de volta? Tomara que lembre o caminho do gol.
vt|f|A camisa antiga do {j} ainda está no armário. Vai sair hoje.
vt|n|{j}, segunda passagem. Abri uma página nova no caderno.
vt||Bem-vindo de volta, {j}.`.split('\n').map((l,i)=>{ const [s,q,...t]=l.split('|'); return {i,s:s.replace('*',''),l:s.includes('*'),q,t:t.join('|')}; });

// ---------- turma ----------
function criar(){ const g=G(), c=meu(); if (!c) return; const p=x.D.paises[x.paisC(c)], z=LINGUA[p], l=(NOMES[z]||Array.from({length:14},(_,k)=>[x.nomeDe(x.paisC(c),9000+c.i*17+k,1950+k*4).split(' ')[0],0])).slice(), sd=hash(c.n+g.eu.cl.length), u=new Set(), t=[]; for (let k=0;k<8;k++){ let j=(sd+k*7)%l.length; while (u.has(l[j][0])) j=(j+1)%l.length; u.add(l[j][0]); const y=TIPOS[k%6]; t.push({y,n:l[j][0],m:l[j][1],r:ROT[y][(sd+k)%2],s:sd%997+k*31,v:/^(Seu|Dona|Vó|Vô|Avô|Opa|Papi|Old|Nonna|Abuela)/.test(l[j][0])||y==='s'?1:0}); } g.arq={t,l:[],u:[]}; }
const garantir=()=>{ const g=G(); if (g.eu?.c!=null&&!g.livre&&!g.arq) criar(); };
// n falas sobre as situações ss, cada uma de uma pessoa diferente. A fala usada há mais tempo volta primeiro e as 12 últimas não se repetem
function diz(ss,v={},n=2){ const g=G(); if (g.livre||x.naCopa()) return 0; garantir(); const A=g.arq; if (!A) return 0; const ja=new Set(), hj=semAbs()*7+(g.dia||0), mau=g.tor<40; let ditas=0; for (const q of A.l) if (q.h===hj) ja.add(q.p);
  for (let k=0;k<n;k++){ let b=null, bv=-9; const s=ss[Math.min(k,ss.length-1)]; for (const f of F){ if (f.s!==s||f.l&&v.copa||/\{j\}/.test(f.t)&&!v.j||/\{v\}/.test(f.t)&&!v.v) continue; const u=A.u.indexOf(f.i); if (u>=0&&u>=A.u.length-12) continue; const w=R()+(mau&&f.q==='c'?.5:0)-(f.q?0:.12)-(u<0?0:.6+u/A.u.length*1.2); if (w>bv&&A.t.some((q,i)=>!ja.has(i)&&(!f.q||q.y===f.q))){ bv=w; b=f; } }
    if (!b) continue; const p=pick(A.t.map((q,i)=>i).filter(i=>!ja.has(i)&&(!b.q||A.t[i].y===b.q))); ja.add(p); A.u=A.u.filter(i=>i!==b.i).concat(b.i); A.l.push({p,h:hj,x:b.t.replace(/\{(\w+)\}/g,(_,z)=>z==='oa'?(A.t[p].m?'a':'o'):v[z]??'').replace(/(^|[^\d.,])1 (jogo|ponto|gol|semana|ano|vitória|minuto)s\b/g,'$11 $2')}); ditas++; }
  if (A.l.length>16) A.l.splice(0,A.l.length-16); return ditas; }
// depois de cada partida: escolhe do que a torcida fala primeiro
function jogo(M,v){ const g=G(), eu=M.eu, gp=M.g[eu], gc=M.g[1-eu], op=C(M.t[1-eu].c), c=meu(), t=c.t, q={}, ss=[]; const V={or:art(op,'o'),dr:art(op,'do'),t:g.eu.n,g:gp,s:gc,copa:!!M.jg.k}; let s=0,m=0; for (const z of (M.gols||[]).slice().sort((a,b)=>a[1]-b[1])){ s+=z[0]===eu?1:-1; m=Math.min(m,s); if (z[0]===eu) q[z[2]]=(q[z[2]]||0)+1; }
  const ar=Object.entries(q).sort((a,b)=>b[1]-a[1])[0], cr=P(M.craque), meuC=cr&&cr.c===c.i?cr:null, jov=Object.keys(q).map(i=>P(i)).find(p=>p&&idade(p)<=19), ult=g.ult||[], gk=P(M.t[eu].xi[0]); const poe=(s,j,x={})=>ss.push([s,j,x]);
  const ex=l=>typeof CARR==='undefined'?null:P((M.gols||[]).filter(z=>z[0]===l&&z[2]>=0&&CARR.sente(P(z[2]),M.t[1-l].c)).pop()?.[2]), exN=ex(eu), exD=ex(1-eu);
  if (M.jg.k==='pre'){ poe(v>0?'a+':'a-',meuC); return diz([ss[0][0]],{...V,j:meuC?.n},2); }
  if (v>0&&M.pen) poe('p+'); if (M.cla&&v) poe(v>0?'c+':'c-',meuC); if (M.elim) poe('x'); else if (M.passa&&M.dec!==2&&!M.pen) poe('m+'); if (v>0&&m<0) poe('v2',meuC); if (gp-gc>=3) poe('V',meuC); if (gc-gp>=3) poe('D'); if (exN) poe('l+',exN); if (exD) poe('l-',exD); for (const [q,l,,id] of (M.vl||[]).slice(-2)){ const n=l===eu; if (q==='gol') poe(n?'w-':'w+',n?P(id):null); else if (q==='penv') poe(n?'wq':'wr'); else if (n&&(q==='pen'||q==='ver')) poe('wr'); }
  if (ar&&ar[1]>=3) poe('3',P(ar[0])); else if (ar&&ar[1]===2&&v>=0) poe('2',P(ar[0])); if (jov&&v>=0) poe('y',jov,{a:idade(jov)}); if (!gc&&v>=0&&gk&&(M.nt?.[gk.i]||0)>=7.6) poe('k',gk);
  let sv=0, sj=0; for (let i=ult.length-1;i>=0&&ult[i]>0;i--) sv++; for (let i=ult.length-1;i>=0&&ult[i]<=0;i--) sj++; if (sv>=4&&R()<.6) poe('s+',null,{n:Math.max(sv,g.an?.vit||0)}); if (sj>=4&&R()<.7) poe('s-',null,{n:sj}); if (v>0&&gp===1&&!gc) poe('1',meuC); if (!v&&!gp) poe('0'); if (!v&&!M.jg.neutro) poe(eu?'ef':'ec'); if (gp-gc===-1&&!M.elim) poe('d1',meuC); poe(v>0?'v':v?'d':'e',meuC||P(M.t[eu].xi[10]));
  const jg=t[1]+t[2]+t[3]+(M.jg.k?0:1), pt=t[0]+(M.jg.k?0:v>0?3:v?0:1); let n=0; const max=ss.length>2||M.dec===2?3:2; for (const [s,j,x] of ss) if (n<max) n+=diz([s],{...V,...x,j:j?.n,pt,jg},1); if (n<2) diz([v>0?'v':v?'d':'e'],{...V,j:meuC?.n,pt,jg},2-n); }
const compra=(p,v)=>diz(typeof CARR!=='undefined'&&CARR.peso(CARR.foi(p,meu().i,1))>=25?['vt','vt']:[!v?'cg':v>=G().alvo*.16||p.o>=meu().rep+4?'cx':'cp','cp'],{j:p.n,v:v?dm(v):'',t:G().eu.n},2);
const venda=(p,v,k)=>diz([k<3?'vx':'ve','ve'],{j:p.n,v:dm(v),t:G().eu.n},2);
// as últimas n falas dos últimos dias, da mais nova para a mais antiga. d: há quantos dias
const ultimas=(n=3,dias=12)=>{ const g=G(), A=g.arq, hj=semAbs()*7+(g.dia||0); return A&&!g.livre?A.l.filter(q=>hj-q.h<=dias).slice(-n).reverse().map(q=>({...A.t[q.p],x:q.x,d:hj-q.h})):[]; };
// só as da última partida, para a tela do pós-jogo
const doJogo=n=>{ const l=ultimas(n,1); return l.filter(q=>q.d===l[0].d); };
return {criar,garantir,diz,jogo,compra,venda,ultimas,doJogo,F,TIPOS};
};
if (typeof module!=='undefined') module.exports=ARQUIBANCADA;
