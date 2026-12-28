# Publicar y dar a conocer BiciCoruña Planner

Web prevista: https://matulife.github.io/BiciCoruna/

## Publicar los archivos

1. Abre el repositorio de GitHub y entra en la rama que publica Pages.
2. Sube el contenido de esta carpeta a la raíz del repositorio. Incluye index.html, app.js, styles.css, seo.css, sw.js, el manifest, las imágenes, sitemap.xml y las carpetas gl, en, de y fr completas.
3. Confirma los cambios. En Settings > Pages comprueba la rama y la carpeta de publicación.
4. Abre la web y las páginas /gl/, /en/, /de/ y /fr/. Si ves la versión anterior en el móvil, recarga la web y vuelve a abrirla.

El título en español es «BiciCoruña Planner | Estaciones y rutas en bici por A Coruña». Las guías traducidas enlazan a la app en su idioma. El sitemap y las etiquetas de idioma apuntan a la dirección anterior.

Si cambia la dirección pública, ejecuta desde esta carpeta:

    python3 preparar_seo.py https://TU-USUARIO.github.io/TU-REPOSITORIO/

Después vuelve a subir los cinco index.html y sitemap.xml.

## Registrar en Google Search Console

1. Abre https://search.google.com/search-console/ con tu cuenta de Google.
2. Pulsa Añadir propiedad y elige Prefijo de URL. Introduce https://matulife.github.io/BiciCoruna/ exactamente.
3. Elige la verificación por archivo HTML. Descarga el archivo que proporciona Google y súbelo sin cambiar su nombre ni contenido a la raíz del repositorio, junto a index.html.
4. Espera a que Pages publique el archivo. Abre su URL bajo /BiciCoruna/ para comprobar que está disponible y pulsa Verificar en Search Console. Conserva el archivo en el repositorio.
5. En Sitemaps introduce sitemap.xml y pulsa Enviar. Si la interfaz pide la URL completa, usa https://matulife.github.io/BiciCoruna/sitemap.xml.
6. En Inspección de URLs pega la dirección principal. Usa Probar URL publicada y después Solicitar indexación. Repite para las guías si lo deseas.
7. Revisa Indexación de páginas y Rendimiento durante las semanas siguientes. La indexación y la posición dependen de Google.

## Difusión local

- Comparte la web con asociaciones ciclistas y grupos vecinales de A Coruña. Pide permiso a los moderadores antes de publicar en sus espacios.
- Prepara una captura del mapa y una demostración breve de cómo buscar una estación y planificar un trayecto.
- Presenta la herramienta a comunidades universitarias y medios locales de movilidad. Explica que es un proyecto independiente y enlaza al servicio oficial.
- Publica novedades útiles cuando incorpores mejoras. Consulta en Search Console qué búsquedas llevan a la web y mejora las guías según esas consultas.

### Texto para compartir en español

¿Buscas una bici de BiciCoruña cerca de ti? Con BiciCoruña Planner puedes consultar estaciones y anclajes libres y preparar una ruta en bici por A Coruña. Es una herramienta independiente y gratuita. Pruébala aquí https://matulife.github.io/BiciCoruna/

### Texto para compartir en gallego

Buscas unha bici de BiciCoruña preto de ti? Con BiciCoruña Planner podes consultar estacións e ancoraxes libres e preparar unha ruta en bici pola Coruña. É unha ferramenta independente e gratuíta. Pruébaa aquí https://matulife.github.io/BiciCoruna/
