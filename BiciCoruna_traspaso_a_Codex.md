# BiciCoruña Planner — traspaso de contexto para Codex
Fecha: 28-12-2026

## Objetivo
Aplicación web/PWA para planificar desplazamientos con BiciCoruña en A Coruña. Debe funcionar en iPhone/Safari y Android/Chrome y publicarse mediante GitHub Pages. El usuario también trabaja en el proyecto desde Codex de escritorio.

## Estado
- Última versión mencionada: `bicoruna-planner-v10.zip`.
- La v10 reorganizó la pantalla para reducir espacio vertical.
- No se ha confirmado una prueba interactiva completa de búsquedas reales ni se conoce aquí la URL pública de GitHub Pages.
- Antes de modificar, abrir e inspeccionar el proyecto real de Codex y trabajar sobre sus archivos actuales. No reconstruirlo solo desde este documento ni sobrescribir cambios más recientes.

## Diseño e identidad visual
- Paleta pastel: verde salvia, beige, crema y verdes apagados.
- `Logo beige.webp` (bicicleta y Torre de Hércules) debe ser el logo principal y el icono PWA/acceso directo.
- Recursos gráficos existentes: `Logo beige.webp`, `Mapa.webp`, `IMG_2770.png`, `IMG_2771.png`.
- El usuario ha insistido en que los iconos inferiores «Estaciones», «Planificar» y «Mapa» deben ser los recursos que ya están en la carpeta del proyecto, no iconos nuevos inventados. `Mapa.webp` se identificó para Mapa; revisar visualmente IMG_2770.png e IMG_2771.png y asignarlos a los otros apartados según su contenido.
- Idiomas directos en cabecera: ES, GL, EN, AL y FR. Icono de idioma armonizado con la paleta.
- Modo oscuro con botón luna/sol y preferencia persistente.
- Para refrescar el icono en iPhone puede ser necesario borrar el acceso directo anterior y volver a añadir la web desde Safari.

## Funcionalidades generales
1. Buscar estaciones BiciCoruña y mostrar disponibilidad de bicicletas y anclajes libres; distinguir eléctricas y convencionales cuando los datos lo permitan.
2. Planificar estación a estación o desde/hacia una dirección, calle o lugar.
3. Al buscar una dirección, no dejar como resultado final el pin de la dirección: localizar y mostrar las tres estaciones BiciCoruña más cercanas.
4. Mostrar distancia y tiempo estimado andando a cada una de las tres estaciones.
5. Al seleccionar una estación, incorporarla inmediatamente al campo correcto: salida o llegada.
6. Centrar/mostrar en el mapa la estación elegida, no quedarse en la dirección original.
7. Para salida, priorizar estaciones con bicicletas disponibles y respetar el filtro normal/eléctrica/ambas.
8. Para llegada, priorizar estaciones con anclajes libres.
9. Si falla el proveedor de rutas peatonales, se puede usar una estimación geográfica, pero indicarla como aproximada; no presentar distancia en línea recta como ruta real.
10. Calcular distancia total y duración estimada entre las estaciones elegidas.
11. Enviar la ruta a Google Maps o Apple Maps. Se eliminó el seguimiento GPS interno «Iniciar ruta con GPS».
12. Se eliminó «¿Qué tipo de ruta prefieres?» porque el usuario quiere una sola ruta.
13. Mantener mapa de A Coruña, estaciones y red ciclable si los datos lo permiten.
14. Búsqueda de lugares/comercios (por ejemplo Marineda City) con sugerencias mientras se escribe.
15. GPS para localizar la estación más cercana; si no hay ubicación o se planifica con antelación, permitir origen manual.
16. Filtros para bicicleta normal, eléctrica o ambas.
17. Interfaz móvil compacta, tipo aplicación.

## Comportamiento prioritario de búsqueda

### Salida
- Un solo campo: «Punto de salida», que también sirve para escribir «¿De dónde quieres salir?».
- Al escribir dirección, calle, estación o lugar, mostrar sugerencias inmediatamente debajo.
- Al elegir dirección/lugar, resolver coordenadas y mostrar debajo las tres estaciones BiciCoruña más cercanas.
- Al tocar una estación, actualizar instantáneamente el mismo campo de salida.
- El mapa debe representar la estación seleccionada, no el lugar buscado.

### Llegada
- Un solo campo: «Punto de llegada», que también sirve para buscar «Estación más cercana a mi destino».
- Mostrar sugerencias debajo mientras se escribe.
- Al seleccionar dirección/lugar, mostrar debajo las tres estaciones más cercanas.
- Al tocar una estación, actualizar instantáneamente el mismo campo de llegada.
- Priorizar estaciones con anclajes libres.
- El mapa debe representar la estación elegida.

### «Estación más cercana a mí»
- Mantenerla como bloque independiente.
- Sus resultados no deben mezclarse con los resultados de salida o llegada.

### Distribución acordada en v10
1. Bloque independiente «Estación más cercana a mí», con sus propios resultados.
2. Un solo campo «Punto de salida», con sugerencias de lugares y las tres estaciones debajo.
3. Un solo campo «Punto de llegada», con sugerencias de lugares y las tres estaciones debajo.
No duplicar un campo de búsqueda y otro campo de punto seleccionado. La selección actualiza el mismo campo.

## Problemas observados y pruebas imprescindibles
El usuario informó que al buscar «Buenavista 31» se mostraba la ubicación de la dirección, pero no las estaciones próximas. La solución solicitada es ofrecer tres estaciones BiciCoruña cercanas para elegir.

Probar manualmente:
1. Escribir «Buenavista 31» en salida: sugerencias de geocodificación; al elegir dirección, aparecen tres estaciones; elegir una actualiza salida al instante.
2. Repetir en llegada: las tres opciones aparecen debajo de llegada y elegir una actualiza llegada.
3. Verificar que las opciones son estaciones BiciCoruña reales, no la dirección buscada.
4. Comprobar distancias y tiempos andando con proveedor real y el fallback.
5. Confirmar disponibilidad: bicicletas para salida, anclajes libres para llegada.
6. Cambiar salida sin alterar llegada y viceversa.
7. Confirmar que «Estación más cercana a mí» sigue independiente.
8. Probar teclado, scroll y diseño en iPhone Safari y Android Chrome.
9. Verificar el icono PWA con `Logo beige.webp` convertido a tamaños/formato correctos.
10. Probar enlaces a Google Maps/Apple Maps con origen y destino correctos.

## Rutas
- Sin selector de tipo de ruta.
- Mostrar km y duración estimada entre las estaciones de salida y llegada.
- Botón para enviar a Google Maps y/o Apple Maps.
- Construir enlaces con coordenadas/direcciones codificadas correctas.
- Diferenciar la ruta ciclista de la ruta peatonal usada para encontrar la estación más cercana.

## Publicación
GitHub Pages se configuró como:
- Source: Deploy from a branch
- Branch: `main`
- Folder: `/ (root)`
Para actualizar, colocar los archivos finales en la raíz y hacer Commit changes. No subir solo el ZIP si Pages espera archivos en raíz. La URL del repositorio no consta aquí.

## Instrucciones para continuar en Codex
- Inspeccionar primero el proyecto real y su estado actual.
- Mantener estructura, fuentes de datos y servicios existentes salvo motivo técnico.
- Evitar regresiones.
- No afirmar que las búsquedas funcionan en vivo sin probarlas.
- Añadir pruebas para selección y actualización de campos.
- Mantener los recursos gráficos originales.
- Si se genera ZIP, comprobar que al extraer los archivos quedan directamente en la raíz esperada.

## Última petición
Compactar la pantalla:
- «Punto de salida» y «¿De dónde quieres salir?» son el mismo casillero.
- «Punto de llegada» y «Estación más cercana a mi destino» son el mismo casillero.
- Las sugerencias y las tres estaciones aparecen debajo del campo que corresponda.
- «Estación más cercana a mí» sigue independiente.
- Usar los iconos originales de la carpeta, no crear otros nuevos.
