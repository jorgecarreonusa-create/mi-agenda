# Mi agenda

App web para anotar eventos con fecha y hora desde el iPhone y guardarlos en el Calendario de Apple.

- `index.html` — la app completa (formulario, lista de eventos y ajustes).
- `icon.png` — ícono para la pantalla de inicio.
- `sw.js` — service worker: genera el archivo del evento (`cal/*.ics`) con tipo `text/calendar`, porque el iPhone ya no abre enlaces `data:`. También guarda la app para usarla sin internet.
- `404.html` — página para direcciones que no existen.

## Cómo se guarda en el Calendario

- **Con un toque** (predeterminado): al guardar se abre el evento y se toca «Agregar al calendario».
- **Automático con Atajos**: la app manda el evento a un atajo de la app Atajos, que lo agrega directo al calendario elegido. Los pasos para crear el atajo están en Ajustes, dentro de la app.

La lista de eventos se guarda solo en el teléfono (almacenamiento del navegador). Los eventos quedan en el Calendario de Apple.

## Publicación

GitHub Pages desde la rama `main`, carpeta raíz.
