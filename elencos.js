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
// nomes comuns nos países que entraram depois. O traço baixo junta nomes de duas palavras
const N2={
kh:['Sok Chan Keo Chea Heng Kim Ly Mao Meas Nhem Prak Sam Seng Sim Sin Som Tep Thon Yin','Dara Piseth Rithy Sophal Vanna Visal Bunroeun Makara Phearath Ratanak Samnang Sokha Sovann Veasna Virak'],
mm:['Aung Kyaw Zaw Win Htet Thiha Min Ye Naing Than Nay Hein Kaung Myo Thu Yan Pyae Zin','Min_Htut Naing_Oo Zin_Tun Lin_Aung Moe_Aung Thu_Win Htet_Paing Ko_Oo Myint_Tun Kyaw_Thu Linn_Htet Win_Naing Soe_Lin'],
la:['Bounthavy Khampheng Soukaphone Phithack Anousone Kydavone Sisavad Thipphachanh Somxay Phouthone Aphixay Khamla Bounmy','Vongsa Souvannasane Phommavong Sayavong Keohanam Inthavong Xaysombath Douangmala Chanthavong Sengsavang Luanglath Sisouphan'],
mv:['Ali Ahmed Ibrahim Hassan Hussain Mohamed Ismail Hamza Adam Naif Akram Nizam Shahid','Rasheed Waheed Naseem Shareef Ibrahim Mohamed Saeed Abdulla Hassan Umar Faisal Nashid Yoosuf Latheef'],
np:['Bikash Sunil Rohit Nabin Suman Bimal Aayush Kiran Sanjib Prakash Dipesh Manish Arik Roshan','Shrestha Tamang Gurung Magar Rai Limbu Thapa Bista Lama Chaudhary Karki Shahi Basnet Ghimire'],
bt:['Tshering Karma Kinley Dorji Jigme Kencho Nima Sonam Tandin Ugyen Yeshey Phuntsho Namgyel','Dorji Wangchuk Tshering Wangdi Gyeltshen Tenzin Penjor Namgay Rinchen Norbu Zangpo Lhendup'],
tl:['João Rufino Nelson Filomeno Elias Agostinho Jaimito Zenivio Paulo Cristóvão José Domingos Mário','Viegas Barreto Mesquita da_Costa Freitas Soares Guterres Ximenes Belo Fernandes Gusmão Martins Alves'],
fj:['Sitiveni Epeli Josaia Ilaitia Semi Waisake Kolinio Rajesh Ravinesh Praveen Ashnil Shivam Timoci Savenaca','Waqa Vakatawa Singh Kumar Prasad Raju Lal Nand Tabua Nawatu Radrigai Tuilagi Naivalu Cakau'],
me:['Emmanuel Raphael Tommy Kevin Brian Nigel Micah Clement Michael Jonas Philip Raymond George Moses','Kaua Kaltak Kalo Tari Naprapol Taro Fo_o Maelasi Waita Komboi Wapi Pokana Simon Aisa Mou'],
po:['Sione Tevita Semisi Viliami Pita Filipe Lopeti Manu Teva Iosefa Malakai Samuelu Paulo Tomasi Mikaele','Leota Vea Tupou Lepa Taua Fonua Moala Tafuna Havea Malo Tuisuga Faleolo Tauiliili Fifita Siaosi'],
ta:['Heimano Tauhiti Manuarii Hiro Raimana Tamatoa Steevy Teiki Moana Jean-Yves Rainui Viriamu','Tehei Tihoni Mairau Teriitahi Tetuanui Faatau Salem Wajoka Hnaije Kai Waneux Haudra Maufene Tepa'],
gl:['Malik Nick Karsten Patrick Frederik Aputsiaq Inuk Nuka Pavia Hans Minik Jonas','Petersen Olsen Kreutzmann Berthelsen Møller Jensen Heilmann Lynge Frederiksen Thomassen Kleist Lund'],
sw:['Abdallah Salum Hamisi Juma Khamis Seif Suleiman Omary Ramadhani Yusuf Bakari Idrissa Hassan Shaaban','Khamis Salum Juma Yahya Kassim Hamad Abdi Haji Makame Ally Nassor Mwinyi Mohamed Mushi Kapombe'],
er:['Yonas Filmon Samuel Robel Henok Abel Medhanie Nahom Merhawi Amanuel Bereket','Tesfay Ghebremichael Haile Tekle Habtemariam Berhane Weldu Yemane Kidane Solomon Araya'],
so:['Abdi Mohamed Ahmed Hassan Omar Ismail Yusuf Abdirahman Farhan Mahad Liban Bashir','Ali Abdi Hassan Farah Nur Warsame Osman Yusuf Aden Guled Waiss Hersi Elmi'],
zm:['Kelvin Patson Kings Justin Prince Evans Emmanuel Tapiwa Tafadzwa Blessing Innocent Gift Precious Enock Brian','Banda Phiri Mwanza Zulu Mulenga Chanda Sakala Moyo Ncube Dube Sibanda Chirwa Kumwenda Nyirenda Gondwe Mhango'],
bw:['Thabo Thabang Kabelo Mothusi Lebogang Tumisang Mpho Tshepo Katlego Sandile Sibusiso Banele Petrus Deon Absalom','Dlamini Mamba Nkosi Motsepe Kgosi Moeti Mokoena Lerotholi Shongwe Shilongo Haoseb Shikongo Ndlovu Seabi Molefe'],
ug:['Allan Derrick Moses Ronald Denis Farouk Ibrahim Geoffrey Brian Francis Joseph Isaac Kenneth Peter Samuel','Okello Mugisha Kato Wasswa Kizza Ochieng Otieno Odhiambo Wanyama Omondi Mutua Kamau Kiprop Lubega Lado Deng'],
rw:['Jean-Bosco Eric Olivier Fabrice Pacifique Innocent Thierry Yves Bonheur Patrick Christian Abdoul Emmanuel','Niyonzima Habimana Nshimiyimana Mugisha Hakizimana Ndayishimiye Nduwimana Bizimana Irakoze Manishimwe Uwimana'],
slr:['Alhaji Mohamed Abu Ibrahim Musa Sheriff Sulaiman Lamin Ebrima Modou Ousman Alieu Emmanuel Prince Joseph','Kamara Sesay Bangura Conteh Koroma Kargbo Turay Jallow Ceesay Touray Darboe Sanneh Kollie Johnson Tarpeh'],
gh:['Kwame Kofi Kwabena Yaw Kwaku Kojo Emmanuel Isaac Richard Samuel Daniel Augustine Abdul Mohammed','Mensah Owusu Boateng Asante Appiah Agyemang Osei Amoah Addo Ansah Opoku Annan Tetteh Quaye Sarpong Adjei'],
cg:['Junior Fiston Chancel Dieumerci Glody Christ Exaucé Trésor Jordan Arnold Héritier Guy Cédric Ludovic','Mbala Ilunga Kabongo Mukendi Tshibangu Makiese Loemba Mabiala Moukoko Nkounkou Mouanda Ondo Ndong Obiang Ngoma'],
mg:['Andry Njaka Tojo Rayan Jean-Marc Lalaina Toky Mamy Hery Faly Rado Solofo','Rakotomalala Andriamanana Razafindrakoto Rakotoarisoa Ravelomanana Rabe Randrianarisoa Razanakoto Raharimanana Rasolofo'],
oc:['Kevin Jonathan Jean-Marc Stephan Ashley Adrien Fabrice Damien Jean-Luc Lorenzo Ludovic Mathieu','Patient Jean-Louis Rose Colin Payet Hoareau Grondin Fontaine Dijoux Boyer Rivière Appadoo Ramsamy Labrosse'],
bd:['Rakib Topu Saad Sohel Tariq Mohammad Rimon Rahmat Shahriar Foysal Mehedi Arman Nayeem Tanvir','Hossain Islam Rahman Ahmed Uddin Miah Khan Barman Rana Hasan Alam Sarker Kazi Chowdhury'],
pk:['Muhammad Ali Umar Hassan Zain Abdullah Junaid Shayan Adeel Waqar Haroon Usman','Khan Ahmed Hussain Iqbal Shah Bashir Akhtar Baloch Afridi Raza Nawaz Mehmood'],
lk:['Dilshan Kavindu Chamod Sasanga Dimuthu Charitha Roshan Waseem Nuwan Tharindu','Perera Silva Fernando Bandara Jayasinghe Dissanayake Priyankara Kumara Wijesinghe Gunawardena'],
mn:['Ganbold Batbold Tsogtbaatar Oyunbaatar Naranbold Temuulen Bilguun Gantogtokh Enkhbileg Batkhuyag','Ganbayar Batmunkh Tserendorj Altansukh Bayarsaikhan Erdenebat Purevdorj Otgonbayar Dorjsuren Ganzorig'],
my:['Muhammad Faisal Syafiq Arif Haziq Amirul Shahrul Danial Zulhilmi Farhan Hakim Azim Nazmi','Rahman Abdullah Ismail Hassan Zulkifli Hashim Othman Ibrahim Razak Yusof Mansor Hamzah Salleh'],
sg:['Irfan Shahdan Ryhan Jacob Joshua Glenn Nathan Amirul Marcus Darren Hafiz Faris','Tan Lim Ng Harun Pereira Kwek Ramli Goh Rosli Ong Chua Osman'],
ph:['Jose Mark John_Paul Christian Angelo Patrick Miguel Paolo Rafael Marvin Jericho Carlo','Reyes Santos Cruz Bautista Villanueva Aguinaldo Mendoza Ramos Dela_Cruz Aquino Castillo Navarro'],
hk:['Chan Wong Lee Cheung Lau Ng Cheng Leung Ho Yu Tsang Lam Chow Fung','Chun_Ho Wai_Keung Ka_Ming Tsz_Chun Kin_Wai Man_Hei Siu_Kei Lok_Yin Chi_Kin Ho_Yin Wing_Kai Kwok_Hei'],
tw:['Chen Lin Huang Chang Lee Wang Wu Liu Tsai Yang Hsu Cheng','Yu-hung Wei-chuan Chih-wei Po-liang Hao-wei Kuan-lin Chun-ching Ming-hsiu Chao-an Tzu-hao Yen-ting'],
mi:['Jason Ryan Shawn Devan Marcus Joseph Anthony Kyle Mark Travis Dylan Ethan','Cruz Santos Guerrero Camacho Nededog Taitague Aguon Blas Borja Perez Quitugua Tenorio'],
cb:['Kevon Akeem Javon Shaquille Tyrique Rolando Devante Jermaine Omari Khalil Sheldon Kadeem Tevin Jahmal','Joseph Charles Alexander Francis Baptiste James Thomas Williams Browne Phillip George Edwards Lewis Roberts Forbes Simon'],
cu:['Jurensley Gino Shermar Diego Dyron Leroy Mitchell Nigel Ivanildo Rayvien Quincy Giovanni','Martina Maria Pinas Rosario Anita Felicia Croes Rijger Hooi Aloema Emanuelson Tromp Geerman'],
ht:['Jean Frantzdy Duckens Kervens Steeven Ricardo Carlens Mikaël Yann Kévin Grégory Loïc Wildens','Pierre Jean-Baptiste Louis Joseph Saint-Juste Désir Étienne Charles Toussaint Placide Dorval Zobda Germany'],
wa:['Rhys Dafydd Gareth Owain Aaron Ieuan Callum Kane Declan Adam Morgan Iwan','Jones Davies Evans Williams Roberts Hughes Edwards Lewis Griffiths Owen Morris Thomas']};
for (const k in N2) N[k]=N2[k].map(t=>t.split(' ').map(x=>x.replace(/_/g,' ')));
const DE={br:'BR',pt:'PT AO CV GW MZ ST',es:'ES AR UY CL CO PY PE EC BO VE MX PA CR HN GT SV DO CU NI PR GQ AD GI',en:'GB-ENG GB-SCT GB-NIR GB-WLS IE US CA AU NZ JM TT BM BB KN AG GY LC GD VC TC MS',fr:'FR LU HT GP MQ GF MF NC YT',de:'DE AT CH LI',it:'IT SM MT',nl:'NL BE SR CW BQ SX',no:'SE NO DK IS FO',fi:'FI',pl:'PL',cz:'CZ SK',sl:'RS HR SI ME BA MK BG',ru:'RU UA BY',ba:'LV LT EE',ro:'RO MD',hu:'HU',gr:'GR CY',al:'AL XK',tr:'TR AZ',ge:'GE',am:'AM',il:'IL',ar:'SA QA AE OM BH KW IQ JO LB SY EG LY DZ TN MA PS YE SD MR SO KM',ir:'IR AF TJ',uz:'UZ KZ KG TM MN',jp:'JP',kr:'KR KP',cn:'CN TW HK SG',th:'TH',id:'ID MY PH',vn:'VN',in:'IN BD LK PK MU',af:'SN CI ML GN BF TG BJ NE CM CD CG GA CF TD BI RW MG',ae:'NG GH KE ZA ZM ZW TZ UG ET GM SL LR NA MW BW SZ LS SS ER VU'};
const GR={}; for (const k in DE) DE[k].split(' ').forEach(p=>GR[p]=k);
const GR2={}, DE2={kh:'KH',mm:'MM',la:'LA',mv:'MV',np:'NP',bt:'BT',tl:'TL',fj:'FJ',me:'PG SB VU',po:'WS TO TV CK NU AS KI',ta:'PF NC',gl:'GL',sw:'TZ ZB KM',er:'ER',so:'SO DJ',zm:'ZM ZW MW',bw:'BW LS SZ NA',ug:'UG KE SS',rw:'RW BI',slr:'SL LR GM',gh:'GH',cg:'CM CG CD GA CF TD GQ',mg:'MG',oc:'MU SC RE',bd:'BD',pk:'PK',lk:'LK',mn:'MN',my:'MY BN',sg:'SG',ph:'PH',hk:'HK MO',tw:'TW',mi:'GU MP PW',cb:'TT BB AG KN LC GD VC DM MS AI VG VI KY TC BS BM GY BZ SX',cu:'CW AW SR BQ',ht:'HT GP MQ GF MF',wa:'GB-WLS'}; for (const k in DE2) DE2[k].split(' ').forEach(p=>GR2[p]=k);
// nível médio da primeira divisão de cada país, estimado para o jogo
const NIV={'GB-ENG':78,ES:76,IT:76,DE:75,FR:74,BR:71,PT:70,NL:70,AR:69,BE:69,TR:69,SA:69,MX:67,US:66,RU:67,GR:66,AT:66,CH:66,DK:66,CZ:65,'GB-SCT':65,HR:64,UA:64,PL:64,NO:64,JP:64,CO:64,UY:64,EC:64,RS:63,SE:63,KR:63,PY:63,IL:63,CL:62,RO:62,HU:62,CY:62,QA:62,AE:62,PE:61,EG:61,MA:61,IR:61,BG:60,AU:60,CR:59,DZ:59,TN:59,ZA:58};
const CONF={E:55,S:59,N:54,A:53,I:52}, QUEDA=[0,0,8,14,19,23];
const GRANDES=new Set('Flamengo|Palmeiras|Real Madrid|Barcelona|Atlético de Madrid|Manchester City|Manchester United|Liverpool|Arsenal|Chelsea|Tottenham|Bayern de Munique|Borussia Dortmund|Juventus|Inter|Milan|Napoli|Paris Saint-Germain|Marselha|Porto|Benfica|Sporting CP|Ajax|PSV|Feyenoord|Boca Juniors|River Plate|Corinthians|São Paulo|Galatasaray|Fenerbahçe|Celtic|Rangers|Al-Hilal|Olympiacos|Club América|Peñarol|Nacional'.split('|'));
const VAGAS=['A','A','A','B','BG','C','C','C','CB','D','DH','E','EF','E','F','FE','FI','I','IF','J','JG','K','KH','L','L','LK'];
function sorteio(s){ return ()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
// ordem em que as vagas são preenchidas nos clubes que entraram depois: primeiro o que não pode faltar em um time
const VAGAS2=['A','L','C','F','B','D','E','C','K','J','I','A','LK','CB','FE','L','EF','DH','B','C','FI','A','JG'];
// so: preenche só os clubes que entraram depois (a base do link já traz o elenco dos outros)
const MIN=23, MIN2=18;
function gerar(m,reais=[],ano=2027,so=false){ const c0=m.v1?.c??1e9; const o=reais.slice(), tem=m.clubes.map(()=>[]); reais.forEach(j=>{ if (j[8]>=0) tem[j[8]].push(j); }); m.fic=reais.length>0; m.clubes.forEach((c,i)=>{ const l=m.ligas[c[1]], p=m.paises[l[1]], r=sorteio(i*7919+17), um=a=>a[Math.floor(r()*a.length)], nv=i>=c0; if (so&&!nv) return;
    const at=tem[i], base=nv?m.nc[i-c0]-(at.length?1.6:0):(m.nv?.[p]??NIV[p]??CONF[m.conf[l[1]]]??54)-(QUEDA[l[2]]??23)+(r()+r()+r()-1.5)*2.6+(GRANDES.has(c[0])?6:0), mn=nv&&so?MIN2:MIN;
    let vagas=nv?VAGAS2:VAGAS; if (nv) vagas=vagas.slice(0,Math.max(mn,at.length)); if (at.length){ if (at.length>=mn) return; vagas=vagas.slice(); for (const j of at){ const k=vagas.findIndex(v=>v[0]===j[2][0]); vagas.splice(k>=0?k:vagas.length-1,1); } vagas=vagas.slice(0,mn-at.length); }
    for (const v of vagas){ const fora=r()<(nv?.05:l[2]===1?.24:.1), na=fora?nv?um(m.paises.filter((q,k)=>m.conf[k]===m.conf[l[1]]&&q.length<3)):um(['BR','AR','ES','FR','NL','DE','PT','UY','CO','NG','SN','HR','RS','DK','GH','CI','MA','GB-ENG','US','JP']):p, g=N[nv&&GR2[na]||GR[na]||'en'], id=17+Math.floor(Math.pow(r(),.9)*19), curva=id<21?-7+(id-17)*1.3:id<24?-1.8+(id-21)*.6:id>32?-(id-32)*.9:.6;
      const f=Math.round(Math.max(34,Math.min(94,base+curva+(r()+r()+r()-1.5)*7))), pot=id<27?Math.min(97,Math.round(f+Math.pow(r(),1.6)*(27-id)*1.9)):f;
      o.push([um(g[0])+' '+um(g[1]),Math.max(0,m.paises.indexOf(na)),v,ano-id,f,pot,r()<.24?1:0,ano+Math.floor(r()*4),i,-1]); } }); return o; }
return {gerar};
})();
if (typeof module!=='undefined') module.exports=ELENCOS;
