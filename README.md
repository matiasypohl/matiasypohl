# Matías Yáñez Pohl — Data Intelligence

Tarjeta digital de una página, paleta navy + crema, con tu silueta real de cuerpo completo formada por una malla de nodos de datos que respira y reacciona al cursor (canvas puro, sin dependencias). Lista para GitHub Pages.

## Paleta
`#111844` navy · `#4B5694` azul · `#7288AE` acero · `#EAE0CF` crema

## Estructura
```
matias-site/
├── index.html
└── assets/
    ├── css/style.css
    ├── js/network.js   ← silueta (contorno trazado) + nodos
    └── img/silhouette.png  (referencia del contorno; la animación usa geometría)
```

## Publicar en GitHub Pages
1. Crea un repo `matiasyp.github.io`
2. ```bash
   git init && git add . && git commit -m "tarjeta MYP"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/matiasyp.github.io.git
   git push -u origin main
   ```
3. Settings → Pages → Branch `main` / `root` → Save → `https://matiasyp.github.io`

## Personalizar
- Colores: variables `:root` en `style.css`
- Silueta: `SIL_POLY` en `network.js` (contorno normalizado 0..1). Posición y tamaño: `figX`, `figH` en `build()`
- Densidad de nodos: `targetCount` en `build()`
- Textos / servicios / enlaces: en `index.html` (WhatsApp, LinkedIn y teléfono ya configurados)
