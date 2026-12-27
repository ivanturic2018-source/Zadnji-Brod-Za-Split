# Zadnji brod za Split

2D pixel art igra na hrvatskom, nastavak igara [Zadnji bus za Split](https://ivanturic2018-source.github.io/Zadnji-Bus-Za-Split/) i [Zadnji let za Split](https://ivanturic2018-source.github.io/Zadnji-Let-Za-Split/). Kulen tete Kate službeno je upisan kao prijevozno sredstvo, a jedini brod za Hrvatsku koji ga prima polazi iz Hong Konga. Mate i Sir Jozo moraju onamo iz Tokija.

**Igraj: https://ivanturic2018-source.github.io/Zadnji-Brod-Za-Split/**

Igra ima 13 mjesta, 14 mini igara, tajni level, šest završetaka i ljestvicu. Što je napravljeno, i što je provjereno piše u [BILJESKE.md](spisi_o_igri/BILJESKE.md).

- `frontend/` je cijela igra (Phaser 3, TypeScript, Vite). Radi i sama.
- `backend/` je ljestvica najboljih i primanje komentara (Express, TypeScript, SQLite).
- `feedback/` su komentari igrača; kako ih preuzeti piše u [PROCITAJ.md](feedback/PROCITAJ.md).

## Što treba

[Node.js](https://nodejs.org) 24 ili noviji. Baza je ugrađena u njega, pa se ništa drugo ne instalira.

U PowerShellu se piše `npm.cmd`, jer Windows često blokira samo `npm`. Na Macu i Linuxu piši `npm`, a `copy` zamijeni s `cp`.

## Prvo pokretanje

Naredbe kreću iz ove mape (`zadnji-brod`). Datoteke `.env` se namjerno ne dijele s kodom; ako ih već imaš, preskoči naredbe `copy`.

```powershell
cd frontend
npm.cmd install
copy .env.example .env
cd ../backend
npm.cmd install
copy .env.example .env
cd ..
```

## Pokretanje igre

```powershell
cd frontend
npm.cmd run dev
```

Otvori <http://localhost:5175>. Zaustavlja se s `Ctrl+C`. Prva igra radi na portu 5173, a druga na 5174, pa sve tri mogu biti upaljene u isto vrijeme. Ljestvica se pokreće sama uz igru.

Bez ljestvice sve ostalo u igri radi, a umjesto nje piše "Ljestvica trenutno nije dostupna".

**Iz VS Codea:** otvori mapu `zadnji-brod` i pritisni `F5`. Zaustavlja se sa `Shift+F5`.

## Kontrole

| | Računalo | Mobitel |
|---|---|---|
| Hodanje | strelice ili A i D | gumbi sa strelicama dolje lijevo |
| Trčanje | Shift | gumb s dvostrukom strelicom |
| Razgovor i radnja | E, razmaknica ili Enter | gumb E |
| Biranje u izborniku | strelice gore i dolje, pa E | dodir |
| Pauza i povratak | Esc | gumb za pauzu |

**Isprobavanje na mobitelu** (u istoj Wi-Fi mreži): pokreni `npm.cmd run dev -- --host` i na mobitelu otvori adresu ispisanu pod `Network`. Dok je igra tako pokrenuta, može je otvoriti svatko u istoj mreži.

## Prečaci za isprobavanje

Rade samo uz `npm.cmd run dev`, a uz njih se ništa trajno ne sprema:

- <http://localhost:5175/?mjesto=osaka> kreće od zadanog mjesta; isto rade `tokio`, `drift`, `fuji`, `kyoto`, `nara`, `sangaj`, `peking`, `zid`, `xian`, `chengdu`, `guilin` i `hong-kong`.
- <http://localhost:5175/?mjesto=tokio&uvod> kreće od bijega kulena.
- <http://localhost:5175/?zavrsetak=legenda> kreće od obrata i zadanog završetka; ostali su `brzina`, `sin`, `medalja`, `mol` i `kuhar`. Uz `&od=trk`, `zavrsetak`, `spica`, `upis` ili `kraj` kreće od te scene.
- <http://localhost:5175/?tajna=ratnik> kreće od tajnog levela, uz pečat s Fujija u džepu; ostali dijelovi su `lampion`, `dvor`, `slaganje`, `cijel`, `krivo` i `povratak`. Uz `?zavrsetak=` bilo koji od njih znači da je dvor već iza Mate.
- Uz mjesto može i `&kulen=30`, `&novac=5`, `&energija=20` ili `&minute=600`.

## Postavke

Nakon promjene ponovno pokreni taj dio.

| Datoteka | Varijabla | Značenje |
|---|---|---|
| `frontend/.env` | `VITE_LJESTVICA` | adresa ljestvice |
| `backend/.env` | `PORT` | port backenda |
| `backend/.env` | `FRONTEND_ADRESA` | jedina adresa s koje se smije pristupiti ljestvici |
| `backend/.env` | `BAZA` | datoteka baze |

Rezultati na računalu su u `backend/ljestvica.db`; za praznu ljestvicu zaustavi igru i obriši tu datoteku. Objavljena igra ima svoju ljestvicu na internetu (https://zadnji-brod-ljestvica.zadnji-bus-backend.workers.dev); s ovom na računalu nema veze.

## Gotova verzija i objava

Adresa ljestvice ugradi se pri izgradnji, pa se za internet zada ovako:

```powershell
cd frontend
$env:VITE_LJESTVICA='https://zadnji-brod-ljestvica.zadnji-bus-backend.workers.dev'; npm.cmd run build; Remove-Item Env:VITE_LJESTVICA
```

Datoteke su u `frontend/dist/`. Stranica na internetu je sadržaj te mape na grani `gh-pages`, a kod je na grani `main`. Ljestvica se objavljuje iz mape `backend` naredbom `npm.cmd run internet`.

## Provjere

U svakoj od mapa `frontend` i `backend` (testovi uspoređuju njihova pravila, pa trebaju obje):

```powershell
npm.cmd test
npm.cmd run provjera
```

Težina mini igara, izmjerena automatskim igračima, iz mape `frontend`:

```powershell
$env:VITE_TEZINA=1; npx.cmd vitest run testovi/prijelaz.test.ts testovi/drift.test.ts testovi/uspon.test.ts testovi/caj.test.ts testovi/naklon.test.ts testovi/kuglice.test.ts testovi/dizalo.test.ts testovi/utrka.test.ts testovi/stube.test.ts testovi/ratnici.test.ts testovi/tiho.test.ts testovi/splav.test.ts testovi/trajekt.test.ts testovi/slaganje.test.ts --silent=false; Remove-Item Env:VITE_TEZINA
```

## Ako nešto ne radi

- **`npm` nije prepoznat:** instaliraj Node.js i ponovno otvori terminal.
- **Port 5175 ili 3003 je zauzet:** igra ili ljestvica već radi u drugom terminalu.
- **"Ljestvica trenutno nije dostupna":** provjeri adresu u `frontend/.env`. Na <http://localhost:3003/api/zdravlje> treba pisati `{"ok":true}`.

Puni zahtjevi su u [PROMPT.md](spisi_o_igri/PROMPT.md).
