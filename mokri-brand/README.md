# MOKRI brand kit

Four complete logo directions for the clothing name MOKRI. Pick one to be the brand; they are not meant to be mixed.

| Direction | Suits | Logo files | Colours | Typeface |
|---|---|---|---|---|
| Block | Street, everyday | `logos/01-block` | Night `#14213D`, Cobalt `#2F55FF`, Stone `#D9D2C3`, Chalk `#F5EFE4` | Archivo, expanded semibold |
| Stencil | Workwear, caps | `logos/02-stencil` | Clay `#B8431F`, Oat `#EFE4D0`, Khaki `#8B7355`, Soot `#1E1B18` | Jost, medium |
| Atelier | Tailoring, luxury | `logos/03-atelier` | Espresso `#2B1C12`, Bone `#EDE8DF`, Brass `#B08D57`, Black `#0E0D0C` | Tenor Sans |
| Drape | Knitwear, boutique | `logos/04-drape` | Wine `#6B1420`, Cream `#F0E6D6`, Rose `#D9A3A0`, Bark `#2A1214` | Hanken Grotesk |

All four typefaces are free under the SIL Open Font License. The logos are drawn from scratch and use no font.

## Folders

- `mokri-all-brands.pdf`: all four directions in one landscape PDF. Each has its logo and colour sheet, mockups, visiting card and promo posts.
- `cards/`: visiting cards. The `-print.pdf` files are vector, 89 x 51 mm with 3 mm bleed and trim boxes set. The PNG files are previews at trim size.
- `logos/`: every logo as SVG (vector, for print) and PNG (2400 px, transparent), in brand colours, black and white.
- `boards/`: the four brand boards.
- `mockups/`: product mockups.
- `posts/`: twelve promo posts, 1080 x 1350.
- `gemini/`: prompts and a script to make a photographic mockup set with Gemini.

## Before you print or publish

- The mockups are 3D renders, not photographs of real products.
- Visiting cards carry placeholder text: name, title, phone, email and website. Replace all of it before printing. The print files are RGB, so ask the printer to convert them to CMYK or match spot colours.
- The hang-tag barcode is decorative and will not scan.
- Taglines and post copy are suggestions.
- The name has not been checked for trademarks or domain availability.
- For thread, foil or anything under 40 mm wide, use the Atelier small-use logo.

## Making the Gemini set

Image models need a key on a Google AI project with billing enabled; the free tier allows none.

```bash
GEMINI_API_KEY=your-key python3 gemini/generate.py
```

Images are written to `gemini/out`. Check the lettering on each one before use.
