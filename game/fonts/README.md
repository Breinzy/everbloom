Fonts bundled so the game works offline (both SIL Open Font License 1.1):

- Nunito, by Vernon Adams, Cyreal and Jacques Le Bailly: https://fonts.google.com/specimen/Nunito
- Pixelify Sans, by Stefie Justprince: https://fonts.google.com/specimen/Pixelify+Sans

Latin subsets of the variable fonts, as served by Google Fonts.

`pixelify-digits.woff2` is ours: a 2 and a 5 drawn on Pixelify's pixel grid, because its own 5 reads as an S at small
sizes and its 2 as an 8. The page maps them over Pixelify Sans for U+0032 and U+0035 only (made by
`tools/fonts/make_digits.py`).
