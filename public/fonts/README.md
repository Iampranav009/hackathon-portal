# Fonts

`space-grotesk-latin.woff2` and `space-grotesk-latin-ext.woff2` are the Latin
and Latin Extended subsets (variable weight, used at 400 and 700) of
**Space Grotesk** by Florian Karsten, from Google Fonts, licensed under the
SIL Open Font License 1.1 (https://openfontlicense.org).

They are self-hosted so the build never depends on fetching from Google
Fonts (a failed fetch used to break `next build`). The `@font-face` rules are
in `app/globals.css`.
