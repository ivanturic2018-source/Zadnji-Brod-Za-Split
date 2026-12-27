# Komentari igrača

Nakon upisa na ljestvicu igrač može ostaviti komentar. Komentari se spremaju u bazu, a u ovu mapu preuzimaju se u datoteku `komentari.txt`, najnoviji prvi. Dok igra nije objavljena, čitaju se iz baze na ovom računalu; kad se objavi, iz one na internetu.

- **Dvoklik na `preuzmi-komentare.cmd`** preuzme sve komentare i otvori ih.
- Kad igra bude objavljena, preuzmu se i sami svaki put kad se igra pokrene na računalu (`F5` u VS Codeu ili `npm.cmd run dev`).

Ne piši ništa svoje u `komentari.txt`, jer se svaki put napiše iznova.

`komentari.txt` se ne šalje na GitHub: repozitorij je javan, a igračima piše da komentar vidi samo autor igre.

## Ako preuzimanje ne radi

Provjeri internet. Ako je prijava u Cloudflare istekla, u mapi `backend` pokreni:

```powershell
npx.cmd wrangler login
```

## Brisanje komentara

U mapi `backend` prvo pogledaj brojeve komentara:

```powershell
npx.cmd wrangler d1 execute zadnji-brod-ljestvica --remote --config cloudflare/wrangler.jsonc --command "SELECT id, nadimak, komentar FROM komentari ORDER BY id"
```

Zatim umjesto 0 upiši `id` onoga koji brišeš:

```powershell
npx.cmd wrangler d1 execute zadnji-brod-ljestvica --remote --config cloudflare/wrangler.jsonc --command "DELETE FROM komentari WHERE id = 0"
```
