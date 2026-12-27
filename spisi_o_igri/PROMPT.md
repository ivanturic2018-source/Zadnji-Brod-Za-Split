# ZADNJI BROD ZA SPLIT: cijeli prompt za izradu igre

Napravi kompletnu 2D pixel art igru **"Zadnji brod za Split"**, nastavak igre "Zadnji let za Split". Svi tekstovi u igri su na hrvatskom.

**Oznake u dokumentu**
- `[FRONTEND]` = radi se u mapi `zadnji-brod/frontend/`
- `[BACKEND]` = radi se u mapi `zadnji-brod/backend/`
- `[OBOJE]` = tiče se oba dijela

**Četiri najvažnija pravila**
1. Radi korak po korak prema poglavlju 14. Nakon svakog koraka stani, reci mi kako da ga isprobam i čekaj da napišem "dalje".
2. Druga igra je u mapi `zadnji-let/`. Iz nje se uzima kod, ali se u njoj **ništa ne mijenja i ne briše**. Nova igra ide u novu mapu `zadnji-brod/` pokraj nje.
3. **Ne radi završnu cutscenu koja spaja ovu igru sa sljedećom.** Nema pisma, pozivnice ni najave nastavka. To ću tražiti posebno.
4. Ništa ne šalji na internet (GitHub, Cloudflare) dok ti to izričito ne dopustim.

Prije početka pročitaj `zadnji-let/README.md` i sve datoteke u `zadnji-let/spisi_o_igri/`, a zatim pregledaj `zadnji-let/frontend/src/` i `zadnji-let/backend/`. Ako se ovaj dokument i stari kod ne slažu, vrijedi ovaj dokument.

---

## 1. TEHNOLOGIJA I PODJELA [OBOJE]

| | FRONTEND | BACKEND |
|---|---|---|
| Mapa | `zadnji-brod/frontend/` | `zadnji-brod/backend/` |
| Alati | Phaser 3, TypeScript, Vite | Node.js 24+, Express, TypeScript, SQLite, a na internetu Cloudflare Workers i D1 |
| Zadaća | Cijela igra: izbornik, uvod, leveli, likovi, razgovori, mini igre, vožnje, završeci, grafika, zvuk, kontrole, postavke, spremanje, prikaz ljestvice | Samo ljestvica i komentari: primanje, provjera, računanje bodova, baza |
| Podaci | `localStorage` u pregledniku igrača | SQLite na računalu, D1 na internetu |
| Port na računalu | 5175 | 3003 |

- Igra mora raditi i bez backenda. Tada piše "Ljestvica trenutno nije dostupna".
- Adresa backenda je u `.env` datoteci, ne u kodu.

---

## 2. ŠTO OSTAJE ISTO KAO U DRUGOJ IGRI [OBOJE]

Kopiraj `zadnji-let/` u `zadnji-brod/`, ali **bez** `.git`, `node_modules`, `dist`, `.wrangler`, `.env`, `*.db` i `feedback/komentari.txt`.

| Što | Gdje je |
|---|---|
| Pikselizirani izgled: 320x180, cijelo uvećanje, isti stil crtanja, vlastiti font | `main.ts`, `sustavi/ekran.ts`, `grafika/` |
| Kontrole na računalu i gumbi na mobitelu, **bez ikakvih promjena** | `sustavi/kontrole.ts`, `sustavi/dodir.ts`, `sucelje/gumbi.ts` |
| Puni zaslon i poruka da se mobitel okrene | `sucelje/puniZaslon.ts` |
| Glavni izbornik s istim karticama: Nova igra, Nastavi, Secret Level, Ljestvica, Suveniri i završeci, Matina odjeća, Postavke | `scene/Izbornik.ts`, `podaci/izbornik.json` |
| Pauza: Nastavi, Postavke, Glavni izbornik | `scene/Pauza.ts` |
| Postavke: glazba, zvukovi, brzina teksta, lakše mini igre, s istim početnim vrijednostima | `scene/Postavke.ts`, `sustavi/postavke.ts`, `podaci/postavke.json` |
| Ljestvica, pojedinosti putnika, upis nadimka, komentar | `scene/Ljestvica.ts`, `Putnik.ts`, `Upis.ts`, `Komentar.ts` |
| Razgovori, izbori s prikazanom cijenom, traka sa stanjem | `sucelje/`, `sustavi/razgovori.ts` |
| Tijek mini igre (upute, "Ajmo", igra, ocjena) i sitnog posla | `miniigre/MiniIgra.ts`, `poslovi/Posao.ts` |
| Spremanje, vitrina, odjeća, zvuk generiran kodom | `sustavi/` |

**Mijenja se:** naslov, priča, leveli, likovi, razgovori, mini igre, poslovi, vožnje, karta, uvod, završeci, melodije, suveniri, odjeća i tajni level. Stari sadržaj koji se ne koristi obriši iz `zadnji-brod/`, zajedno s crtežima i testovima.

**Pazi na ovo**
- **Prefiks spremanja** u `sustavi/pohrana.ts` postaje `zadnji-brod/`. Igre su na istoj adresi i dijele `localStorage`.
- **Postavke** se preuzmu iz druge igre dok ih igrač ovdje ne promijeni. Podaci starih igara samo se čitaju.
- **Valute:** jen (¥) u Japanu, juan u Kini, HK$ u Hong Kongu. Iznos ostaje isti: "mamin tečaj". Font mora imati sve potrebne znakove.
- Stare adrese i portovi nalaze se i u `index.html`, `vite.config.js`, `.vscode/`, `.claude/`, `feedback/` i testovima.
- U špici **makni pismo iz Tokija**. Na njegovo mjesto ne dolazi ništa: nakon špice ide kartica "Kraj".

---

## 3. PRIČA [FRONTEND]

Dva tjedna nakon Božića teta Kata našla je u sandučiću avionsku kartu Split - Tokio. Na njoj piše: **Putnik: Kulen, g. Sjedalo: do prozora. Pratnja: isti kao i prije.** Kulen je pozvan na **Svjetsko prvenstvo za najbržu kobasicu**.

Problem: kulen je najsporija stvar na svijetu. Šest mjeseci visio je na istom čavlu. Organizatori su vidjeli titulu "svjetski prvak" i nisu pitali u čemu. Teta Kata je potvrdila prijavu: "Za svaki slučaj."

Mate (27) i Sir Jozo vode kulen u Tokio. Kulen na utrci nekim čudom **pobijedi**, jer Mati ispadne iz ruksaka na nizbrdici. Komisija ga zato službeno upiše kao **prijevozno sredstvo**. Prijevozna sredstva ne smiju u putničku kabinu aviona. Jedini brod za Hrvatsku koji ga prima polazi iz **Hong Konga**. Mate mora preko Japana i Kine stići na vrijeme.

**Fore koje se ponavljaju**
- **Kulen je brz.** Svi ga izazivaju na utrku: baka na biciklu, robot-konobar, panda.
- **Mama Nediljka** zove u svakom levelu osim u Hong Kongu: "Di si? Jesi jeo? Jel kulen čitav?" U pozadini se svaki put čuje nešto sumnjivo (gong, vlak, panda koja žvače) što kasnije ima objašnjenje.
- **Mali čamac.** Na četiri mjesta prođe nešto malo što vozi netko tko veselo maše. Mate ga ne prepozna.
- **Sir Jozo** i dalje ništa ne govori. Ima putovnicu, mali šljem i sve više pečata.
- **Čaj.** Netko uvijek ponudi čaj. Što je problem veći, to je ceremonija duža.

**Dva obrata na kraju** (dio ove igre, ne najava sljedeće)
1. Kapetan broda je Stipe. Opet se prekvalificirao. "Gore je bilo previše slobodno. Na moru bar ima pramac."
2. U kabini do Matine je mama s ručkom u plastičnoj kutiji. Išla je za njim cijelim putem, uvijek jedan level iza.

Igra mora biti jasna i onome tko prve dvije nije igrao: uvod u jednoj rečenici kaže tko je Mate i zašto je kulen poseban.

**Ton:** humor dolazi iz situacija i iz Mate kao izgubljenog turista. Likovi iz Japana i Kine su jednako duhoviti i pametni kao i ostali. Bez izrugivanja naglasku, izgledu ili običajima, bez politike, stvarnih osoba, robnih marki i likova iz filmova ili igara.

---

## 4. UVODNA PRIČA ("Nova igra") [FRONTEND]

Pet kadrova, preskakanje na Esc ili "Preskoči", kao u drugoj igri.

1. **Split, kuhinja tete Kate.** Kata maše kartom, kulen leži na stolu i ne miče se.
2. **Avion.** Kulen sjedi do prozora. Mate u sredini, između njega i gospodina koji hrče. Jozo čita sigurnosne upute.
3. **Tokio, dvorana prvenstva.** Protivnici: hrenovka u aerodinamičnom odijelu, salama s mlaznim motorom, kranjska s trenerom.
4. **Pravila.** Službenik čita: "Pobjednik se smatra vozilom." Mate se nasmije. To mu je zadnji put taj dan.
5. **"Tvoj cilj":** stići u Hong Kong do polaska broda, sačuvati kulen, zaraditi ako ponestane novca, čuvati energiju. Prikazuje kartu rute.

---

## 5. LEVELI [FRONTEND]

Trinaest levela, ovim redom. Svaki ima svoje pozadine u slojevima, paletu, doba dana, melodiju, likove, glavni problem rješiv na **tri načina** (A kulenom, B radom, C novcem), mini igru, sitni posao, hranu, suvenir i mamin poziv. Level traje dok igrač ne krene dalje; sve mora biti hodljivo lijevo-desno kao u drugoj igri.

| # | Level | Estetika | Smiješni problem | Mini igra | Sitni posao | Vožnja dalje |
|---|---|---|---|---|---|---|
| 1 | Tokio, Shibuya | neon, veliki pješački prijelaz, automati | Kulen se izgubio u gomili i sad ga prate kamere | **Prijelaz:** provuci se kroz val pješaka | Punjenje automata | Metro u satu špice |
| 2 | **Tokijski drift** | noć, mokar asfalt, svjetla, podzemna garaža i serpentine | Utrka prvenstva: kulen u malom autiću, Mate za volanom, Jozo suvozač | **Drift:** pogled odozgo, skretanje, klizanje, skupljanje bodova za drift | Brisanje guma | Brzi vlak |
| 3 | Planina Fuji | snijeg, jezero, odraz planine | Pečat za pobjednika dijeli se samo na vrhu staze | **Uspon:** biraj stazu i hvataj dah | Guranje snijega | Žičara i bus |
| 4 | Kyoto | crvena vrata, drveni krovovi, lampioni | Ceremonija čaja koja ne smije biti prekinuta, a mobitel zvoni | **Čaj:** prati ritam pokreta | Metenje vrta | Rikša |
| 5 | Nara | park, hramovi, jeleni | Jelen pojede Matinu kartu za brod i traži razmjenu | **Naklon:** kloni se i bježi jelenima | Slaganje keksa za jelene | Lokalni vlak |
| 6 | Osaka | kanali, divovski natpisi u obliku hrane | Kuhari misle da je kulen novi nadjev | **Kuglice:** okreći tijesto na vrijeme | Nošenje narudžbi | Noćni trajekt za Šangaj |
| 7 | Šangaj | obala s neboderima, stare uličice | Robot-konobar usvoji kulen i ne da ga | **Dizalo:** stigni robota kroz katove | Lijepljenje etiketa | Brzi vlak |
| 8 | Peking | hutong uličice, crveni zidovi, bicikli, zmajevi od papira | Baka na biciklu izazove kulen na utrku | **Utrka biciklima** | Puštanje zmaja | Motorna trokolica |
| 9 | Kineski zid | planine u magli, kule, zastave | Mate zapne na krivoj kuli, izlaz je samo na drugom kraju | **Stube:** trči i preskači | Brojanje opeka | Sanjkalište niz brdo |
| 10 | Xi'an | gradske zidine, lampioni, vojska od terakote | Kulen završi među ratnicima i čuvar misli da je dio nalazišta | **Tko je pravi:** nađi ruksak među istim kipovima | Povlačenje rezanaca | Spavaći vlak |
| 11 | Chengdu | bambus, čajane, pande, vruće lonce | Panda zagrli kulen i zaspi | **Tiho:** izvuci kulen dok panda ne gleda | Nošenje bambusa | Autobus kroz brda |
| 12 | Guilin | rijeka, strme zelene planine, splavi od bambusa | Ribar treba kulen kao kormilo | **Splav:** izbjegavaj stijene | Sušenje mreža | Vlak |
| 13 | Hong Kong | neboderi, neon, tramvaji na kat, luka | Carina ne zna gdje upisati vozilo koje se jede | **Trajekt:** pristani između brodova | Vezanje konopa | **Trk do broda** |

- **Tajfun:** nakon Chengdua stigne poruka da brod kasni 2 sata zbog vjetra.
- **Sat:** dolaskom u Kinu vrati se jedan sat unatrag. Mate misli da je to nagrada.
- **Trk do broda:** kroz luku, uz likove iz prethodnih levela koji navijaju.
- Svaka mini igra mora raditi s postojećim kontrolama i imati lakšu inačicu. Ne dodaji nove gumbe.
- Natpisi na japanskom i kineskom smiju biti ukras, ali samo stvarne i provjerene riječi (npr. "izlaz", "kolodvor"). Sve što igrač mora pročitati je na hrvatskom.

### Tajni level (kartica "Secret Level")
**Dvor cara, 210. pr. Kr.** Otključava se kao u drugoj igri: nakon prve prijeđene igre izbornik otkriva tri koraka. Pečat iz suvenira s Fujija, tri naklona pravom ratniku u Xi'anu i skretanje za svjetlom lampiona. Car naručuje kulen od terakote. Mini igra: **Slaganje ratnika** od dijelova. Mama zove i tu.

---

## 6. ZAVRŠECI [FRONTEND]

| Id | Naziv | Uvjet |
|---|---|---|
| legenda | Legenda od Istoka do Rive | na vrijeme, kulen ≥ 80 %, svih 13 suvenira, svih 12 maminih poziva |
| brzina | Najbrži na Rivi | na vrijeme, kulen ≥ 60 % |
| sin | Dobar sin | na vrijeme, kulen ≥ 20 % |
| medalja | Dvije medalje, nula kulena | na vrijeme, kulen < 20 % |
| mol | Večera na molu | brod otišao, kulen ≥ 20 % |
| kuhar | Kuhar na teretnom brodu | brod otišao, kulen < 20 % |

Svaki završetak ima svoju sliku, razgovor, karticu i otključa jedan komad odjeće. Zatim idu špica (karta puta s odlukama, zasluge, bodovi), upis na ljestvicu, komentar i kartica **"Kraj"**. Ništa poslije toga.

---

## 7. SUVENIRI I ODJEĆA [FRONTEND]

- 13 suvenira, po jedan iz svakog levela, i posebna polica za predmet iz tajnog levela.
- Odjeća: obična putna jakna, šest komada za šest završetaka (kimono jakna, trkaći kombinezon, mamin džemper, kapetanska kapa, kuharska pregača, majica s pandom) i po jedan poklon onima koji su završili prvu i drugu igru.

---

## 8. PRAVILA I BODOVI [OBOJE]

- Vrijeme, novac, energija i postotak kulena rade kao u drugoj igri.
- Početak: 8. siječnja u 9:00. Rok za brod postavi tako da najbrži put stigne s rezervom, a onaj tko radi baš sve jedva stigne. Potvrdi to testom s automatskim igračem.
- Bodovi: 10 po postotku kulena, 2 po minuti ranije (najviše 300 minuta), 50 po suveniru, 25 po maminom pozivu, 50 po odličnoj mini igri. Najviše **3200**.
- Ista pravila moraju biti u `frontend/src/podaci/pravila.json` i `backend/src/pravila.json`; test ih uspoređuje.

---

## 9. SPREMANJE I IZBORNIK [FRONTEND]

- Igra se sprema sama. "Nastavi" vraća igrača tamo gdje je stao.
- "Nova igra" preko spremljene igre prvo pita za potvrdu.
- Pozadina izbornika: luka u zoru, brod čeka, Mate i Jozo stoje uz kulen s dvije medalje. Ploča s preklopnim slovima pokazuje **ZADNJI BROD ZA SPLIT**.
- Opisi kartica napisani su iznova, u istom duhu.

---

## 10. LJESTVICA I KOMENTARI [BACKEND]

- Iste rute kao u drugoj igri: `/api/zdravlje`, `/api/rezultati`, `/api/komentari`.
- **Nova, odvojena baza i novi Worker** `zadnji-brod-ljestvica`, s vlastitim `namespace_id` za ograničenje slanja. ID-evi baza starih igara ne smiju se pojaviti u postavkama.
- Baza nosi oznaku ove igre; ako `BAZA` pokazuje na tuđu bazu, backend se ne pokreće.
- Server sam računa bodove i provjerava nadimak (2 do 15 znakova), granice brojeva i pojedinosti puta.
- Mjesta: `tokio`, `drift`, `fuji`, `kyoto`, `nara`, `osaka`, `sangaj`, `peking`, `zid`, `xian`, `chengdu`, `guilin`, `hong-kong`. Suveniri 0-13, mamini pozivi 0-12, odlične mini igre 0-13. Granice minuta uskladi s frontendom.
- Upiti samo s parametrima, ograničenje od 10 slanja u minuti, CORS samo za adresu nove igre i `http://localhost:5175`.
- `feedback/preuzmi.mts` čita novu bazu.

**[FRONTEND] dio ljestvice:** prikaz prvih 10, klik na putnika otvara njegov put po levelima, "Tvoje mjesto", upis nadimka i komentar (oboje se može preskočiti).

---

## 11. GRAFIKA I ZVUK [FRONTEND]

- Sve se crta kodom, u istom stilu kao druge dvije igre. Nema preuzetih slika ni zvukova.
- Svaki grad mora se prepoznati na prvi pogled, po siluetama i bojama.
- Nove melodije: japanska, kineska, lučka i po jedna za svaku mini igru. Sve poštuju glasnoću iz postavki.
- Postavka za manje pokreta u sustavu i dalje se poštuje.

---

## 12. PREČACI ZA ISPROBAVANJE [FRONTEND]

Samo u razvoju: `?mjesto=osaka`, `&kulen=30`, `&novac=5`, `&energija=20`, `&minute=600`, `?zavrsetak=legenda`, `?tajna=...`. Uz prečace se ništa trajno ne sprema.

---

## 13. PROVJERA [OBOJE]

- `npm.cmd test` i `npm.cmd run provjera` prolaze u obje mape.
- Testovi: sve slike i govornici iz podataka postoje, tekstovi stanu u okvire, pravila se slažu, svaka mini igra je uvijek rješiva.
- Automatski igrač prijeđe cijelu igru od izbornika do upisa na ljestvicu.
- Isprobaj na računalu i na tri veličine zaslona mobitela da se gumbi ne preklapaju.
- U `zadnji-let/` nijedna datoteka nije promijenjena.

---

## 14. KORACI IZRADE [OBOJE]

1. Temelj: kopija, novo ime, portovi, prefiks spremanja, izbornik.
2. Pravila, uvodna priča i Tokio.
3. Tokijski drift.
4. Fuji, Kyoto i Nara.
5. Osaka i trajekt.
6. Šangaj i Peking.
7. Kineski zid i Xi'an.
8. Chengdu i Guilin.
9. Hong Kong, trk do broda, obrati, završeci i špica.
10. Tajni level.
11. Vitrina, odjeća, melodije i dotjerivanje.
12. Backend i ljestvica.
13. Cjelovita provjera, README i BILJESKE. Objava tek uz moje dopuštenje.

U `spisi_o_igri/` spremi ovaj dokument kao `PROMPT.md` i vodi `BILJESKE.md` s onim što je gotovo.
