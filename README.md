# BiciCoruña Planner · versión 7

Aplicación web progresiva (PWA) para consultar estaciones BiciCoruña y planificar desplazamientos en bicicleta por A Coruña.

## Cambios de esta versión

- Nuevo icono de la aplicación con el logo de la Torre de Hércules y la bicicleta. Se aplica al icono de la cabecera, favicon, manifest de la PWA y acceso directo de iPhone.
- Icono del selector de idioma en verde salvia, coordinado con la paleta pastel.
- Al tocar una estación del mapa aparecen sus datos y las acciones **Salir desde aquí** y **Destino**.
- Eliminada la elección entre ruta rápida, tranquila o carril bici: se calcula una única ruta ciclista.
- El resultado muestra kilómetros y tiempo estimado.
- Sustituida la navegación GPS interna por enlaces para enviar el recorrido a Google Maps o Apple Maps.
- Iconos inferiores personalizados para Estaciones, Planificar y Mapa. El icono de Mapa utiliza el recurso `Mapa.webp` aportado; los otros dos son pictogramas creados a juego porque no se encontraron archivos equivalentes en los recursos disponibles.
- Caché del service worker actualizada a v7.

## Funciones que se mantienen

- Mapa interactivo OpenStreetMap con estaciones y red ciclable municipal.
- Disponibilidad de bicicletas y anclajes consultada mediante GBFS.
- Búsqueda de estaciones, direcciones y lugares.
- Filtros de bicicleta normal y eléctrica.
- Localización GPS para encontrar estaciones próximas.
- Posibilidad de escribir el origen manualmente y buscar estaciones cercanas a pie.
- Modo claro/oscuro e idiomas español, gallego, inglés, alemán y francés.

## Ejecutar en local

No necesita compilación ni dependencias npm. Desde esta carpeta:

```bash
python3 -m http.server 8080
```

Abre `http://localhost:8080`. No abras `index.html` directamente como archivo: para que funcionen las peticiones de datos y el service worker hace falta HTTP/HTTPS.

## Publicar o actualizar en GitHub Pages

1. Descomprime el ZIP.
2. Sube **todos los archivos y recursos** a la raíz del repositorio, sustituyendo los anteriores.
3. En GitHub, confirma los cambios (`Commit changes`).
4. Mantén Pages en `main` y `/(root)`.
5. En iPhone, abre la web publicada en Safari, pulsa Compartir y después **Añadir a pantalla de inicio**. En Chrome/Android usa **Instalar aplicación** o **Añadir a pantalla de inicio**.

## Servicios externos

- BiciCoruña GBFS: `https://acoruna.publicbikesystem.net/customer/gbfs/v2/gbfs.json`
- Red ciclable municipal: servicio ArcGIS REST del Concello da Coruña.
- Geocodificación: Nominatim / OpenStreetMap.
- Enrutamiento ciclista: servicio público OSRM/FOSSGIS.
- Mapa base: OpenStreetMap.

La distancia y el tiempo son estimaciones. Los servicios externos y la disponibilidad de bicicletas pueden variar. La app no desbloquea bicicletas ni sustituye la aplicación oficial de BiciCoruña.


## Versión 8
- Autocompletado de lugares en origen y destino al escribir (con sugerencias seleccionables).
- Al elegir estación cercana al origen, se asigna a Punto de salida.
- Al elegir estación cercana al destino, se asigna a Punto de llegada y se priorizan estaciones con anclajes libres.
- Se usa el archivo Logo beige.webp como marca y Mapa.webp para el acceso Mapa. No se incluyen iconos inventados para Estaciones y Planificar porque esos dos archivos gráficos no estaban en los recursos recibidos.


## Versión 10

Se unificaron los campos de dirección/lugar con los campos de punto de salida y llegada. Las sugerencias de lugares y las tres estaciones cercanas aparecen debajo del campo correspondiente; la búsqueda «Estación más cercana a mí» conserva sus resultados en su propia tarjeta.
