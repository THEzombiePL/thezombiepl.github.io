# THEzombiePL

Portfolio w Next.js i TypeScript. GitHub Pages publikuje statyczny katalog `out/` po zmianach na gałęzi `main`.

Wersja 3D jest dostępna pod `/`, a klasyczna pod `/old/`. Obie korzystają z tych samych wpisów MDX. Adresy projektów to odpowiednio `/projekt/[slug]/` i `/old/projekt/[slug]/`.

## Praca lokalna

Użyj Node.js 22 i Bun 1.5.0, tak jak w GitHub Actions.

```sh
bun install --frozen-lockfile
bun run dev
```

Strona działa pod [localhost:3000](http://localhost:3000). Przed wysłaniem zmian uruchom `bun run check` (Biome, TypeScript, Knip) i `bun run build` (eksport oraz miniatury WebP).

Jeśli korzystasz z serwera deweloperskiego przez Tailscale, ustaw w `.env.local` zmienną `NEXT_DEV_ALLOWED_HOST` na adres IP lub nazwę hosta serwera bez protokołu i portu. Po zmianie uruchom ponownie `bun run dev`.

## Projekty

1. Skopiuj [wpis CordKit](content/projects/cordkit.mdx) i ustaw unikalny `slug`. Pole `position` określa kolejność.
2. Wstaw oryginalną grafikę do `public/images/` i podaj ścieżkę w `hero.src`. Opcjonalne `hero.background` określa tło kwadratowego logo na karcie. Pole `images` zawiera zrzuty do galerii.
3. Ustaw `demo`, `docs` i `repo` według potrzeb. Użyj `preview` tylko dla stron pozwalających na osadzanie w iframe.
4. Ustaw `draft: true`, aby ukryć wpis. Pliki w `public/` pozostają publiczne również dla szkiców.

[Definicja pól](lib/projectSchema.ts) służy do walidacji wpisów. Grafiki Open Graph, mapa strony i podstrony korzystają z tej samej listy opublikowanych projektów. Podgląd grafik jest dostępny pod [lokalnym adresem /og-preview/](http://localhost:3000/og-preview/).

## Publikacja

GitHub Actions odczytuje domenę i nazwę repozytorium z kontekstu GitHub. Opcjonalne zmienne `NEXT_PUBLIC_SITE_URL` (adres domeny bez ścieżki) i `NEXT_PUBLIC_REPO_NAME` (nazwa repozytorium) pozwalają odtworzyć adresy lokalnie w `.env.local`. Repozytoria kończące się na `.github.io` działają w katalogu głównym.
