# Reporte de QA · 25/11/2026

> Actualizado tras el rediseño v2 (tipografía Red Hat Display/Text, contenedor 1400 px, hero de sangrado completo, sin fondo de puntos). Lighthouse móvil en `/` tras v2: 100/100/100/100, LCP 1.65 s, CLS 0, 123 KB transferidos (dos fuentes en lugar de una).

Entorno: Windows 11, Node 22.14, Astro 5, Chromium 1223 (Playwright) en headless. Servidor: `astro preview` en `127.0.0.1:4321` (sin red real; los tiempos son de laboratorio, **no** CWV de campo).

## Build y tipos

| Comprobación | Resultado |
|---|---|
| `npm run build` | OK · 10 páginas estáticas en 1.0 s |
| `npm run check` (astro check) | 0 errores, 0 avisos, 0 sugerencias (25 archivos) |
| JS en bundle | 0 KB externo; dos scripts inline (menú móvil ≈1.6 KB, formulario ≈2.5 KB) |
| CSS total | 22.7 KB sin comprimir (tres hojas por ruta) |
| Transferencia inicial portada | 87 KB (Lighthouse `total-byte-weight`) · presupuesto ≤600 KB |

## Lighthouse móvil (simulado, 12.x)

Tres ejecuciones en `/`; valores idénticos en las tres (mediana = valor).

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 1.5 s | 0 | 0 ms |
| `/proveedores` | 100 | 100 | 100 | 100 | 1.5 s | 0 | 0 ms |
| `/servicios/asistencia-vial` | 100 | 100 | 100 | 100 | 1.5 s | 0 | 0 ms |

Hallazgo corregido durante QA: dos numerales decorativos (`.card__n`, `.steps__n`) fallaban contraste (1.4:1 y 2.1:1). Se cambiaron a `#4F6276` sobre blanco (6.1:1) y `#8FB4D9` sobre navy (6.4:1).

## Responsive (Playwright, captura de página completa)

| Viewport | Páginas | Overflow horizontal |
|---|---|---|
| 390×844 | 8/8 | ninguno |
| 1440×900 | 8/8 | ninguno |

Pendiente: validación manual en 320, 360, 430, 768 y 1024 px y en dispositivos reales (Safari iOS, Chrome Android). El diseño usa una columna hasta 640 px, dos/tres columnas desde 768/900 px.

## Accesibilidad funcional (Playwright)

| Prueba | Resultado |
|---|---|
| Menú móvil: foco inicial al abrir | Botón «Cerrar menú» |
| Shift+Tab desde el primer foco | Envuelve al último elemento (teléfono) → trampa de foco correcta |
| Escape | Cierra el menú y devuelve el foco al botón de apertura |
| Clic en backdrop | Cierra el menú |
| Formulario vacío + enviar | Estado «Revisa los campos marcados…» (aria-live), foco al primer campo inválido (`#f-empresa`), errores asociados por `aria-describedby` |
| Honeypot relleno | Envío ignorado silenciosamente |
| Estructura (10 páginas) | 1 H1 por página, `lang="es-PA"`, skip-link, `<main>`, canonical absoluta, meta description 44–178 caracteres, 0 imágenes sin `alt` |
| Enlaces internos | 0 rotos (verificación sobre `dist/`) |
| Errores de consola | 0 en las 16 cargas |

Pendiente: lectura con NVDA/VoiceOver; axe como complemento.

## SEO técnico

- `sitemap.xml` generado con 9 URL canónicas; `robots.txt` permite todo + `OAI-SearchBot`.
- JSON-LD: `Organization` en todas; `Service` + `BreadcrumbList` en servicios. Sin reseñas, ratings ni FAQ markup (las FAQ son contenido visible).
- Open Graph y Twitter card con imagen 1200×630 generada del logo oficial.
- `/404` con `noindex`.

## Limitaciones y lo no medido

- No hay CWV de campo ni pruebas en red móvil real.
- No se probó en navegadores distintos de Chromium.
- El formulario usa `mailto:`; no hay prueba de entrega ni persistencia porque no existe integración aprobada.
- El aviso de privacidad es borrador.
- Contenido con `status: 'proposed'` no está aprobado por dirección.

## Auditoría del equipo · 04/12/2026

Cuatro agentes en paralelo (visual con Impeccable, accesibilidad, QA funcional, rendimiento) sobre la vista previa. Resultado antes: 0 enlaces rotos, 0 errores de consola, 0 overflow en 7 anchos; Lighthouse 100/100/100/100; Impeccable: etiquetas en versalitas sobre títulos en todas las páginas, salto de nivel de encabezado en /servicios, acento lateral en /privacidad; visual: H1 de portada en 4 líneas en escritorio, ~190 px vacíos sobre el CTA de proveedores, centrado móvil inconsistente, formulario/legal centrados en escritorio; defectos: «S.A..» en el pie, teléfono con paréntesis inicial rechazado, dominio fijo en JSON-LD de servicios.

Correcciones aplicadas (commit «Auditoría del equipo»): barra bicolor en lugar de etiquetas; H1 a 14ch; CTA sin relleno superior; `.center-sm` para móvil; wrappers alineados a la izquierda; grid de 3 columnas desde 900 px; objetivos táctiles ≥ 44 px; `text-wrap`; `scroll-margin-top`; logo responsive WebP/PNG con `<picture>` (y soporte `srcset` en `rewrite-base.mjs`); animación del hero solo con opacidad; `rise` sin opacidad (el H1 es el LCP).

Después: Impeccable 0 antipatrones en las 8 páginas; 0 overflow en 320–1440; 0 errores de consola; Lighthouse móvil en `/`: 100/100/100/100, LCP 1,35 s (antes 1,71), 85 KB (antes 126), elemento LCP = H1.

### Accesibilidad (04/12/2026)
Lighthouse accesibilidad 100 y axe-core 4.10.2 sin violaciones en las 10 páginas. Hallazgos manuales corregidos: anillo de foco azul sobre fondos oscuros (2,1:1 → blanco, ≥ 11:1; WCAG 1.4.11); borde de campos del formulario 1,39:1 → `#7A8A9B` 3,5:1 (1.4.11); clic perdido tras un envío fallido por el desplazamiento del mensaje de error bajo el puntero (validación al salir del campo pospuesta hasta después del clic y limpieza del error al corregir; reproducción del agente ahora pasa en escritorio y móvil); región `role="status"` ya no se oculta con `display:none` (4.1.3); leyenda «Los campos marcados con * son obligatorios»; `autocomplete="address-level1"`; `inert` en `main`/`footer` con el menú móvil abierto; logo con área táctil de 44 px. Pendiente: prueba con lector de pantalla real (NVDA/VoiceOver), Safari/iOS y modo de alto contraste.

## Teléfono animado del hero · 12/12/2026

Instalación del componente `PhoneJourney` (pedido de dirección del 11/12/2026) y verificación sobre la build local con Chrome headless (Puppeteer), sin tocar dispositivos reales.

- `npm run check` y `npm run build`: 0 errores, 10 páginas.
- Acomodo medido: 1280 px → teléfono 230×468, panel 517×656, hero 784 px de alto, pasos en columna; 900 px → teléfono 219×446, panel 335 px; 390 px → teléfono 250×509, panel 350 px, sin desborde horizontal. Coincide con lo previsto en el handoff.
- 0 errores de consola en los tres anchos; bucle de 34,4 s (apertura 4,4 s · canal 3,4 s · solicitud 11,9 s · seguimiento 8 s · encuesta 6,7 s) que reinicia sin errores.
- Seguimiento: en 27 muestras por ancho (81 en total) la grúa y el pin del cliente quedaron siempre dentro del mapa y por encima de la tarjeta inferior.
- Controles: las pestañas saltan a su paso (`aria-current="step"`), la pausa detiene el reloj y las animaciones CSS continuas y su nombre accesible cambia «Pausar»/«Reproducir», todo operable con teclado y con anillo de foco blanco de 3 px visible. Objetivos táctiles ≥ 44 px.
- `prefers-reduced-motion`: sin reproducción automática; se muestra el chat completo con el botón «Reproducir»; las pestañas muestran el estado final de cada paso.
- Sin JavaScript: se ve el chat fijo y los controles quedan ocultos.
- Lighthouse móvil en `/`: 100/100/100/100; LCP 1,1 s (antes 1,35 s), CLS 0, TBT 0 ms, 105 KB transferidos. axe-core 4.14 sin violaciones a 1280 y 390 px y con movimiento reducido.
- Build de GitHub Pages (`PAGES_BASE`): las imágenes del teléfono y el módulo JS quedan prefijados con `/intelasist-web`.
- Corrección sobre el código entregado: el observador de visibilidad leía solo la primera entrada de cada llamada; cuando el navegador agrupaba dos cruces (salir y volver a entrar, p. ej. al cambiar el tamaño de la ventana) el teléfono quedaba detenido. Ahora manda la última entrada; reproducido 0/9 veces tras el cambio (antes 5/5 con el flujo de prueba).

Pendiente: Safari iOS y Chrome Android reales, lector de pantalla y modo de alto contraste.

## Entrada animada de las tarjetas de servicios · 12/12/2026

Propuesta de animación del handoff (Tarea 2) construida sin librerías: entrada escalonada al hacer scroll (16 px, 70 ms entre tarjetas, una sola vez) e icono que sube 2 px y crece un 6 % al pasar el cursor. El contenido de las tarjetas no cambia; los textos de viaje, mascotas y «y más» siguen pendientes de dirección.

- Medido en `/` y `/servicios/` con Chrome headless: las tarjetas pasan de opacidad 0 a 1 con retrasos de 0, 70 y 140 ms; el icono en hover queda en `matrix(1.06, 0, 0, 1.06, 0, -2)`.
- El script se carga después de la rejilla, así que ésta conserva tres hijos y la regla que centra la tercera tarjeta a 760 px sigue aplicando (720 px de ancho).
- `prefers-reduced-motion` y sin JavaScript: las tarjetas se muestran de inmediato, sin desplazamiento ni opacidad 0.
- Lighthouse móvil en `/servicios/`: 100/100/100/100, LCP 0,8 s, CLS 0.
