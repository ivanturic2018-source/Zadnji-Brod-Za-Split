# Bilješke: Zadnji brod za Split

Stanje na 27. 12. 2026.: **gotovo je svih 13 koraka i igra je objavljena.** Puni zahtjevi su u [PROMPT.md](PROMPT.md), a kako se igra pokreće u [README.md](../README.md).

| Korak | Što | Stanje |
|---|---|---|
| 1 | Temelj: kopija, novo ime, portovi, prefiks spremanja, izbornik | gotovo |
| 2 | Pravila, uvodna priča i Tokio | gotovo |
| 3 | Tokijski drift | gotovo |
| 4 | Fuji, Kyoto i Nara | gotovo |
| 5 | Osaka i trajekt | gotovo |
| 6 | Šangaj i Peking | gotovo |
| 7 | Kineski zid i Xi'an | gotovo |
| 8 | Chengdu i Guilin | gotovo |
| 9 | Hong Kong, trk do broda, obrati, završeci i špica | gotovo |
| 10 | Tajni level | gotovo |
| 11 | Vitrina, odjeća, melodije i dotjerivanje | gotovo |
| 12 | Backend i ljestvica | gotovo |
| 13 | Cjelovita provjera, README i BILJESKE | gotovo |
| | Objava na internetu | gotovo |

## Korak 1: temelj
- [x] Kopija druge igre u `zadnji-brod/`, bez `.git`, `node_modules`, `dist`, `.wrangler`, `.env`, baza i komentara igrača
- [x] Novo ime, ikona, portovi 5175 i 3003, prefiks spremanja `zadnji-brod/`
- [x] Postavke se preuzmu iz druge igre, a ako nje nema iz prve; podaci starih igara samo se čitaju
- [x] Trinaest novih mjesta s valutama (¥, juan, HK$) u igri i u backendu; znakovi ¥ i $ u fontu
- [x] Glavni izbornik: Hong Kong u zoru, brod Maestral, kapetan koji maše, Mate i Sir Jozo uz kulen na kotačima s dvije medalje; slova R i O na preklopnoj ploči
- [x] Novi opisi svih kartica, vitrina s 13 polica i jednom skrivenom, šest novih završetaka, devet komada odjeće, tri koraka za tajni level
- [x] Nova melodija izbornika
- [x] Kartica "Ovdje se još gradi" za sve što još nije napravljeno
- [x] Poruka za uspravan mobitel s brodom umjesto aviona
- [x] Backend odvojen od starih igara: novo ime Workera i baze, `namespace_id` 1003, oznaka baze "BRO1"; bazu prve ili druge igre odbije otvoriti
- [x] Stari leveli, likovi, razgovori, mini igre, poslovi, vožnje, crteži i njihovi testovi obrisani

## Korak 2: pravila, uvod i Tokio
- [x] Trajanje svih 12 vožnji i rok: brod kreće 10. siječnja u 19:00, a nakon tajfuna u 21:00 (po satu u Hong Kongu)
- [x] Kina je sat iza Japana, i u traci i na ljestvici; vrijeme do broda zbog toga ne skoči
- [x] Uvodna priča od pet kadrova, zadnji je "Tvoj cilj" s novom kartom istočne Azije
- [x] Cijeli Tokio: gospodin Sato, baka Fumiko i Haruka, izbor A, B ili C, mama, hrana, suvenir, kulen na velikim ekranima
- [x] Mini igra "Prijelaz" i posao "Punjenje automata", na tipkovnici i na mobitelu
- [x] Vožnja metroom u satu špice; nakon nje čeka kartica za Tokijski drift
- [x] Melodija za Japan i brža za "Prijelaz", novo glazbalo koto

Automatski igrač je u pregledniku prošao put od "Nova igra" do kraja vožnje metroom, a "Nastavi" ga je vratio na isto mjesto. Gumbi su provjereni na 667x375, 740x360 i 844x390.

## Korak 3: Tokijski drift
- [x] Podzemna garaža na dvanaestom katu ispod zemlje: gospodin Sato, trener Vinko s kranjskom u hladnjaku i mehaničarka Reika, izbor A, B ili C, mama, hrana, suvenir
- [x] Mini igra "Drift" odozgo: autić vozi sam, igrač skreće i drži ručnu; bodovi za niz klizanja, Jozo pokazuje sljedeći zavoj, a kranjska i hrenovka su rezultati koje treba prestići
- [x] Posao "Brisanje guma", tipkama, gumbima ili trljanjem prstom
- [x] Vožnja brzim vlakom kroz polja, s planinom Fuji koja prođe; nakon nje čeka kartica za Fuji
- [x] Melodija za "Drift", novi zvukovi semafora, gume i motora

Provjere nakon koraka 3: 209 testova za igru i 103 za backend, provjera tipova bez grešaka. Automatski igrač je u pregledniku prošao garažu, posao, utrku, kartu i vlak do sljedeće kartice; "Nastavi" ga je vratio na isto mjesto. Gumbi su provjereni na 667x375, 740x360 i 844x390. Zvuk nitko još nije poslušao.

## Korak 4: Fuji, Kyoto i Nara
- [x] **Fuji:** zasniježena obala, planina i njezin odraz u jezeru; Emi, gospođa Hana i vodič Daichi, koji vozilu ne da na stazu. Prvi put prođe mali čamac
- [x] Mini igra "Uspon": na raskrižju se bira staza, a dah se hvata kad krug dođe do zlatnog; raskrižja su svaki put druga
- [x] Posao "Guranje snijega", vožnja žičarom pa autobusom (presjedanje usred vožnje)
- [x] **Kyoto:** drvene kuće, pagoda, lampioni, crvena vrata; Taro, vrtlar Kenji i majstorica Sayuri, kojoj smeta mobitel
- [x] Mini igra "Čaj" u ritmu melodije, posao "Metenje vrta", vožnja rikšom kroz bambus
- [x] **Nara:** park, hram i jeleni; redovnik Ryo, Nana i čuvarica Midori, koja pregovara s jelenom broj 7
- [x] Mini igra "Naklon", posao "Slaganje keksa", lokalni vlak do Osake; nakon njega čeka kartica za Osaku
- [x] Tri nove melodije i zvukovi udaha, žvakanja, čamca i mobitela na podu

Provjere nakon koraka 4: 236 testova za igru i 103 za backend, provjera tipova bez grešaka. Automatski igrač je u pregledniku odigrao sva tri levela, njihove poslove, mini igre i vožnje. Gumbi su provjereni za sve tri mini igre na 667x375, a uz to "Čaj" na 740x360 i "Uspon" na 844x390. Crtanje svih 249 slika pri učitavanju traje oko 0,75 s na računalu; na mobitelu nije mjereno. Zvuk nitko još nije poslušao.

## Korak 5: Osaka i trajekt
- [x] **Osaka:** kanal, divovska hobotnica, škamp i zdjela koji noću svijetle; Yuka, kuhar Ren, koji je kulen stavio na jelovnik, i gospodin Ono na ulazu u trajekt. Mali čamac prođe drugi put
- [x] Mini igra "Kuglice": zlatnu kuglicu treba okrenuti pa skinuti, tipkama ili dodirom
- [x] Posao "Nošenje narudžbi"
- [x] Noćni trajekt za Šangaj u tri čina: paluba, kabina s gospodinom koji hrče i opet paluba, s lignjarima i Šangajem na obzoru. Najavljeno je i da se u Kini sat vraća
- [x] Nakon trajekta čeka kartica za Šangaj

Provjere nakon koraka 5: 243 testa za igru i 103 za backend, provjera tipova bez grešaka. Automatski igrač je u pregledniku odigrao Osaku, posao, mini igru i cijeli trajekt. Dodir kuglica provjeren je na 667x375, raspored i na 740x360, a dodir gostiju u poslu na 844x390. Zvuk nitko još nije poslušao.

## Korak 6: Šangaj i Peking
- [x] **Šangaj:** obala s neboderima, koji noću gore, i stare uličice; robot-konobar B-6 usvoji kulen, a inženjerka Wei pomaže da ga se uvjeri. Tu su i gospođa Lan i gospodin Bo. Mali čamac prođe treći put
- [x] Mini igra "Dizalo": četiri okna s dizalima koja voze po svome, a robot je uvijek dva kata više
- [x] Posao "Lijepljenje etiketa", brzi vlak za Peking u kojem poslužuje isti robot
- [x] **Peking:** hutong, crveni zid, zmajevi i kula bubnjeva; baka Zhao ima ključ ulice i ne pušta nikoga bez utrke. Tu su i majstor Hu i vozač Dong
- [x] Mini igra "Utrka biciklima", posao "Puštanje zmaja", motorna trokolica do Kineskog zida; nakon nje čeka kartica za Zid
- [x] Melodija za Kinu i dvije za mini igre, novo glazbalo erhu
- [x] Traka sa stanjem razmještena je tako da stane i trocifren iznos u juanima

Provjere nakon koraka 6: 262 testa za igru i 103 za backend, provjera tipova bez grešaka. Automatski igrač je u pregledniku odigrao oba levela, poslove, mini igre i obje vožnje. Obje mini igre provjerene su na 667x375, a dodir u poslovima na 740x360 i 844x390. Zvuk nitko još nije poslušao.

## Korak 7: Kineski zid i Xi'an
- [x] **Kineski zid:** hodnik na vrhu Zida, kule, zastave i planine u magli; čuvarica Fen, koja gosta s krive kule pušta tek nakon procedure, majstor Shi i maratonka Mei
- [x] Mini igra "Stube": trk preko stuba, rupa, hrpica opeka i pomela koja se kotrljaju; Zid je svaki put drukčiji
- [x] Posao "Brojanje opeka", sanjkalište niz brdo do Xi'ana
- [x] **Xi'an:** gradske zidine s lampionima i hala s vojskom od terakote; čuvar Guo, koji je kulen upisao kao predmet 8001, arheologinja Su i majstorica Jin
- [x] Mini igra "Tko je pravi": pet mračnih jama, lampa i ratnici od kojih samo jedan nosi i zelene naramenice i kulen
- [x] Posao "Povlačenje rezanaca", spavaći vlak do Chengdua; nakon njega čeka kartica za Chengdu
- [x] Dvije nove melodije i zvukovi gonga, opeka i tijesta
- [x] Popravljeno iz koraka 6: iznos u juanima u izboru više ne prekriva ikonu kulena

Provjere nakon koraka 7: 281 test za igru i 103 za backend, provjera tipova bez grešaka. Automatski igrač je u pregledniku prošao put od Pekinga do kartice za Chengdu, s obje mini igre i vožnjama, a posebno i oba posla. "Stube" su provjerene gumbima na 667x375, a "Tko je pravi" i oba posla dodirom na 740x360. Zvuk nitko još nije poslušao.

## Korak 8: Chengdu i Guilin
- [x] **Chengdu:** bambusov gaj, čajana, vrući lonac i park pandi; panda Knedla zagrlila je kulen i zaspala, a njegovateljica Ping ne da da je se budi. Tu su i čajdžija Tao i kuharica Rong
- [x] Mini igra "Tiho": kulen se izvlači samo dok panda spava, a predugo povlačenje šuška i probudi je
- [x] Posao "Nošenje bambusa" (teret na ramenu stalno pada na jednu stranu), autobus kroz brda
- [x] **Guilin:** rijeka, strme zelene planine, splavi, bivoli i kormoran; ribaru Chenu treba kulen kao kormilo. Tu su i splavarka Yan i slikar Luo. Mali čamac prođe četvrti i zadnji put
- [x] Odmah po dolasku stigne poruka da brod zbog tajfuna kasni dva sata; rok na traci se promijeni pred igračem
- [x] Mini igra "Splav" odozgo: splav kasni za kormilom, a između stijena uvijek ostane prolaz
- [x] Posao "Sušenje mreža" (raspetljavanje čvorova), vlak za Hong Kong po kiši; nakon njega čeka kartica za Hong Kong
- [x] Dvije nove melodije i zvuk pljuska
- [x] Popravljeno: u vožnjama kroz Kinu doba dana sad prati sat na traci (prije je kasnilo jedan sat), a kad pada kiša, nebo je sivo

Provjere nakon koraka 8: 298 testova za igru i 103 za backend, provjera tipova bez grešaka. Automatski igrač je u pregledniku prošao put od Xi'ana do kartice za Hong Kong, a posebno i oba posla. "Tiho" (zaslonom) i bambus (gumbima) provjereni su na 667x375, a mreže i "Splav" gumbima na 740x360. Crtanje svih 496 slika pri učitavanju traje oko 0,75 s na računalu; na mobitelu nije mjereno. Zvuk nitko još nije poslušao.

## Korak 9: Hong Kong i kraj priče
- [x] **Hong Kong:** neboderi koji noću svijetle, neon, tramvaj na kat i carina; carinica Mok radi na oba šaltera, a oni se ne slažu je li kulen hrana ili vozilo. Tu su i tramvajac Lok i mornar Kit. Mama ovdje ne zove
- [x] Mini igra "Trajekt": tri pristana, svaki uži od prošloga, uz vjetar i džunke
- [x] Posao "Vezanje konopa", strelicama ukrug ili prstom oko bitve
- [x] Trk kroz luku uz likove iz svih trinaest mjesta; na E se odmah stigne do kraja
- [x] Oba obrata u svih šest završetaka: kapetan je Stipe, a mama je cijelim putem bila jedno mjesto iza
- [x] Šest završetaka, svaki sa svojom scenom, razgovorom, karticom, slikom za vitrinu i komadom odjeće
- [x] Špica s kartom puta i odlukama, popis zasluga s bodovima, upis na ljestvicu, komentar i kartica "Kraj"
- [x] Lučka melodija i po jedna za trajekt i trk
- [x] Prečac `?zavrsetak=`; kartica "Ovdje se još gradi" obrisana, jer je put cijel

Provjere nakon koraka 9: 326 testova za igru i 103 za backend, provjera tipova bez grešaka. Automatski igrač je u pregledniku iz spremljene igre odigrao Hong Kong, "Nastavi" ga je vratio na trk, a zatim je prošao Legendu, špicu i karticu "Kraj"; otključali su se slika, odjeća i "Secret Level". Ostalih pet završetaka pokrenuto je prečacem. Slanje rezultata iz igre nije isprobano, da se u ljestvicu na računalu ne upiše probni putnik. Trajekt, konop i trk provjereni su dodirom na 740x360. Zvuk nitko još nije poslušao.

## Korak 10: tajni level
- [x] Tri koraka: pečat s Fujija, tri naklona pravom ratniku u Xi'anu (prije mini igre) i skretanje za lampionom na gradskim zidinama (nakon nje). Bez pečata ratnik samo gleda prema istoku
- [x] **Dvor cara, 210. pr. Kr.:** vrata, radionica s peći, red obojenih ratnika, pisarnica i prijestolje; car, majstorica Hua, pisar Wen i Sir Jozo, koji pozira kiparu. Mama zove i tu
- [x] Mini igra "Slaganje ratnika": šegrti sa skele puštaju dijelove, a kolica hvataju samo one sa svitka, redom noge, trup, glava
- [x] Kulen od terakote na posebnoj polici u vitrini, redak u špici i mamina rečenica u završecima, samo za one koji su bili na dvoru
- [x] "Nastavi" vraća na lampion, na dvor ili na put, ovisno o tome dokle se stiglo
- [x] Melodija za dvor i za slaganje, prečac `?tajna=`

Provjere nakon koraka 10: 341 test za igru i 103 za backend, provjera tipova bez grešaka. Automatski igrač je u pregledniku iz spremljene igre odigrao sve od naklona do karte za Chengdu, uz "Nastavi" na zidinama i na dvoru. Slaganje je provjereno gumbima i prstom na 667x375, a dvor i zidine na 740x360. Zvuk nitko još nije poslušao.

## Korak 11: vitrina, odjeća, melodije i dotjerivanje
- [x] **Vitrina:** tajni pretinac ima zlatan rub i baršun, a dok je prazan, prekriven je krpom; strelice pokažu da polica ide dalje, može se povući prstom ili mišem, a puna vitrina ima svoj naslov
- [x] **Odjeća:** svih devet komada pregledano u svim Matinim pozama, na portretu, na štriku, na biciklu i u svim vozilima
- [x] **Melodije:** glasnoća izjednačena mjerenjem odsvirane glazbe (prije su se razlikovale do 12 dB); mjesta su na -26, a većina zadataka na -24. Japan, Split, "Prijelaz" i "Naklon" dobili su drugi dio, pa se ponavljaju upola rjeđe
- [x] Svako vozilo se čuje kad krene, a u uvodu i avion
- [x] Vatromet iznad Rive u Legendi, prije zadnjeg razgovora
- [x] Dok se slike crtaju, kulen na zaslonu pokazuje dokle se stiglo
- [x] Brod u špici stoji mirno uz manje pokreta u sustavu
- [x] Obrisani zvukovi, glazbala i crteži iz starih igara koje ova ne koristi

Provjere nakon koraka 11: 344 testa za igru i 103 za backend, provjera tipova bez grešaka. U pregledniku su pregledani vitrina, odjeća, svih dvanaest vožnji, vatromet i svih trinaest mjesta; povlačenje police i oblačenje i na 667x375. Svi su tekstovi prošli automatsku provjeru razmaka, navodnika i čestih pogrešaka. Glasnoća je izmjerena, ali melodije nitko još nije poslušao.

## Korak 12: backend i ljestvica
- [x] Rute, vlastita baza s oznakom "BRO1", bodovi na poslužitelju, provjera nadimka, brojki i puta, parametrizirani upiti, 10 slanja u minuti i CORS (napravljeno u koraku 1, sada provjereno prema poglavlju 10)
- [x] Test: ni najsporiji mogući put ne prijeđe 10.000 minuta, pa backend nikad ne odbije stvarnu partiju; najmanje je 2710
- [x] Cloudflare Worker pokrenut lokalno: 18 istih zahtjeva poslano njemu i backendu na računalu, svi odgovori jednaki
- [x] `feedback/preuzmi.mts` čita bazu na internetu, a dok ona ne postoji, onu na ovom računalu
- [x] Pojedinosti putnika: zadnji redak više ne dodiruje gumb; na mobitelu gumbi za listanje ne prekrivaju redne brojeve
- [x] Nakon špice na ljestvici piše "Dalje", jer slijedi kartica "Kraj"

Provjere nakon koraka 12: 345 testova za igru i 105 za backend, provjera tipova bez grešaka. Na zasebnoj probnoj bazi odigran je put nadimak, komentar, ljestvica, pojedinosti; trostruko slanje upiše jedan rezultat, a previše slanja i ugašena ljestvica daju jasnu poruku. Zasloni su pregledani na 667x375, a pojedinosti i na 740x360 i 844x390. Na internet nije poslano ništa.

## Korak 13: cjelovita provjera
- [x] Automatski igrač je u pregledniku dvaput odigrao cijelu igru, od "Nova igra" do upisa na ljestvicu, bez ijedne greške: svih 13 mjesta, 12 vožnji, sve mini igre, tajni level, trk, završetak i špica. Prvi put s poslovima, različitim odlukama i tri nastavka spremljene igre (Dobar sin), drugi put bez poslova i s čitavim kulenom (Legenda)
- [x] U prvih pet mini igara ondje je pritiskao nasumce i igra se svejedno nastavila; da se mogu proći odlično, dokazuju testovi
- [x] Gumbi u svih 13 mjesta i 13 mini igara na 568x320, 667x375, 740x360 i 844x390: nijedan se ne preklapa, ne izlazi sa zaslona i nije premalen
- [x] README isproban u čistoj kopiji: instalacija, testovi, provjera tipova i gotova verzija; u njoj prečaci ne rade
- [x] U kodu nema lozinki, osobnih podataka ni brojeva baza starih igara; nijedna datoteka u `zadnji-let/` nije promijenjena

Provjere na kraju: 345 testova za igru i 105 za backend, provjera tipova bez grešaka.

**Nije provjereno:** kako melodije i zvukovi zvuče, igra na pravom mobitelu, težina za stvarne igrače.

## Objava (27. 12. 2026.)
- [x] Nova baza D1 `zadnji-brod-ljestvica` i Worker istog imena: https://zadnji-brod-ljestvica.zadnji-bus-backend.workers.dev
- [x] Kod na grani `main`, gotova igra na grani `gh-pages`: https://ivanturic2018-source.github.io/Zadnji-Brod-Za-Split/
- Lokalna igra (`npm.cmd run dev`) i dalje koristi ljestvicu na računalu, prema `frontend/.env`.

### Nakon objave: prve primjedbe
- [x] Pri pokretanju više nema zaslona "Kulen se ukrcava...", kao ni u prve dvije igre
- [x] Kapetan u malom čamcu je samo tamni obris koji maše, da se do kraja ne zna tko je
- [x] Tokijski drift zove se Drift arena
- [x] Imena na karti sama nađu slobodno mjesto (`sucelje/natpisiKarte`); test provjerava da se ni na jednoj od 12 karata ne preklapaju
- [x] U "Usponu" Mate na lijevoj stazi uvijek gleda desno, a na desnoj lijevo

### Druge primjedbe
- [x] "Naklon" je lakši za oko 30 % (izmjereno brojem pogrešaka): sporije, jeleni rjeđe, krdo dalje, dopušten je i jedan ugriz više
- [x] "Splav" je lakša za oko 20 %: malo sporija struja, redovi stijena rjeđi, prolaz širi
- [x] Mali čamac je uvijek na vodi, iza ograde i obale (`camac` u `mjesta.json`)
- [x] Sir Jozo posvuda stoji na nečemu što se miče zajedno s mjestom, a ne na zgradama u pozadini
- [x] Na neonskoj zgradi u Hong Kongu natpisi više ne režu prozore
- [x] Juan ima svoj znak: 元. Znak ¥ vrijedi i za juan, ali bi se onda miješao s jenom
- [x] Tajni level ima okvir: crveni lak, zlatni meandar i žad
- [x] Najbrži na Rivi: kulen vozi po Rivi, a natpis stoji na stupovima
- [x] Ljestvica otvorena iz izbornika vraća u izbornik; prije je pamtila ulaz iz špice

### Kako je određen rok
| Put | Minuta od početka |
|---|---|
| Najbrži mogući: svugdje kulen, ništa usput | 2710 |
| Brod prije tajfuna | 3540 |
| Baš sve u svakom mjestu, sve mini igre odlične | 3615 |
| Brod nakon tajfuna | 3660 |

Tko radi baš sve, smije usput četiri mini igre proći slabije od "Odlično".

### Izmjerena težina
Udio ocjena Odlično / Prolaz / Loše. "Spretan" i "spor" su procjena ljudi, a ne mjerenje na ljudima.

| Automatski igrač | 0,2 s zakašnjenja | Spretan | Spor | Spor, lakše mini igre |
|---|---|---|---|---|
| Prijelaz | 100 / 0 / 0 % | 90 / 10 / 0 % | 20 / 68 / 13 % | 55 / 45 / 0 % |
| Drift | 100 / 0 / 0 % | 73 / 28 / 0 % | 0 / 90 / 10 % | 78 / 23 / 0 % |
| Uspon | 83 / 18 / 0 % | 53 / 47 / 0 % | 1 / 84 / 16 % | 16 / 85 / 0 % |
| Čaj | 100 / 0 / 0 % | 81 / 20 / 0 % | 0 / 79 / 22 % | 12 / 88 / 0 % |
| Naklon | 100 / 0 / 0 % | 92 / 8 / 0 % | 32 / 68 / 0 % | 43 / 57 / 0 % |
| Kuglice | 100 / 0 / 0 % | 69 / 31 / 0 % | 0 / 77 / 23 % | 1 / 98 / 1 % |
| Dizalo | 83 / 17 / 0 % | 58 / 41 / 1 % | 29 / 63 / 7 % | 50 / 49 / 1 % |
| Utrka biciklima | 93 / 7 / 0 % | 77 / 23 / 0 % | 31 / 68 / 1 % | 98 / 2 / 0 % |
| Stube | 100 / 0 / 0 % | 84 / 16 / 0 % | 17 / 77 / 6 % | 81 / 19 / 0 % |
| Tko je pravi | 100 / 0 / 0 % | 73 / 27 / 0 % | 7 / 81 / 12 % | 58 / 40 / 2 % |
| Tiho | 97 / 4 / 0 % | 85 / 16 / 0 % | 24 / 68 / 9 % | 73 / 27 / 0 % |
| Splav | 98 / 2 / 0 % | 72 / 28 / 0 % | 7 / 80 / 13 % | 41 / 57 / 1 % |
| Trajekt | 100 / 0 / 0 % | 77 / 23 / 0 % | 11 / 66 / 23 % | 87 / 13 / 0 % |
| Slaganje ratnika | 93 / 7 / 0 % | 55 / 45 / 0 % | 7 / 84 / 9 % | 29 / 69 / 1 % |

U Kuglicama igrač prstom ima više tijesta i viši prag, jer dodirne kuglicu izravno: spretan dobije 72 / 28 / 0 %.

U Driftu tko vozi bez ručne uvijek dobije "Loše", iako do cilja stigne.

## Odluke
- Prikazuje se prvih deset, a listanjem se dođe do prvih sto.
- Glasnoća melodija je broj `jacina` u `melodije.json` i `melodije-zadataka.json`. Tko promijeni note ili glazbalo, neka je ponovno izmjeri.
- Za policu nema novih gumba: strelice samo pokazuju da ima još.
- Car nema ime i nije lik iz povijesti: htio bi da sve što voli traje vječno, pa naručuje kulen od gline. "Predmet 8001" čuvara Gua zapravo je taj kulen, a pečat s Fujija car je izgubio kad je poslao brod na istok.
- Na dvoru vrijeme stoji i ništa se ne troši. Dobije se samo energija (20, 12 ili 6); mini igra, mamin poziv i suvenir odande ne ulaze u bodove ni u brojače, kao ni u drugoj igri.
- Predmet s dvora samo je za vitrinu. Kameni žeton iz druge igre, kojim se mini igra smjela ponoviti, ovdje nema zamjenu, jer je dokument ne traži.
- Ako slaganje nije odlično, zadnji ratnik dobije dvije lijeve ruke, a Su ih nađe dvije tisuće godina poslije. Tko prođe loše, svejedno dobije kulen od terakote.
- Dijelovi ratnika razlikuju se oblikom i bojom, a tri boje i po svjetlini. Dok pravi komad pada, drugi takav ne dolazi.
- Do dvora se stiže i u prvoj igri, ako igrač posluša Su. Izbornik korake otkriva tek nakon prvog završetka.
- Kraj priče je niz prizora u `zavrseci.json`: prvo obrat, zatim završetak. Tko stigne na vrijeme, Stipu i mamu sretne u kabini; tko zakasni, mamu sretne na molu, a Stipe se u zoru vrati čamcem.
- Druga igra je imala zasebnu scenu za obrate; ovdje sve igra jedna (`scene/Zavrsetak` i `sucelje/Pozornica`).
- Nakon špice red je iz dokumenta: upis na ljestvicu, komentar, kartica "Kraj". Nakon nje je samo izbornik; pisma, pozivnice i najave nastavka nema, a test to provjerava.
- Brod plovi trideset dana, pa se završeci u Splitu događaju 9. i 10. veljače.
- Najbrži na Rivi: kulen ide dva na sat i pobijedi, jer na Rivi nitko ne ustane od kave.
- U "Trajektu" se broje udarci; nakon svakog pristana trajekt se sam vrati na otvoreno, a iduće je mjesto drugdje i uže.
- Trk nema izazova, kao ni u drugoj igri. Tko zakasni, vidi brod kako odlazi.
- Odjeća iz završetaka dobila je boje već u ovom koraku, jer se nudi čim se otključa.
- Kapetan "zašto ne avion": "Gore je bilo previše slobodno. Na moru bar ima pramac." stoji u oba puta, točno kako piše u dokumentu.
- Kulena u Chengduu nema u ruksaku, jer je u zagrljaju. Sva tri načina nude pandi zamjenu, pa se kulen izvlači u mini igri bez obzira na izbor.
- Panda je kulen izazvala na utrku i proglasila je neriješenom, jer se nitko nije pomaknuo.
- U "Tiho" uho se ponekad trzne i kad panda ne pogleda; tko tada pusti, izgubi samo malo vremena. Ocjena je po vremenu.
- U "Splavi" se broje udarci u stijene, bivole i obalu, a vrijeme ne. Tko samo sjedi, stigne, ali nikad odlično.
- Kulen je u Guilinu kormilo: vozilo je napokon dio vozila. Zato ga An u vlaku stavi na ručnik.
- Kondukterka An kaže da jedna gospođa zove na svakoj postaji i pita je li u vagonu propuh: trag za mamu.
- Autobusni kolodvor u Guilinu nosi natpis "AUTOBUSI", jer je onaj za vlak niz rijeku.
- Na Zidu Mate kreće s kule 11 i trči do izlaza na kuli 1. Tko u "Stubama" padne, izvuku ga na užetu; gubi samo vrijeme.
- Vrata na izlazu zatvaraju se kad istekne vrijeme za prolaz; Fen ih ipak opet otvori, pa priča ne može zapeti.
- Pomela su nešto manja za sudar nego na slici, jer uzbrdo dolaze s više stube i skok bi inače bio pretijesan.
- U Xi'anu kulena nema u ruksaku na Mati, jer je cijeli ruksak na jednom ratniku. Naramenice su zelene kao Matin ruksak, a krive su tamnosmeđe, da se razlikuju i po svjetlini.
- Pravi ratnik već stoji desno od hale i ponekad trepne, a Su kaže da mu se treba nakloniti.
- Suvenir iz Xi'ana je dvije tisuće godina star ratnik kojemu na leđima viri nešto dugačko: trag za tajni level.
- Mama je na Zidu čula "treći gost ove godine", a Fen se zato vraća na kulu nakon sanjkanja: i dalje je jedan level iza.
- Od Zida do Xi'ana ide se sanjkama do kolodvora, a ostatak puta kaže završna rečenica; ukupno trajanje ostaje 200 minuta.
- Robot kulen smije usvojiti jer je upisan kao vozilo, a za vozila u obrascu ne piše ništa.
- U Šangaju kulena nema u ruksaku, kao ni u Tokiju, jer je na pladnju. Način A je krišku odrezao sam robot, na narudžbu.
- U Dizalu nema propadanja ni kazni: gubi se samo vrijeme. Svaki je neboder drukčiji, a test provjerava da sa svakog kata nešto vodi gore. Tko izađe iz dizala, ne upadne u njega opet dok se ne odmakne od vrata.
- U Utrci je odlično stići prije bake, a prolaz do 7 sekundi iza nje. Baka ključ da u svakom slučaju.
- Mama je u Šangaju čula robota, pa je u Pekingu on zove "nova mama": i dalje je jedan level iza.
- Dok traje vožnja s presjedanjem, sat na traci stvarno teče (`minute` u `voznje.json`), a ukupno trajanje vožnje ostaje isto. Zato noć na trajektu može prijeći u dan.
- Obasjani predmeti (`svijetli` u `mjesta.json`) ni noću ne potamne; bez toga bi Osaka noću izgubila natpise.
- Gospodin koji hrče na trajektu prvi put progovori, ali ime ni sad ne kaže do kraja.
- Ling najavi da se sat vraća, a Mate misli da ga je osvojio. U Šangaju se to može nastaviti.
- Komisija je kulen upisala kao vozilo, a na planinu smije samo hrana, teret ili vozilo sa zimskom opremom: tri načina na Fujiju su tri upisa u obrazac.
- Mali čamac prođe na Fujiju, u Osaki, u Šangaju i četvrti, zadnji put u Guilinu. U njemu je kapetan Stipe, a Mate ga ne prepozna. U Guilinu čovjek iz čamca viče "Sve po voznom redu", a slikaru je rekao da je inače na većem brodu: tragovi za obrat.
- Suvenir s Fujija je stari pečat s ratnikom, jer se njime otvara put do tajnog levela; službeni pečat za kulen dobije se na vrhu.
- U Kyotu Mate riješi jedan mobitel, a u ceremoniji zazvoni drugi, koji je teta Kata spakirala za svaki slučaj. Tako mini igra vrijedi uz sva tri načina.
- Jelen pojede kartu za brod, vrati pola (HONG), a drugu polovicu (KONG) odnese krdo; zato se trči kroz park.
- U Nari se skače preko lanadi koja spava, a pred odraslim jelenom klanja. Razmak među njima raste s brzinom, inače dva skoka zaredom ne bi bila moguća.
- Prvenstvo ima kvalifikacije i finale: u uvodu kulen ispadne iz ruksaka i pobijedi u kvalifikacijama, pa postane vozilo i dobije cilj. Finale je utrka u Drift areni, i ondje dobiva drugu medalju.
- U Tokiju kulena nema u ruksaku, jer trči po gradu; vidi se na velikim ekranima. Način A je krišku pojeo onaj tko ga je našao.
- Gospodin koji hrče pojavi se u avionu i u metrou, a čuje se i u maminu pozivu: ona je jedan level iza.
- Neki gradovi u Japanu na karti su razmaknuti više nego u stvarnosti, inače bi se točke preklopile. Karta nema državnih granica.
- "Prijelaz": između struja ljudi nema mjesta za predah, osim na otoku u sredini. Bez otoka ga ni robot nije mogao proći.
- U garaži svjetlo ne ovisi o satu (`doba` u `mjesta.json`), jer se onamo može stići i ujutro, a finale je "večeras". Zato Sato kaže da je ispod zemlje uvijek večer.
- U Drift areni suparnici ne voze zajedno s kulenom: vozi se jedan po jedan, a njihovi su bodovi pragovi za ocjenu. Kulen dobije drugu medalju i kad vozi loše, jer su ostali ispali.
- Bodovi se ne mogu nakupiti vrtnjom u krug, struganjem uz ogradu ni stalno povučenom ručnom: na pravcu ona samo koči.
- Pečat s Fujija potreban je da kulen bude upisan i smije na brod; to kaže kondukterka u vlaku.
- Natpisi 入口 (ulaz), カレー (curry), タイヤ (guma), もち (kolač od riže), うどん (rezanci), しか (jelen), たこ (hobotnica), えび (škamp), のりば (ukrcaj), 包子 (okruglice na pari), 北京 (Peking), 车 (vozilo), 山 (planina), 止まれ (stani, kako piše na cesti), 出口 (izlaz), 茶 (čaj), 本 (knjiga), ラーメン (ramen), カメラ (kamera), 西安 (Xi'an) i 面 (rezanci) samo su ukras.
- Nova igra je u `Zadnji_Brod_Za_Split/zadnji-brod/`, jer i prve dvije imaju svaka svoju mapu. Druga igra ostaje u `Zadnji_Let_Za_Split/zadnji-let/`.
- Dokument nabraja šest komada odjeće, ali ne kaže koji ide uz koji završetak: Legenda - kimono jakna, Najbrži - trkaći kombinezon, Dobar sin - mamin džemper, Dvije medalje - majica s pandom, Večera na molu - kapetanska kapa, Kuhar - kuharska pregača.
- Pokloni za stare igrače: ljetna košulja za prvu igru, zimska jakna za drugu.
- Jozo je Sir od početka, pa šljem nosi uvijek.
- Kulen je u izborniku na kotačima i s tablicom ST 1, jer ga je komisija upisala kao vozilo.
- Brod ima boje zadnjeg busa i zadnjeg aviona, kao trag za obrat s kapetanom.
