// Jogadores fictícios. Completam os clubes que têm poucos jogadores na base livre, ou o jogo todo quando não há base.
// Tudo sai de um sorteio fixo por clube, então o mesmo clube tem sempre o mesmo elenco.
'use strict';
const ELENCOS=(()=>{
const N={
br:['Lucas Gabriel Matheus Pedro João Rafael Felipe Bruno Gustavo Vinícius Thiago Diego Caio Igor Renan Wesley Davi Murilo Luan Everton','Silva Santos Oliveira Souza Lima Pereira Ferreira Costa Rodrigues Almeida Nascimento Araújo Ribeiro Carvalho Gomes Martins Rocha Barbosa Dias Moreira Cardoso Teixeira Batista Freitas'],
pt:['João Tiago Diogo Rúben Gonçalo André Rui Nuno Miguel Francisco Tomás Bernardo Ricardo Hugo Fábio Sérgio','Silva Santos Ferreira Pereira Oliveira Costa Rodrigues Martins Sousa Fernandes Gonçalves Marques Almeida Pinto Teixeira Moreira Correia Mendes Nunes Vieira Monteiro Lopes'],
es:['Juan Carlos Diego Luis Javier Sergio Álvaro Pablo Martín Nicolás Santiago Matías Facundo Emiliano Iker Marcos Rodrigo Adrián Tomás Joaquín','García Rodríguez Martínez López González Fernández Pérez Sánchez Ramírez Torres Flores Díaz Romero Álvarez Ruiz Herrera Medina Aguirre Castro Ortiz Silva Núñez Vega Molina'],
en:['Jack Harry Tom James Oliver Charlie Ben Ryan Liam Callum Lewis Connor Josh Kyle Mason Luke Jordan Aaron Nathan Sam','Smith Jones Taylor Brown Williams Wilson Johnson Davies Robinson Wright Thompson Evans Walker White Roberts Green Hall Wood Clarke Turner Hill Cooper Ward Murray'],
fr:['Lucas Hugo Théo Mathis Enzo Antoine Maxime Alexandre Quentin Baptiste Adrien Romain Florian Kévin Valentin Jules','Martin Bernard Dubois Thomas Robert Richard Petit Durand Leroy Moreau Simon Laurent Lefebvre Michel David Bertrand Roux Vincent Fournier Morel Girard Lambert'],
de:['Lukas Leon Jonas Felix Maximilian Niklas Tim Florian Tobias Marco Jan Philipp Moritz David Simon Fabian','Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann Koch Bauer Richter Klein Wolf Schröder Neumann Schwarz Zimmermann Braun Krüger Hofmann'],
it:['Lorenzo Matteo Andrea Marco Alessandro Davide Federico Luca Simone Nicolò Riccardo Francesco Gabriele Stefano Giacomo Filippo','Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco Bruno Gallo Conti De Luca Costa Giordano Mancini Rizzo Lombardi Moretti Barbieri Fontana'],
nl:['Daan Sem Lars Thijs Jesse Bram Ruben Stijn Sven Joost Niels Tim Jeroen Wout Robin Milan','de Jong Jansen de Vries van den Berg Bakker van Dijk Visser Smit Meijer de Boer Mulder de Groot Bos Vos Peters Hendriks van Leeuwen Dekker Brouwer Maes Claes Willems'],
no:['Emil Oscar Anton Viktor Erik Magnus Kristian Henrik Jonas Mathias Lars Andreas Sander Fredrik Simon Mikkel','Johansson Andersson Hansen Olsen Nilsson Larsen Eriksson Pedersen Kristiansen Berg Persson Jensen Nielsen Lund Dahl Lindberg Holm Strand Halvorsen Sørensen'],
fi:['Eetu Onni Joonas Lauri Ville Mikko Antti Teemu Juho Aleksi','Virtanen Korhonen Mäkinen Nieminen Laine Heikkinen Koskinen Järvinen Lehtonen Saarinen Salonen Niemi'],
pl:['Jakub Kacper Mateusz Piotr Paweł Kamil Michał Szymon Bartosz Dawid Tomasz Adam','Nowak Kowalski Wiśniewski Wójcik Kowalczyk Kamiński Lewandowicz Zieliński Szymański Woźniak Dąbrowski Kozłowski Jankowski Mazur Krawczyk'],
cz:['Jan Tomáš Jakub Lukáš Ondřej Martin Petr Michal Filip Matěj Marek Adam','Novák Svoboda Novotný Dvořák Černý Procházka Kučera Veselý Horák Němec Marek Pokorný Hájek Kováč Varga'],
sl:['Marko Nikola Luka Stefan Ivan Filip Milan Aleksandar Dino Petar Mateo Ante Bojan Dejan','Jovanović Petrović Nikolić Marković Horvat Kovačević Babić Marić Popović Ilić Pavlović Knežević Vuković Novaković Dimitrov Ivanov Georgiev Kovač'],
ru:['Aleksandr Dmitri Ivan Maksim Nikita Sergei Andrei Artem Danil Kirill Yegor Oleh Vladyslav Bohdan','Ivanov Smirnov Kuznetsov Popov Sokolov Lebedev Kozlov Novikov Morozov Petrov Volkov Shevchuk Kovalenko Bondarenko Tkachenko Kravchenko Boyko'],
ba:['Jānis Mārtiņš Tomas Lukas Karl Rasmus Markus Matas Kristaps Oskar','Bērziņš Kalniņš Ozols Kazlauskas Petrauskas Jankauskas Tamm Saar Sepp Mägi Liepiņš Balčiūnas'],
ro:['Andrei Alexandru Ionuț Florin Mihai Cristian Răzvan Darius Vlad Denis','Popescu Ionescu Popa Radu Dumitru Stan Stoica Gheorghe Marin Tudor Dobre Barbu Munteanu Rusu'],
hu:['Bence Máté Ádám Dániel Balázs Zoltán Gergő Márk Dávid Péter','Nagy Kovács Tóth Szabó Horváth Varga Kiss Molnár Németh Farkas Balogh Papp'],
gr:['Giorgos Dimitris Kostas Nikos Vasilis Christos Panagiotis Andreas Giannis Thanasis','Papadopoulos Georgiou Nikolaidis Pappas Dimitriou Ioannou Oikonomou Vlachos Angelopoulos Karagiannis Christou Makris'],
al:['Ardit Endrit Arbër Klaus Erion Labinot Florian Besnik Armando Kristi','Hoxha Shehu Krasniqi Gashi Berisha Dervishi Kola Leka Marku Bytyqi Morina Basha'],
tr:['Emre Burak Mert Arda Kerem Ozan Yusuf Cenk Oğuz Hakan Rəşad Elvin','Yılmaz Kaya Demir Şahin Çelik Yıldız Aydın Öztürk Arslan Doğan Kılıç Aslan Polat Məmmədov Əliyev'],
ge:['Giorgi Luka Nika Levan Davit Irakli Saba Tornike','Beridze Kapanadze Gelashvili Maisuradze Giorgadze Lomidze Kvaratskhelidze Tsiklauri Mchedlidze Khutsishvili'],
am:['Artur Hayk Tigran Narek Gevorg Edgar Aram Karen','Grigoryan Hakobyan Sargsyan Harutyunyan Hovhannisyan Petrosyan Vardanyan Avetisyan'],
il:['Omer Yonatan Itay Eran Dor Nir Amit Guy Roi Tomer','Cohen Levi Mizrahi Peretz Biton Dahan Avraham Friedman Azoulay Katz Shapira Golan'],
ar:['Ahmed Mohammed Ali Omar Youssef Khalid Hassan Ibrahim Karim Salem Abdullah Fahad Amine Walid Mahmoud Nasser','Hassan Al-Harbi Al-Qahtani Mansour Saleh Benali Haddad Al-Dosari Farouk Khalil Nasr Al-Mutairi Bouzid Cherif Trabelsi El-Sayed Al-Balushi Jaber'],
ir:['Mehdi Ali Reza Hossein Amir Saeid Milad Farhad Rustam Parviz','Hosseini Ahmadi Karimi Rahimi Moradi Jafari Rezaei Mohammadi Sharifi Rahmonov Nazarov'],
uz:['Aziz Jasur Otabek Sardor Rustam Timur Daniyar Bekzat Nurlan Ruslan','Karimov Rakhimov Yusupov Abdullaev Ismailov Akhmetov Suleimenov Omarov Tursunov Nurmatov'],
jp:['Haruto Yuto Sota Ren Takumi Kaito Daiki Shota Ryo Kenta Yuki Hiroki','Sato Suzuki Takahashi Tanaka Watanabe Ito Yamamoto Nakamura Kobayashi Kato Yoshida Yamada Sasaki Matsumoto Inoue Kimura'],
kr:['Min-jun Seo-jun Ji-ho Hyun-woo Jun-ho Dong-hyun Seung-min Tae-yang Woo-jin Sang-hoon','Kim Lee Park Choi Jung Kang Cho Yoon Jang Lim Han Oh'],
cn:['Wei Jie Hao Lei Peng Tao Jun Yang Bin Long','Wang Li Zhang Liu Chen Yang Zhao Huang Zhou Wu Xu Sun'],
th:['Somchai Thanawat Nattapong Chanathip Supachai Kritsada Anan Worachit','Srisuk Wongsa Chaiyo Suksan Boonmee Phromma Saetang Kaewkla'],
id:['Andi Budi Rizky Dimas Fajar Ilham Bayu Agus Yoga Hafiz','Santoso Wijaya Saputra Pratama Hidayat Nugroho Setiawan Kurniawan Ramadhan Putra'],
vn:['Minh Tuan Hung Duc Quang Hai Long Thanh Cong Dat','Nguyen Tran Le Pham Hoang Phan Vu Dang Bui Do'],
in:['Rahul Arjun Rohit Aman Vikram Sandeep Anil Karan Suresh Imran','Singh Kumar Sharma Das Roy Fernandes Nair Khan Chhetri Gupta Rai Hossain'],
af:['Moussa Ibrahima Ousmane Cheikh Abdoulaye Mamadou Seydou Boubacar Serge Yannick Junior Patrick Franck Christian','Diallo Traoré Koné Ndiaye Diop Camara Touré Coulibaly Keita Sow Ouattara Mbemba Ngoma Bamba Sarr Cissé Kouassi Eto Mbala'],
ae:['Emmanuel Samuel Daniel Joseph Kwame Chinedu Thabo Sipho Peter Victor John Michael Blessing Tunde','Okafor Mensah Dlamini Mokoena Adeyemi Owusu Banda Phiri Nkosi Eze Okoro Boateng Asante Musa Mutasa Otieno Tesfaye']};
for (const k in N) N[k]=N[k].map((t,i)=>i&&(k==='nl'||k==='it')?t.replace(/\b(de|van den|van|De) /g,(m)=>m.trim().replace(/ /g,'_')+'_').split(' ').map(x=>x.replace(/_/g,' ')):t.split(' '));
const DE={br:'BR',pt:'PT AO CV GW MZ ST',es:'ES AR UY CL CO PY PE EC BO VE MX PA CR HN GT SV DO CU NI PR GQ AD GI',en:'GB-ENG GB-SCT GB-NIR GB-WLS IE US CA AU NZ JM TT BM BB KN AG GY LC GD VC TC MS',fr:'FR LU HT GP MQ GF MF NC YT',de:'DE AT CH LI',it:'IT SM MT',nl:'NL BE SR CW BQ SX',no:'SE NO DK IS FO',fi:'FI',pl:'PL',cz:'CZ SK',sl:'RS HR SI ME BA MK BG',ru:'RU UA BY',ba:'LV LT EE',ro:'RO MD',hu:'HU',gr:'GR CY',al:'AL XK',tr:'TR AZ',ge:'GE',am:'AM',il:'IL',ar:'SA QA AE OM BH KW IQ JO LB SY EG LY DZ TN MA PS YE SD MR SO KM',ir:'IR AF TJ',uz:'UZ KZ KG TM MN',jp:'JP',kr:'KR KP',cn:'CN TW HK SG',th:'TH',id:'ID MY PH',vn:'VN',in:'IN BD LK PK MU',af:'SN CI ML GN BF TG BJ NE CM CD CG GA CF TD BI RW MG',ae:'NG GH KE ZA ZM ZW TZ UG ET GM SL LR NA MW BW SZ LS SS ER VU'};
const GR={}; for (const k in DE) DE[k].split(' ').forEach(p=>GR[p]=k);
// nível médio da primeira divisão de cada país, estimado para o jogo
const NIV={'GB-ENG':78,ES:76,IT:76,DE:75,FR:74,BR:71,PT:70,NL:70,AR:69,BE:69,TR:69,SA:69,MX:67,US:66,RU:67,GR:66,AT:66,CH:66,DK:66,CZ:65,'GB-SCT':65,HR:64,UA:64,PL:64,NO:64,JP:64,CO:64,UY:64,EC:64,RS:63,SE:63,KR:63,PY:63,IL:63,CL:62,RO:62,HU:62,CY:62,QA:62,AE:62,PE:61,EG:61,MA:61,IR:61,BG:60,AU:60,CR:59,DZ:59,TN:59,ZA:58};
const CONF={E:55,S:59,N:54,A:53,I:52}, QUEDA=[0,0,8,14,19,23];
const GRANDES=new Set('Flamengo|Palmeiras|Real Madrid|Barcelona|Atlético de Madrid|Manchester City|Manchester United|Liverpool|Arsenal|Chelsea|Tottenham|Bayern de Munique|Borussia Dortmund|Juventus|Inter|Milan|Napoli|Paris Saint-Germain|Marselha|Porto|Benfica|Sporting CP|Ajax|PSV|Feyenoord|Boca Juniors|River Plate|Corinthians|São Paulo|Galatasaray|Fenerbahçe|Celtic|Rangers|Al-Hilal|Olympiacos|Club América|Peñarol|Nacional'.split('|'));
const VAGAS=['A','A','A','B','BG','C','C','C','CB','D','DH','E','EF','E','F','FE','FI','I','IF','J','JG','K','KH','L','L','LK'];
function sorteio(s){ return ()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const MIN=23;
function gerar(m,reais=[],ano=2027){ const o=reais.slice(), tem=m.clubes.map(()=>[]); reais.forEach(j=>{ if (j[8]>=0) tem[j[8]].push(j); }); m.fic=reais.length>0; m.clubes.forEach((c,i)=>{ const l=m.ligas[c[1]], p=m.paises[l[1]], r=sorteio(i*7919+17), um=a=>a[Math.floor(r()*a.length)];
    const base=(NIV[p]??CONF[m.conf[l[1]]]??54)-(QUEDA[l[2]]??23)+(r()+r()+r()-1.5)*2.6+(GRANDES.has(c[0])?6:0);
    let vagas=VAGAS; const at=tem[i]; if (at.length){ if (at.length>=MIN) return; vagas=VAGAS.slice(); for (const j of at){ const k=vagas.findIndex(v=>v[0]===j[2][0]); vagas.splice(k>=0?k:vagas.length-1,1); } vagas=vagas.slice(0,MIN-at.length); }
    for (const v of vagas){ const fora=r()<(l[2]===1?.24:.1), na=fora?um(['BR','AR','ES','FR','NL','DE','PT','UY','CO','NG','SN','HR','RS','DK','GH','CI','MA','GB-ENG','US','JP']):p, g=N[GR[na]||'en'], id=17+Math.floor(Math.pow(r(),.9)*19), curva=id<21?-7+(id-17)*1.3:id<24?-1.8+(id-21)*.6:id>32?-(id-32)*.9:.6;
      const f=Math.round(Math.max(34,Math.min(94,base+curva+(r()+r()+r()-1.5)*7))), pot=id<27?Math.min(97,Math.round(f+Math.pow(r(),1.6)*(27-id)*1.9)):f;
      o.push([um(g[0])+' '+um(g[1]),Math.max(0,m.paises.indexOf(na)),v,ano-id,f,pot,r()<.24?1:0,ano+Math.floor(r()*4),i,-1]); } }); return o; }
return {gerar};
})();
if (typeof module!=='undefined') module.exports=ELENCOS;
