// A ficha de cada estádio: a planta, os anéis, a cobertura, a fachada, as cadeiras e o bairro em volta. Quem desenha é arena3.js.
// Os lugares famosos têm os fatos escritos à mão; os outros saem de regras pelo tamanho, pelo ano, pelo país e pelo que há em volta (clubes.json).
'use strict';
const ARENAS=(()=>{
// partes do nome; planta e anéis, cobertura e jeito, fachada, bairro; cadeiras: modo, cores e o que está escrito; e o que mais muda
// planta: A volta fechada, C retangular, R redondo, P com pista de atletismo, Q quatro arquibancadas, U um lado aberto
// cobertura: 0 nenhuma, 1 um lado, 2 os dois lados, 4 em volta, 5 fecha tudo. Jeito: m lona, t treliça, c laje, a arcos, s mastros, q telhado antigo
// fachada: c concreto, g gomos acesos, t tijolo, v vidro e metal, p pele trançada, a arcos antigos, f chapa. bairro: c prédios altos, e cidade média, b casas, v verde, d deserto, m morros, n montanhas com neve, s mar, r rio
// cadeiras: 0 lisas, 1 misturadas, 2 em setores, 3 com o nome escrito, 4 em degradê
const FATOS=`maracana:BR|mario filho;R2 4m c cm;1 f2c300 1f5fae ffffff;v2010=R2 1c c cm
mineirao|magalhaes pinto;R2 4c c em;0 8f979e;v2010=R2 4c c em
morumb|cicero pompeu;A3 0 c eb;2 d6001c ffffff 1b1b1b
neo quimica|itaquera;C2 2t v e;0 f2f2f2 1b1b1b;l=1,.55,1,.55;k=f4f4f4;x=eef0f0
nubank parque|allianz parque|palestra italia;C3 4t p c;3 0b6b3a ffffff;x=c9d0d2
vila belmiro|urbano caldeira;A2 1q f bs;0 f2f2f2 1b1b1b;l=1,.7,.8,.7
sao januario;U1 1c a b;3 f2f2f2 1b1b1b =VASCO
nilton santos|engenhao;P2 4a c bm;0 e9ecee 2b2f33
beira rio;R2 4m p er;0 d01c26 ffffff;x=f4f4f2;v2012=R2 0 c er
arena do gremio;C3 4t v e;3 0d80bf ffffff =GRÊMIO
arena da baixada|ligga arena|joaquim americo;C2 5t v c;0 8b9096 c1121f
couto pereira;A2 1c c c;0 1f7a43 ffffff;l=1.15,1,.9,1
arena mrv;C3 4t v em;0 2a2d31 f2f2f2;x=2f3338
independencia;U3 2t v em;0 2f7d46
castelao:BR:50;A2 4t p v;1 1f5fae f2c300 d01c26
fonte nova;U3 4m c er;1 d9dcdf 1f5fae d01c26
arena pernambuco;C2 4t g v;0 b9c0c6 d01c26
mane garrincha|nacional de brasilia;R3 4m c ve;0 d01c26;x=dedcd4
arena pantanal|governador jose fragelli;Q2 4t v ed;1 3b8f4b f2c300 e9ecee;l=1,.85,1,.85
arena da amazonia|vivaldo lima;A2 4m p v;1 f2c300 ef8d22 d93a2b
arena das dunas;A2 4m v e;4 1f5fae 3b8f4b
serra dourada;A2 1c c e;0 b9b4a8;velho=1
barradao|manoel barradas;U1 0 f vm;0 d01c26 1b1b1b
arruda;R2 0 c b;2 d01c26 1b1b1b ffffff
ilha do retiro;A1 1c c b;0 d01c26 1b1b1b
aflitos;A1 1q f b;0 d01c26 ffffff
brinco de ouro;A2 0 c b;0 1f7a43 ffffff
moises lucarelli;A1 1c c b;0 f2f2f2 1b1b1b
parque do sabia;R1 0 c ve;velho
rei pele;A1 1c c es;0 d01c26 ffffff
presidente vargas;A1 1c a b;0 1f5fae
pacaembu|paulo machado;U1 1c a cb;1 ef8d22 1f7a43 f2c300
curuzu|baenao;A1 1q a b;
estadio olimpico monumental|dos eucaliptos;A2 1c c e;
monumental buenos|estadio monumental:AR|antonio vespucio|estadio river plate|monumental de nunez;R2 0 c cr;2 f2f2f2 d01c26;v2020=P2 0 c cr
alberto j armando|bombonera;C3 0 c b;3 12408c f7c600 =BOCA;l=.62,1,1,1;x=f2c300
libertadores de america;C2 2t v b;0 d01c26 ffffff
presidente peron|cilindro;R2 4c c b;0 74b9e8 ffffff
pedro bidegain;A1 1c c b;0 12408c d01c26
tomas adolfo duco;R1 1c a b;0 f2f2f2 d01c26
jose amalfitani;A2 1c c b;0 1f5fae ffffff
mario alberto kempes;A2 4t c v;1 3b7fc4 74b9e8 f2f2f2
gigante de arroyito;A2 1c c br;0 12408c f7c600
marcelo bielsa;A2 1c c v;0 d01c26 1b1b1b
jorge luis hirsch;C1 1t t b;2 d01c26 ffffff
estadio centenario::55|centenario:UY:50;R2 0 a cs;2 74b9e8 f2f2f2;velho=1
campeon del siglo;Q2 1t v v;3 1b1b1b f7c600 =PEÑAROL
gran parque central;A2 1t c b;0 1f5fae d01c26
nacional julio martinez;P1 1c c cn;0 d01c26;v1970=P1 1c c cn
monumental david arellano;R1 1c c bn;0 f2f2f2 1b1b1b
claro arena|san carlos de apoquindo;A1 4t v bn;0 1f5fae ffffff
santa laura;A1 1q a cn;0 d01c26 f7c600
hernando siles;P2 0 a cn;2 d01c26 f2c300 1f7a43
olimpico atahualpa;P1 1c c cn;1 f2c300 1f5fae d01c26
rodrigo paz;A3 0 c bn;0 f2f2f2 1f5fae
monumental banco pichincha|monumental isidro;A3 1c c er;0 f2c300 1b1b1b
monumental u;A2 0 c dm;0 8f979e
nacional del peru|estadio nacional:PE;P2 2t p c;0 d01c26 f2f2f2
alejandro villanueva;R2 0 c b;0 12305c f2f2f2
campin;A2 1c c cm;0 1f5fae d01c26
atanasio girardot;P2 1c c cm;0 1f7a43 f2f2f2
metropolitano roberto;A2 1c c es;1 f2c300 1f5fae d01c26
pascual guerrero;P2 4m c cm;0 d01c26
defensores del chaco;A2 1c c e;2 d01c26 f2f2f2 1f5fae
general pablo rojas|nueva olla;A2 4t v b;3 12408c d01c26 =CERRO
monumental de maturin;A2 1c c v;0 74b9e8
estadio azteca|estadio banorte|ciudad de mexico:MX;R3 4c c cm;0 8f979e;v1985=R3 4c c cm
akron;R2 4m v vm;0 d01c26 12305c;x=5f8a4c
bbva;C3 4t p em;0 12305c ffffff;x=b9bec4
universitario:MX;A2 1c c em;0 f2c300 12408c
olimpico universitario;P2 0 c cm;0 c9a24a 12305c;velho=1
jalisco;A3 4c c cm;0 d01c26 1f5fae
cuauhtemoc;R2 4c g em;0 1f5fae ffffff
corregidora;A2 0 c e;0 1f5fae 1b1b1b
mercedes benz stadium;C3 5t v c;0 8b1220
at t stadium;C3 5a v e;0 8f979e
sofi;R3 5m v cs;0 b9c0c6;fixo=1
metlife;C3 0 v v;0 5f676e
lumen field;U3 2a v cr;0 12305c
bank of america;C3 0 v c;0 1b1b1b
soldier field;U3 0 v cr;0 8f979e 
gillette;U3 0 v v;0 12305c
rose bowl;R1 0 c vm;velho
bc place;R2 5s v cn;0 b01c2e
yankee stadium;U3 4t c c;0 12305c
bmo field;Q2 4s v cr;0 c8102e
red bull arena:US|sports illustrated stadium;C2 4m v e;0 d01c26 12305c
allianz field;C2 4m g c;0 5f676e
bernabeu;C3 5t v c;0 1f4f9c ffffff;x=c4cacf;v2000=C3 0 c c
camp nou;R3 1c v c;3 12408c a50044 =MÉS QUE UN CLUB;v1990=R2 1c c c
metropolitano:ES|riyadh air;R3 4m c e;2 d01c26 ffffff 1f5fae;k=f2f4f5
san mames;C3 4t g cr;0 d01c26;x=f4f4f2;v2010=C2 4a c c
mestalla;A3 1c c c;0 ef7d1a 1b1b1b;x=b9b0a2
sanchez pizjuan;A2 1c c c;3 d01c26 ffffff =SEVILLA FC
benito villamarin;A3 1t c c;3 0b8a4b ffffff =REAL BETIS
cartuja;R3 4m c r;0 8f979e
reale arena|anoeta;C2 4t g e;0 1f5fae;x=4f86c6
rcde;C2 4t v e;0 1f5fae ffffff
riazor;A2 4c c cs;0 1f5fae ffffff
balaidos;Q2 4t v e;0 74b9e8
de la ceramica|el madrigal;C2 1t g b;0 f2c300;x=f2c300
rosaleda;C2 4c c cm;0 1f5fae ffffff
molinon;C2 4t v e;0 d01c26 ffffff
sardinero;A2 4c c es;0 1f7a43
son moix;A2 4t c v;0 d01c26
montjuic|lluis companys;P1 1t a cm;0 1f7a43
gran canaria;A2 2t v bs;0 f2c300
vallecas;U2 1c t c;0 d01c26 ffffff
estadio da luz;C3 4a v c;0 d01c26;k=f4f4f4;v2002=A3 0 c c
jose alvalade;C2 4s v c;0 0b6b3a;x=0b7a43
dragao;R2 4t v cs;0 12408c ffffff;k=dfe7ee
municipal de braga;Q2 2s c vm;0 8f979e;l=1,0,1,0
afonso henriques;Q2 4t t bm;0 f2f2f2 1b1b1b
bessa;C2 4t v c;2 1b1b1b f2f2f2
san siro|giuseppe meazza;C3 4t c c;2 d01c26 f08a1d 1f7a43;k=c23a35;v1989=R2 0 c c
stadio olimpico:IT;P2 4m a cm;0 3b7fc4;v1989=P2 1c a cm
olimpico grande torino;A1 4m c c;0 7a1f2c
juventus stadium|allianz stadium:IT;C2 4s p en;2 f2f2f2 1b1b1b
maradona:IT|sao paolo|san paolo;P2 4t c cms;1 1f5fae 74b9e8 d9dcdf
artemio franchi;A1 1c c em;3 4b2a86 ffffff =FIRENZE
luigi ferraris;C2 4t t cms;0 d01c26 12408c
san nicola;P2 4m c e;0 d9dcdf
dall ara;A1 1c a em;0 d01c26 12408c;x=b86a4a
friuli|bluenergy;C1 4a p en;1 f2c300 1f5fae 3b8f4b
new balance arena|gewiss|atleti azzurri;Q2 4t v en;0 1f5fae 1b1b1b
bentegodi;P2 4t c e;0 1f5fae f2c300
via del mare;P2 0 c es;0 f2c300 d01c26
barbera;A2 1c c cm;0 f7b6c8 1b1b1b
adriatico|arechi;A2 1c c ems;0 8b1220
penzo;Q1 1q t bs;0 ef7d1a 1f7a43
sinigaglia;P1 1c a bnr;0 1f5fae
allianz arena;C3 4m g ve;3 b3262e ffffff =FC BAYERN;x=eef2f4
signal iduna|westfalen;C3 4s v e;3 f2c300 1b1b1b =BVB 09;k=3a3d40;l=1,1.05,1,1.05;v1990=Q1 4c c e
olympiastadion:DE|olympiastadion berlin|estadio olimpico berlim;P2 4m a v;0 8f979e;x=cfc6b2;v1999=P2 2t a v
olympiastadion munchen|olympic stadium munich|olympiastadion munique|estadio olimpico munique;P1 2m c v;0 1f7a43;L=70;v1990=P1 2m c v
veltins;C2 5m v v;0 1f4f9c ffffff;x=2f63b5
volkspark;A3 4s v v;0 d01c26 1f5fae
borussia park;C2 4t v v;0 1f7a43 f2f2f2
rheinenergie|mungersdorfer;C2 4s v v;0 d01c26 ffffff
mhparena|neckarstadion|gottlieb daimler;A2 4m c e;0 d01c26 ffffff
red bull arena:DE;A2 4t v vr;0 d01c26 d9dcdf
red bull arena:AT|stadion salzburg;C2 4t v vn;0 d01c26
weserstadion;A2 4t v er;0 1f7a43 ffffff
deutsche bank park|waldstadion:DE:50|commerzbank;C2 5m v v;0 1b1b1b
bayarena;R2 4t v v;0 d01c26 1b1b1b
europa park stadion;C1 4t v vm;0 d01c26
fritz walter;Q2 4t c em;0 d01c26
max morlock|frankenstadion;A2 4t c v;0 8b1220 1b1b1b
merkur spiel|rheinstadion;C2 5t v er;1 d01c26 f2f2f2 8f979e
niedersachsen|heinz von heiden;A2 4m c e;0 1f7a43
millerntor;Q2 4t t c;0 6b4a32
alten forsterei;Q1 4q f v;0 d01c26
mewa;C2 4t v v;0 d01c26
old trafford;C3 4q t e;3 c8102e ffffff =MANCHESTER UNITED;k=e6e8ea;l=1.1,1,.75,1
anfield;C3 4q t b;3 c8102e ffffff =LIVERPOOL;l=1.05,.95,.8,.7
emirates stadium;R3 4t v c;3 d01c26 ffffff =ARSENAL
stamford bridge;C3 4t t c;0 1f4f9c
etihad;R3 4s c e;0 74b9e8 ffffff
tottenham hotspur;C3 4t v c;0 12305c
wembley;R3 4a v c;0 d01c26;v2002=P2 4t a c
villa park;Q2 4q t b;3 6f1d3a 95bfe5 =VILLA;l=1,.95,.85,.8
st james park;C3 4t v c;3 2a2d31 f2f2f2 =NEWCASTLE;l=.6,.7,1.15,1.1
hill dickinson;C2 4t t cr;0 1f4f9c;l=1,1.05,1,.9
goodison;Q3 4q f b;0 1f4f9c
london stadium;R2 4m v cr;0 7a1f3a f2f2f2
stadium of light;C2 4t v er;3 d01c26 ffffff =SUNDERLAND
elland road;Q2 4q t e;0 1f4f9c f2c300;l=.8,1.1,.75,.85
city ground;Q2 4q t br;0 d01c26;l=.7,1,.9,.7
craven cottage;Q1 4q t br;0 f2f2f2 1b1b1b;l=1,.8,.75,.8
selhurst;Q1 4q t b;2 1f5fae d01c26
falmer|amex;C2 4a v vm;0 1f5fae ffffff
hillsborough;Q2 4q t bm;0 1f5fae
molineux;Q2 4t t e;0 ef8d22
turf moor;Q1 4q t bm;0 7a1f3a
celtic park;C2 4t v e;0 0b8a4b;l=.6,1,1,1
ibrox;C3 4t t b;0 1f4f9c
hampden;A1 4t v bm;0 12408c
tynecastle|easter road;Q1 4q t bm;
principality|millennium;C3 5s v cr;0 d01c26
aviva stadium|lansdowne;R3 4t v br;0 8f979e;l=1,.3,1,1
parc des princes;R2 4c c c;2 12305c d01c26;x=cfcac0
stade de france;P3 4m v c;0 8f979e
velodrome;C2 4m c cms;0 f2f2f2 3b9bd9;v2011=A2 1c c cms
groupama|olympique lyonnais;C3 4m v v;0 1f4f9c d01c26
pierre mauroy;C3 5t g e;0 d01c26;x=dfe6ea
bollaert;Q2 4t c b;0 d01c26 f2c300
geoffroy guichard;Q2 4t v em;0 0b8a4b
atlantique|matmut;C2 4t v v;0 f2f2f2
beaujoire;A1 4c c e;0 f2c300 1f7a43
allianz riviera;C2 4m g mn;0 d01c26 1b1b1b
louis ii;P1 4t a cms;0 f2b600
stadium de toulouse;R2 4c c er;0 4b2a86
roazhon;Q2 4t v e;0 d01c26 1b1b1b
meinau;C2 4t p e;0 1f5fae
gerland;R1 1c a e;
cruyff|cruijff;C2 5t v e;2 d01c26 8f979e;v1995=
kuip|feijenoord;R2 4t c e;0 d01c26
philips stadion;C2 4t v e;0 d01c26 f2f2f2
grolsch;C2 4t v v;0 d01c26
roi baudouin|king baudouin|heysel;P2 4t a v;0 d01c26 f2c300
st jakob;C2 4t g er;0 d01c26 1f4f9c
wankdorf|stade de suisse;C2 4t v en;0 f2c300 1b1b1b
letzigrund;P1 4t v en;0 8f979e
ernst happel|prater;R3 4t c v;0 d01c26 1f7a43
tivoli:AT;C2 4t v en;
parken;C3 5t t cs;0 d01c26
friends|nationalarenan|strawberry;C3 5t p c;0 1f4f9c
gamla ullevi;C1 4t v c;0 1f4f9c
rasunda|ullevi;A2 2t c e;0 1f4f9c
ullevaal;C2 4t v v;0 d01c26
aker;C1 4s v nsr;0 1f5fae
aspmyra;A1 1t v nsb;0 f2c300 1b1b1b
helsingin|olympiastadion helsinki;P1 4t c vs;
laugardals;P1 1c v nsb;0 1f4f9c
rams park|nef stadyumu|ali sami yen;C3 4t v e;0 8b1220 f2b600
sukru saracoglu;C2 4s v c;0 12305c f2c300
besiktas stad|vodafone park|tupras|inonu;C3 4m c cs;0 1b1b1b f2f2f2
ataturk olimpiyat|ataturk olympic;P2 2a c v;0 8f979e
papara park|senol gunes;C2 4t p sm;0 7a1f3a 3b9bd9
olympic stadium athens|athens olympic|spyros louis;P2 4a c v;0 8f979e
karaiskakis;C2 4t v cs;0 d01c26
toumba;A2 1c c c;0 1b1b1b f2f2f2
luzhniki;R2 4m a cr;1 d01c26 c9a24a 8b1220;v1997=P2 0 a cr
krestovsky|gazprom arena;R3 5s v srv;0 3b7fc4
otkritie|lukoil arena;C2 4t g e;0 d01c26 f2f2f2
krasnodar stadium;R3 4t a v;0 1b1b1b 1f7a43
fisht;C2 4m p smn;0 3b7fc4
ak bars arena;C2 4m v r;0 1f7a43
olimpiyskiy|olympiyskiy|estadio olimpico kiev;P2 4m c c;1 f2c300 1f5fae;
donbas|arena lviv;R2 4t v e;0 ef7d1a 1b1b1b
rajko mitic|crvena zvezda|red star stadium;P2 0 c vb;0 d01c26 f2f2f2
partizan;P1 0 c vb;0 1b1b1b f2f2f2
poljud;P2 2a c csm;0 3b7fc4;x=eceeee
maksimir;A2 0 c e;0 1f4f9c
narodowy|national stadium warsaw|pge narodowy;R2 5s p cr;2 f2f2f2 d01c26;x=d8dde0
puskas arena|puskas ferenc;R3 4m c c;0 d01c26;v2016=R2 0 a c
nationala|national arena:RO;R3 5m v e;1 f2c300 1f4f9c d01c26
eden|fortuna arena;C2 4t v e;0 d01c26 f2f2f2
epet arena|generali arena:CZ;Q2 4t v cr;0 8b1220
strahov|evzena rosickeho;P1 1c a v;velho
azadi;R2 0 c dn;2 d01c26 1f7a43 f2f2f2
king fahd|king fahad;P2 4m c d;0 1f7a43 f2f2f2
king abdullah sports city;R3 4t g d;0 f2c300 1b1b1b;x=c9b48a
lusail;R3 4m p dr;0 c9a24a;x=c7a24e
al bayt;C3 5m c d;0 8b1220;x=e9e2d2
stadium 974|ras abu aboud;C2 4t v dsc;1 d01c26 1f5fae f2c300
al janoub;R2 4m p d;0 3b7fc4;x=f4f4f2
khalifa international;P2 4a v d;0 8b1220
education city;C2 4t g d;0 1f7a43;x=dfe3e6
ahmad bin ali;C2 4t p d;0 d01c26
al thumama;R2 4m p d;0 f2f2f2;x=f4f4f2
hazza bin zayed;C2 4t g v;0 4b2a86
zayed sports city;P2 4m c d;0 1f7a43
cairo international;P2 1c c d;0 d01c26 f2f2f2 1b1b1b
borg el arab;P2 1c c ds;0 1f4f9c
mohamed v|mohammed v;P2 1c c c;0 d01c26 0b8a4b
prince moulay abdellah;C3 4m g cs;0 d01c26 1f7a43
tangier grand|ibn batouta;P2 4t v bs;0 1f4f9c
5 juillet;P2 0 c cm;0 1f7a43 f2f2f2
hammadi agrebi|rades;P2 4c c es;0 d01c26
fnb stadium|soccer city;R3 4m p v;0 ef7d1a;x=b5713a
moses mabhida;C2 4a v cs;1 f2c300 3b7fc4 d9dcdf
cape town stadium|green point;R3 4m p csn;0 8f979e;x=f2f4f5
ellis park;C3 4t c c;0 d01c26
loftus;A3 2t t e;0 1f5fae
nissan stadium|yokohama;P2 4t v e;0 3b7fc4
saitama;C2 2s v v;0 d01c26
japan national|new national|kokuritsu|national stadium tokyo|estadio nacional toquio;P3 4t p cv;1 7a8b5a b9a27a f2f2f2;v2015=P2 1c c cv
sapporo dome;R1 5m v v;0 3b7fc4;fixo=1
toyota stadium;C3 4s v vr;0 d01c26
panasonic|suita;C2 4t v v;0 1f5fae
seoul world cup|copa do mundo seul;C2 4m v cm;0 d01c26 8f979e
jamsil;P2 1c c c;0 8f979e
daegu;P2 4m c vm;0 3b7fc4
workers stadium;C3 4m a c;0 1f7a43
bird s nest|national stadium beijing;P3 4m p c;0 d01c26 f2f2f2;x=9aa0a6
shanghai stadium;P3 4m c c;0 d01c26
gelora bung karno;P2 4c c c;2 d01c26 f2f2f2
bukit jalil;P3 4m c v;0 f2c300 1b1b1b
shah alam;P2 2a c v;velho
rajamangala;P2 1c c e;0 3b7fc4
salt lake|vivekananda yuba;P3 1c c e;0 1f7a43
national stadium singapore|singapore national;R3 5m v cs;0 d01c26 f2f2f2
hong kong stadium;U3 2a v cm;0 d01c26
accor stadium|stadium australia;R3 4t v v;0 3b7fc4
melbourne cricket;R3 4t v cr;0 8f979e
suncorp;C3 4t v c;0 8b1220
allianz stadium:AU|sydney football;C2 4m p c;0 1f5fae
aami park;C2 4t g e;0 3b7fc4
eden park;C3 4t v bs;0 1f4f9c
estadio olimpico de montjuic;P1 1t a cm;0 1f7a43
nazionale pnf;U1 0 a cm;;L=47
olympisch stadion;P2 1q t e;;L=55;velho=1
parque antarctica;A2 1c c c;0 0b6b3a;L=32
olimpico:BR:45;R2 1c c e;0 1f5fae
doble visera;R1 1c c b;0 d01c26
1 y 57;Q1 1q f b;0 d01c26 ffffff
de meer;Q1 4q t b;
highbury;Q2 4q t c;3 d01c26 ffffff =ARSENAL
stadio comunale turim;P1 1c c en;;L=65
pocitos:UY;Q1 1q f bs;;L=8;velho=1
parque central:UY;A1 1q a b;;L=20
charmilles;A1 1q f e;;L=30
pontaise;P1 1c c en;;L=50
hardturm;A1 1q f en;;L=34
cornaredo;P1 1q f bnr;;L=30
malmo stadion;P1 1c c e;;L=30
orjans vall;P1 1q a b;;L=14
idrottsparken;U1 1q f b;;L=20
arosvallen;P1 1q f b;;L=11
jernvallen;P1 1q f bv;;L=20
rimnersvallen;P1 1q f bv;;L=14
olympiastadion helsingborg;P1 1q a bs;;L=26
ryavallen;P1 1q f bv;;L=15
eyravallen;P1 1q f b;;L=13
tunavallen;P1 1q f b;;L=22
carlos dittborn;P1 0 c dsb;;L=17
estadio nacional santiago;P1 1c c cn;0 d01c26;L=66
sausalito;A1 1c c bm;;L=20
el teniente;A1 1c f bn;;L=18
ayresome;Q1 4q t bm;;L=40
roker park;Q1 4q t bs;;L=45
white city;P1 4q t c;;L=70
nemesio diez|luis dosal|toluca 70;A2 1c c en;0 d01c26;L=30
nou camp leon|estadio leon;A2 1c c em;0 1f7a43;L=33
irapuato|sergio leon;A2 1c c bm;;L=32
tres de marzo;A1 1c c em;0 f2c300 d01c26;L=25
neza 86;P1 1c c c;;L=28
tecnologico monterrey;A1 1c c em;0 1f5fae;L=33
parkstadion;P1 1m c v;0 1f5fae;L=70
jose maria minella;P2 1c c bs;;L=40
chateau carreras;P2 1c c v;0 3b7fc4;L=46
ciudad de mendoza|malvinas argentinas;A1 0 c vn;;L=40
carlos tartiere;A2 1c c em;0 1f5fae;L=22
nuevo estadio elche;A2 1c c e;0 1f7a43;L=50
jose zorrilla;A1 1c c e;0 4b2a86;L=30
luis casanova;A3 1c c c;0 ef7d1a;L=49
romareda;A1 1c c e;0 1f5fae;L=40
rico perez;A2 1c c es;0 1f5fae;L=32
sarria;Q2 1c c c;0 1f5fae;L=40
vicente calderon;A2 1c c cr;2 d01c26 ffffff 1f5fae;L=65
stadio comunale florenca;A1 1c c em;0 4b2a86;L=41
delle alpi;P3 4s v en;0 1f5fae;L=69
sant elia;P2 0 c es;0 d01c26 1f5fae;L=40
la favorita;A2 1c c cm;0 f7b6c8;L=36
silverdome;C2 5m v v;0 1f5fae;L=77,fixo=1
stanford stadium;R1 0 v vm;0 8c1515;L=84
cotton bowl;R2 0 c e;0 ef7d1a;L=63
foxboro;R1 0 v v;0 12305c;L=54
giants stadium|estadio giants;C3 0 c v;0 d01c26;L=75
rfk;R2 4c c r;0 f2c300;L=53
citrus bowl;C2 0 c e;0 ef7d1a;L=61
mosson;A2 4t c v;0 1f5fae ef7d1a;L=34
parc lescure;R1 4c a c;0 12305c;L=35
stade de toulouse;R2 1c c er;0 4b2a86;L=36
munsu;C2 4s v v;0 1f5fae;L=43
busan asiad;P3 4m c em;0 3b7fc4;L=54
gwangju;P2 2a c e;0 d01c26;L=42
suwon;C2 2s v c;1 1f5fae d01c26 f2c300;L=43
niigata;P2 4a v er;0 ef7d1a;L=42
kashima;C2 4t c vs;0 d01c26;L=40
kobe|wing stadium;C2 2a v cs;0 1b1b1b;L=40
jeonju;C2 4s v e;0 1f7a43;L=42
jeju;C2 1s v bsm;0 ef7d1a;L=42
incheon;P2 4m v c;0 3b7fc4;L=50
miyagi;P2 1a c vm;0 1f7a43;L=49
oita;P2 5t v v;0 3b7fc4;L=43
daejeon;C2 4t v em;0 b9c0c6;L=40
ecopa;P2 4m c vm;0 1f7a43;L=50
nagai;P2 4t c c;0 b01c4e;L=50
arena aufschalke;C2 5m v v;0 1f4f9c ffffff;L=60;x=2f63b5
zentralstadion;A2 4t v vr;1 1f5fae 3b7fc4 b9c0c6;L=44
nelson mandela bay;R2 4m p br;0 ef7d1a;L=42
royal bafokeng;P1 1t c b;0 1f7a43;L=42
peter mokaba;C2 2c c b;0 1f7a43;L=41
free state;R2 1c c b;0 ef7d1a;L=40
mbombela;C2 4t v v;2 1b1b1b f2f2f2;L=40
arena de sao paulo;C2 2t v e;0 f2f2f2 1b1b1b;L=63;l=1,.8,1,.8;x=eef0f0
central stadium ekaterinburg|central stadium ecaterimburgo;R2 4t a c;0 ef7d1a;L=33
kazan arena;C2 4m v r;0 1f7a43;L=42
mordovia;R2 4t p er;1 d01c26 ef7d1a f2f2f2;L=41
kaliningrad;C2 4t v er;0 1f5fae;L=33
cosmos arena|samara;R2 4m p e;0 3b7fc4;L=41;x=b9c4cc
rostov;C2 4t v er;1 1f5fae f2c300 1f7a43;L=43
nizhny;R2 4t c cr;1 1f5fae 3b7fc4 f2f2f2;L=43;k=e9f1f6
volgograd;R2 4m p cr;0 3b7fc4;L=43
levi s;C3 0 v e;0 8b1220;L=68
nrg;C3 5t v c;0 12305c;L=68
lincoln financial;C3 2t v cr;0 0b4a3a;L=69
hard rock;C3 4m v v;0 1a9aa0;L=65
arrowhead;R3 0 c v;0 d01c26;L=73
jamor|estadio nacional do jamor;U1 0 a vm;0 d9dcdf;L=37;velho=1
grand stade hassan;R3 4m p v;0 d01c26 1f7a43
estadio hidalgo:MX;A2 1t v m;0 12305c f2f2f2`.split('\n').map(l=>{ const [ks,m,s='',...ex]=l.split(';'); return {ks:ks.split('|').map(k=>k.split(':')),m:m.trim(),s:s.trim(),ex:ex.map(z=>z.trim()).filter(Boolean)}; });
const norma=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,' ').trim().toLowerCase(), hash=s=>{ let h=2166136261; for (let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619); return h>>>0; };
const cl=(x,a,b)=>x<a?a:x>b?b:x, memo=new Map();
// o nome mais comprido que casa ganha; o país e o mínimo de lugares (em mil) desempatam nomes repetidos
function fato(nome,pais,lug=99999){ const n=' '+norma(nome)+' ', k=n+pais+(lug>>13); if (memo.has(k)) return memo.get(k); let r=null, tm=0; if (n.trim()) for (const f of FATOS) for (const [t,p,mi] of f.ks) if (t.length>tm&&n.includes(' '+t)&&(!p||pais.startsWith(p))&&(!mi||lug>=mi*1000)){ r=f; tm=t.length; } memo.set(k,r); return r; }
const letra=(m,e)=>{ const [f,c,x,y]=m.split(' '); e.f=f[0]; e.n=+f[1]||1; e.c=+c[0]; e.r=c[1]||e.r||'t'; if (x) e.x=x; if (y) e.y=y; };
const PELE={la:'BR AR UY PY CL PE BO EC CO VE MX CR PA HN GT SV NI CU DO HT JM TT PR SR GY CV AO MZ PT ES IT GR HR ME AL MT CY'.split(' '),uk:['GB-ENG','GB-SCT','GB-WLS','GB-NIR','IE','NL','BE','DK'],na:['US','CA','AU','NZ'],ar:'SA AE QA KW BH OM YE IQ IR SY JO LB PS EG LY TN DZ MA MR SD AF PK TM UZ TJ'.split(' '),as:'JP KR CN KP TW HK SG MY TH VN ID PH IN BD LK MM KH LA MN'.split(' '),af:'NG GH CI SN CM ZA KE UG TZ ET ZM ZW ML BF NE GN SL LR TG BJ GA CG CD RW BI SO MW MG BW NA LS SZ GM GW TD CF ER DJ'.split(' ')};
const pele=p=>Object.keys(PELE).find(k=>PELE[k].includes(p))||'eu';
// a ficha: nome, lug: lugares, pais, cores [a,b], sigla: o que vai escrito nas cadeiras, x: [código do lugar, ano em que abriu], ano: o da partida, tipo: o que a pessoa escolheu para o estádio dela
function ficha({nome='',onde='',lug,reserva=12000,pais='BR',cores=['2f63b5','ffffff'],sigla='',x=[],ano=2026,tipo,semFato}={}){ const F=semFato?null:fato(nome+(onde?' '+onde:''),pais,lug); lug=lug||(F?.ex.find(z=>/^L=/.test(z))?.slice(2)||0)*1000||reserva; const h=hash(norma(nome)||sigla||'x'), q=n=>((h>>>n)&1023)/1023, pa=pele(pais), cod=x[0]||'', ab=x[1]||0, novo=ab?ab>=1997:q(3)<.34, e={nome,cid:onde,lug,pa,co:cores.slice(0,2),sem:h%9973,g:8+q(5)*28,ag:-Math.PI/2+(q(9)-.5)*1.5};
  e.y=cod.replace('P','')||(lug>34000?'e':lug>9000?'be':q(7)<.5?'b':'v'); if (pa==='ar'&&!/[cebvd]/.test(e.y)) e.y+='d';
  const pista=cod.includes('P'), g=lug/1000; let f,n=g>24?2:1,c,r,fx;
  if (pista){ f='P'; n=g>36?2:1; c=novo&&g>30?4:g>8?q(2)<.25?2:1:q(2)<.6?1:0; r=novo?'t':'c'; fx=novo?'v':pa==='eu'&&q(4)<.35?'a':'c'; }
  else if (pa==='uk'){ if (g<7){ f='Q'; c=1; r='q'; fx='f'; e.l=[1,q(1)<.5?.42:.3,q(4)<.6?.5:.35,.36]; } else if (novo){ f='C'; c=4; r='t'; fx=q(1)<.45?'t':'v'; } else { f='Q'; c=4; r='q'; fx='t'; n=g>21?2:1; e.l=[1,.55+q(1)*.35,.6+q(4)*.35,.5+q(6)*.35]; } }
  else if (g<4.5){ f='Q'; c=1; r='q'; fx='f'; e.l=[1,q(1)<.4?.4:0,q(4)<.5?.5:.34,q(6)<.4?.4:0]; }
  else if (g<13){ f=q(1)<.3?'U':q(1)<.52?'Q':'A'; c=novo&&q(2)<.5?4:q(2)<.86?1:0; r=novo?'t':q(4)<.5?'c':'q'; fx=novo?'v':q(6)<.3&&(pa==='la'||pa==='eu')?'a':q(6)<.62?'f':'c'; if (f==='Q') e.l=[1,.6,.8,.6]; }
  else if (g<30){ f=novo?q(1)<.7?'C':'A':q(1)<.2?'U':q(1)<.34?'R':'A'; c=novo?4:q(2)<.72?1:q(2)<.86?2:0; r=novo?'tms'[q(4)*3|0]:'c'; fx=novo?'vgp'[q(6)*3|0]:q(6)<.18&&ab&&ab<1945?'a':'c'; }
  else { f=novo?q(1)<.55?'C':q(1)<.8?'R':'A':q(1)<.45?'R':'A'; n=novo&&g>44||g>62?3:2; c=novo?4:q(2)<.6?1:q(2)<.8?4:0; r=novo?'tms'[q(4)*3|0]:'c'; fx=novo?'vgpc'[q(6)*4|0]:'c'; }
  Object.assign(e,{f,n,c,r,x:fx}); const antigo=!novo&&g<16&&pa!=='uk'&&q(8)<.45; e.velho=antigo?1:0; e.s={m:g>9?[0,3,1,3,2,0,4,3][h%8]:[0,0,2][h%3],c:cores.slice(0,2),t:sigla}; e.te=g>45?2:g>7?1:0;
  if (F){ let m=F.m; for (const z of F.ex){ const v=/^v(\d+)=(.*)/.exec(z); if (v){ if (ano<=+v[1]&&v[2]){ m=v[2]; e.l=null; } continue; } const [k,w]=z.split('='); if (k==='l') e.l=w.split(',').map(Number); else if (k==='k') e.kt=w; else if (k==='x') e.kx=w; else if (k==='velho') e.velho=1; else if (k==='fixo') e.fixo=1; } letra(m,e); if (!F.ex.some(z=>z.startsWith('l='))&&e.f!=='Q') e.l=null; const [cs,t]=F.s.split('='), l=cs.trim().split(' ').filter(Boolean); if (F.s==='velho') e.velho=1; else { if (l.length) e.s={m:+l[0],c:l.slice(1),t:t||sigla}; if (!F.ex.includes('velho=1')) e.velho=0; } }
  else if (pa==='uk'&&e.x==='t') e.kx=['a85c48','b86a50','94503f'][h%3]; else if (e.x==='c') e.k=['a8a8a2','bdb8ac','c9c4b6','9aa09f'][h%4];
  e.led=ano>=2006&&(novo||!!F)&&g>24&&e.n>1?1:0; e.cam=ano>=1990&&e.n>1?1:0;
  if (ano<1990&&!F?.ex.some(z=>z[0]==='v')){ if (e.c>3) e.c=g>50?2:1; if ('mts'.includes(e.r)) e.r='c'; if ('gpv'.includes(e.x)) e.x=g>30?'c':'a'; e.kx=e.kt=undefined; } if (ano<1996) e.te=ano<1970?0:Math.min(1,e.te); if (ano<1970) e.velho=1; if (ano<1980&&!F?.ex.some(z=>z[0]==='v')) e.s={m:0,c:['a39c8e'],t:''};
  if (tipo) Object.assign(e,tipo,{s:{...e.s,...tipo.s}}); return e; }
// ---------- jogos em campo neutro ----------
// nome, cidade, país e lugares. Primeiro as finais que já têm palco marcado de verdade; depois o palco sai da competição e do ano, sempre o mesmo para o mesmo jogo
const lista=s=>s.split(';').map(l=>{ const [n,c,p,g]=l.trim().split('|'); return {n,c,p,lug:+g}; });
const PALCOS={E:lista('Wembley|Londres|GB-ENG|90000;Estadio Metropolitano|Madri|ES|70692;Allianz Arena|Munique|DE|75024;Puskás Aréna|Budapeste|HU|67215;Stade de France|Saint-Denis|FR|80698;Stadio Olimpico|Roma|IT|70634;Estádio da Luz|Lisboa|PT|68100;Olympiastadion|Berlim|DE|74475;Atatürk Olimpiyat|Istambul|TR|74753;PGE Narodowy|Varsóvia|PL|58580;Principality Stadium|Cardiff|GB-WLS|73931;Camp Nou|Barcelona|ES|105000;Estádio do Dragão|Porto|PT|50033;Johan Cruyff Arena|Amsterdã|NL|55865;Friends Arena|Solna|SE|50000;Aviva Stadium|Dublin|IE|51711;Stadion Salzburg|Salzburgo|AT|30188'),
S:lista('Maracanã|Rio de Janeiro|BR|78838;Estadio Monumental|Buenos Aires|AR|85018;Estadio Centenario|Montevidéu|UY|60235;Defensores del Chaco|Assunção|PY|42354;Estadio Monumental U|Lima|PE|80093;Monumental Banco Pichincha|Guaiaquil|EC|59283;Estadio Nacional Julio Martínez Prádanos|Santiago|CL|48665;Mario Alberto Kempes|Córdoba|AR|57000;Mané Garrincha|Brasília|BR|72788;Metropolitano Roberto Meléndez|Barranquilla|CO|46692;Mineirão|Belo Horizonte|BR|62000'),
N:lista('Estadio Azteca|Cidade do México|MX|87523;Mercedes-Benz Stadium|Atlanta|US|71000;AT&T Stadium|Arlington|US|80000;MetLife Stadium|East Rutherford|US|82500;Estadio BBVA|Guadalupe|MX|53500;SoFi Stadium|Inglewood|US|70240;Hard Rock Stadium|Miami Gardens|US|65326'),
I:lista('Lusail Stadium|Lusail|QA|88966;King Abdullah Sports City|Jidá|SA|62345;Saitama Stadium|Saitama|JP|63700;Seoul World Cup Stadium|Seul|KR|66704;National Stadium Singapore|Singapura|SG|55000;Japan National Stadium|Tóquio|JP|67750;Bukit Jalil National Stadium|Kuala Lumpur|MY|87411;Khalifa International Stadium|Doha|QA|45857'),
A:lista('Cairo International Stadium|Cairo|EG|75000;FNB Stadium|Joanesburgo|ZA|94736;Prince Moulay Abdellah|Rabat|MA|68700;Hammadi Agrebi Stadium|Radès|TN|60000;Borg El Arab Stadium|Alexandria|EG|86000;Moses Mabhida Stadium|Durban|ZA|55500;Ibn Batouta Stadium|Tânger|MA|75600'),
O:lista('Eden Park|Auckland|NZ|50000;Accor Stadium|Sydney|AU|83500;Allianz Stadium|Sydney|AU|42500;Suncorp Stadium|Brisbane|AU|52500')};
const CASA_DO_PAIS=lista('Wembley|Londres|GB-ENG|90000;La Cartuja|Sevilha|ES|70000;Olympiastadion|Berlim|DE|74475;Stade de France|Saint-Denis|FR|80698;Stadio Olimpico|Roma|IT|70634;Estádio Nacional do Jamor|Oeiras|PT|37593;Hampden Park|Glasgow|GB-SCT|51866;De Kuip|Roterdã|NL|47500;King Baudouin Stadium|Bruxelas|BE|50093;Mané Garrincha|Brasília|BR|72788;Mario Alberto Kempes|Córdoba|AR|57000;Estadio Centenario|Montevidéu|UY|60235;Defensores del Chaco|Assunção|PY|42354;Japan National Stadium|Tóquio|JP|67750;Atatürk Olimpiyat|Istambul|TR|74753;Athens Olympic Stadium|Atenas|GR|69618;PGE Narodowy|Varsóvia|PL|58580;Puskás Aréna|Budapeste|HU|67215;Ernst Happel Stadion|Viena|AT|50865;Wankdorf|Berna|CH|31500;Parken|Copenhague|DK|38065;Friends Arena|Solna|SE|50000;Ullevaal Stadion|Oslo|NO|28000;Aviva Stadium|Dublin|IE|51711;Arena Națională|Bucareste|RO|55634;Luzhniki|Moscou|RU|81000');
const MARCADAS={'ucl 2027':'E1','ucl 2028':'E2','ucl 2029':'E11','sue 2026':'E16','lib 2026':'S2','sul 2026':'S9'};
function sede(j){ const D=MC.D, g=MC.G, C=i=>g.C[i], h=C(j.h), a=C(j.a), pais=c=>cont(c), k=j.k!=null&&g.cups?.find(z=>z.id===j.k), fin=/^final/i.test(j.fase||''), ano=(()=>{ try{ return MC.data(j.s??g.sem,0).getFullYear()||g.ano; }catch(_){ return g.ano||2026; } })(), semente=fin||k&&k.t==='i'?`${j.k} ${ano}`:`${j.k} ${ano} ${[h.n,a.n].sort().join()}`, sai=l=>l[hash(semente)%l.length];
  const m=k&&fin&&MARCADAS[k.id+' '+ano]; if (m) return PALCOS[m[0]][+m.slice(1)]; const ph=pais(h), pa=pais(a), cf=c=>D.conf?.[MC.paisC(c)];
  if (k&&k.t==='n'||ph===pa){ const p=k&&k.t==='n'&&k.p!=null?D.paises[k.p]:ph, x=CASA_DO_PAIS.find(z=>z.p===p); if (x) return x; let b=null, bl=0; for (const c of g.C) if (c&&c.i!==j.h&&c.i!==j.a&&cont(c)===p&&MC.lugares(c)>bl){ b=c; bl=MC.lugares(c); } if (b&&bl>4000) return {n:MC.estadio(b),c:D.X?.[b.i]?.[7]||'',p,lug:bl,dono:b.i}; }
  const r=k&&k.t!=='i'&&k.cf||(cf(h)===cf(a)?cf(h):null); return sai(PALCOS[r]||[...PALCOS.E.slice(0,4),...PALCOS.S.slice(0,2),...PALCOS.N.slice(0,3),...PALCOS.I.slice(0,2)]); }
const neutra=(j,o={})=>{ const s=sede(j), b=s.dono!=null&&MC.G.C[s.dono]; return b?doClube(b,o):Object.assign(ficha({nome:s.n,onde:s.c,lug:s.lug,pais:s.p,cores:['5f676e','b9c0c6'],ano:o.ano||2026}),{cid:s.c}); };
// os países das Copas do Mundo e das finais de clubes, para os estádios que não têm fatos escritos
const PAIS_CIDADE={'Amsterdã':'NL','Lisboa':'PT','Tóquio':'JP','Yokohama':'JP','São Paulo':'BR','Porto Alegre':'BR','Saint-Denis':'FR','Munique':'DE','Kiev':'UA','Doha':'QA','Montevidéu':'UY','Jidá':'SA','Cidade do México':'MX','Guadalajara':'MX','Monterrey':'MX','Toronto':'CA','Vancouver':'CA','Seul':'KR','Busan':'KR','Daegu':'KR','Incheon':'KR','Ulsan':'KR','Suwon':'KR','Jeonju':'KR','Daejeon':'KR','Gwangju':'KR','Seogwipo':'KR','Buenos Aires':'AR','Assunção':'PY','Casablanca':'MA','Rabat':'MA','Marrakech':'MA','Agadir':'MA','Fez':'MA','Tânger':'MA','Porto':'PT'};
const PAIS_COPA={1930:'UY',1934:'IT',1938:'FR',1950:'BR',1954:'CH',1958:'SE',1962:'CL',1966:'GB-ENG',1970:'MX',1974:'DE',1978:'AR',1982:'ES',1986:'MX',1990:'IT',1994:'US',1998:'FR',2002:'JP',2006:'DE',2010:'ZA',2014:'BR',2018:'RU',2022:'QA',2026:'US',2030:'ES'};
const daCopa=(onde,ano,cores,g)=>{ const [n='',c='']=onde||[], e=ficha({nome:n,onde:c,pais:PAIS_CIDADE[c]||PAIS_COPA[ano]||'US',cores:cores||['5f676e','b9c0c6'],ano,reserva:g}); e.aprox=1; return e; };
// as cidades dos times lendários da Ultraliga, que não estão em clubes.json
const LENDAS={'Rio de Janeiro':'Flamengo,Vasco,Botafogo,Fluminense','São Paulo':'São Paulo,Palmeiras,Corinthians','Porto Alegre':'Grêmio,Internacional','Belo Horizonte':'Cruzeiro,Atlético-MG','Buenos Aires':'Boca Juniors,River Plate','Avellaneda':'Independiente','La Plata':'Estudiantes','Montevidéu':'Peñarol,Nacional','Santiago':'Colo-Colo','Medellín':'Atlético Nacional','Madri':'Real Madrid','Milão':'Milan,Inter','Turim':'Juventus','Nápoles':'Napoli','Amsterdã':'Ajax','Munique':'Bayern de Munique','Manchester':'Manchester United,Manchester City','Londres':'Arsenal,Chelsea','Dortmund':'Borussia Dortmund','Lisboa':'Benfica','Paris':'Paris Saint-Germain','Barcelona':'Barcelona','Liverpool':'Liverpool','Santos':'Santos','Porto':'Porto'}, cidLenda=c=>{ const n=(c.nb||c.n).replace(/ \d{4}$/,''); return Object.keys(LENDAS).find(k=>LENDAS[k].split(',').includes(n))||''; };
// o estádio de um clube do jogo
const cont=c=>{ try{ const p=MC.paisC(c); return String(typeof p==='number'?MC.D.paises[p]:p||'BR'); }catch(_){ return 'BR'; } };
// os fatos de clubes.json achados pelo nome, para os times que vêm de fora da carreira (partida rápida, Ultraliga)
const NOMES=new Map(); function usar(X){ NOMES.clear(); for (const r of X||[]) if (r&&r[0]&&r.length>5){ const k=norma(r[0]), v=NOMES.get(k); if (v) v.push(r); else NOMES.set(k,[r]); } }
const linha=(nome,lug)=>{ const l=NOMES.get(norma(nome)); return l?l.find(r=>r[1]===lug)||(l.length===1?l[0]:null):null; };
// obra: o que o clube mudou no estádio (obras.js). Com cru vale o estádio de antes das obras
function doClube(c,{ano,kit,tipo,cru,obra}={}){ const a=ano||c.era||2026, k=kit||UNI.kit(c,a,0); if (c.sg&&c.xt) return daCopa([c.xt[0],''],c.ka||a,[k.a,k.b],c.xt[1]); const cl=c.era?cidLenda(c):'', V=obra||!cru&&MC.OB?.visual(c)||null, l0=V?.l0||MC.OB?.de(c.i)?.l0||MC.lugares(c), nm=V?.novo?V.novo.nome:c.xt?.[0]||MC.D.X?.[c.i]?.[0]||'Estádio '+MC.art(c,'do'); let X=V?.novo?null:!c.xt&&MC.D.X?.[c.i]?.length>5?MC.D.X[c.i]:linha(nm,l0); if (cl&&X&&X[7]&&X[7]!==cl) X=null; // outro estádio com o mesmo nome, em outra cidade
 const e=ficha({nome:nm,onde:cl,lug:V?.novo?V.lug:l0,semFato:!!V?.novo,pais:cont(c),cores:[k.a,k.b],sigla:(c.nb||c.n).toUpperCase(),x:V?.novo?['',V.novo.ano]:X?X.slice(5,7):[],ano:V?.novo?Math.max(a,2027):c.era||a,tipo:tipo||V?.tipo}); if (X){ e.cid=X[7]||e.cid; e.ab=X[6]||0; e.rec=X[8]||0; if (e.ab>(c.era||9999)) e.ab=e.rec=0; if (c.era<1970) e.rec=0; } if (V){ e.lug=V.lug; e.lb=V.l0; if (V.ct!=null){ e.ct=V.ct; if (V.ct<.84) e.s={m:0,c:['b2afa6'],t:''}; } if (V.nome) e.nome=V.nome; if (V.ob) e.ob=V.ob; if (V.novo){ const F=MC.D.X?.[c.i]; e.cid=F?.[7]||e.cid; e.ab=V.novo.ano; } } // estádio refeito depois, ou recorde que ainda não existia
  return e; }
const geral=o=>ficha({nome:o.placas?.[0]||'',lug:Math.round(2500*32**((o.tam??3)/5)),cores:[o.kits[0].k.a,o.kits[0].k.b],sigla:o.nomes?.[0]||'',ano:o.era||2026});
// o jogo é em estádio de teto que fecha? Com chuva ou neve lá fora, a partida fica seca
const teto=jg=>{ try{ const g=MC.G, e=MC.naCopa()?daCopa(jg.onde,g.a):jg.neutro?neutra(jg,{ano:g.ano}):doClube(g.C[jg.h],{ano:g.ano}); return e.c===5; }catch(x){ return false; } };
return {ficha,geral,usar,doClube,sede,neutra,daCopa,teto,fato,norma,hash,FATOS};
})();
if (typeof module!=='undefined') module.exports=ARENAS;
