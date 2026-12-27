# BiciCoruña Planner

Aplicación web progresiva (PWA) para planificar desplazamientos en bicicleta por A Coruña.

## Funciones del MVP

- Mapa interactivo basado en OpenStreetMap y Leaflet.
- Estaciones BiciCoruña y disponibilidad consultada desde el feed público GBFS.
- Red ciclable oficial municipal (ArcGIS REST).
- Origen y destino por estación, dirección o ubicación actual.
- Cálculo de ruta con perfil de bicicleta y visualización del recorrido.
- Diseño móvil tipo app, navegación inferior y modo pantalla completa.
- Búsqueda de lugares y comercios (por ejemplo, Marineda City) con selección de resultados y estaciones próximas.
- Filtros para bicicletas normales y eléctricas según los datos publicados por GBFS.
- Icono de inicio iOS y metadatos para guardar en pantalla de inicio de Safari.

## Ejecutar en local

No necesita compilación ni dependencias npm. Desde esta carpeta ejecuta:

```bash
python3 -m http.server 8080
```

Abre `http://localhost:8080`.

> No abras `index.html` directamente como archivo: para que funcionen las peticiones de datos y el service worker hace falta servirlo por HTTP/HTTPS.

## Publicar en GitHub Pages

1. Crea un repositorio público en GitHub, por ejemplo `bicoruna-planner`.
2. Sube todos los archivos de esta carpeta a la raíz del repositorio.
3. En **Settings → Pages**, selecciona **Deploy from a branch**.
4. Elige la rama `main` y la carpeta `/ (root)`, y guarda.
5. GitHub publicará la web en `https://TU-USUARIO.github.io/bicoruna-planner/`.
6. Abre esa dirección en Safari del iPhone → botón Compartir → **Añadir a pantalla de inicio**.

## Fuentes y servicios externos

- BiciCoruña GBFS: `https://acoruna.publicbikesystem.net/customer/gbfs/v2/gbfs.json`
- Red ciclable municipal: servicio ArcGIS REST del Concello da Coruña, capa 10 de `Publica/RED_CICLABLE`.
- Geocodificación: Nominatim / OpenStreetMap.
- Enrutamiento ciclista: instancia pública de OSRM con perfil `routed-bike` de FOSSGIS.
- Mapa base: OpenStreetMap.

## Limitaciones importantes del prototipo

- Los servicios públicos externos pueden limitar peticiones, cambiar sus URLs o dejar de responder; no están bajo el control de esta aplicación.
- La ruta depende de la cartografía de OpenStreetMap y del perfil ciclista del servidor. La opción “Tranquila”/“Carril bici” en esta primera versión selecciona una alternativa disponible y muestra la red municipal como referencia; **todavía no optimiza matemáticamente el porcentaje de carril bici ni las pendientes**.
- La disponibilidad de bicicletas y anclajes es orientativa y puede variar entre consulta y llegada a la estación.
- La aplicación no desbloquea bicicletas ni sustituye la app oficial de BiciCoruña.

## Licencias y atribución

El mapa utiliza datos © OpenStreetMap contributors. Los datos municipales deben conservar su atribución al Concello da Coruña. El feed GBFS de BiciCoruña está catalogado como CC-BY-4.0 en Mobility Database; revisa las condiciones de cada fuente antes de redistribuir o explotar los datos.


## Identidad visual

La aplicación usa una identidad propia inspirada en movilidad urbana y no incorpora el escudo ni el logotipo oficial del Concello. El manual municipal vigente exige supervisión y visto bueno del Servicio de Innovación y Desarrollo Tecnológico para usar las marcas municipales; consulta https://www.coruna.gal/web/gl/concello/administracion/imaxe-corporativa?argIdioma=es antes de añadirlas.


## Funciones añadidas en v4
- Iniciar una navegación GPS dentro del mapa después de calcular una ruta ciclista. Requiere HTTPS y permiso de ubicación del navegador.
- Introducir manualmente un origen para localizar estaciones cercanas y comparar la distancia/tiempo andando mediante el perfil peatonal de OpenStreetMap.
- La distancia peatonal se calcula para las estaciones candidatas más próximas en línea recta y luego se ordena por recorrido a pie; si el servicio peatonal falla, se informa al usuario.

La navegación es una ayuda visual GPS, no un navegador giro a giro con instrucciones de voz. Mantén atención a la vía y señalización.

## Versión 5
- La ficha emergente de cada estación muestra el desglose de bicicletas no eléctricas y eléctricas cuando el servicio GBFS publica ese dato.
- Se reorganizó el panel: estación más cercana, punto de salida y punto de llegada.
- Se añadió selector de idioma: español, gallego, inglés, alemán y francés.
- Nueva cabecera blanca con skyline lineal inspirado en A Coruña y paleta pastel.
