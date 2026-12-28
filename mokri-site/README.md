# Mokri shop

A static shop for Mokri in the black and gold Atelier style. No build step: serve this folder with any web server.

```bash
python3 -m http.server 8000 --directory mokri-site
```

- `data.js`: every piece (name, price, text, photos) and the five departments. Edit this to change the shop.
- `app.js`: pages, bag, search and sizes. `style.css`: the look. `fonts/`: Tenor Sans (Open Font License).
- `img/`: photographs from Unsplash, free for commercial use under the Unsplash License.

Pieces, prices, sizes and the size guide are samples. Checkout is not connected to a payment provider, and the bag is saved only in the visitor's browser. Replace the stock photographs with your own garments before selling.
