# Inventario de assets

| Archivo | Origen | Uso | Derechos |
|---|---|---|---|
| `public/images/logo-intelasist.png` (1048×157) | Logo oficial del sitio vigente, recortado el margen transparente; sin alterar formas ni color | Header, OG, JSON-LD | Intel Asistencia, S.A. |
| `public/images/logo-intelasist-white.png` | Derivado del anterior (relleno blanco, misma silueta) | Footer sobre navy | Derivado del oficial |
| `public/images/apple-touch-icon.png` (180×180) | Generado: fondo navy + logo blanco | iOS | Derivado del oficial |
| `public/images/og-intelasist.png` (1200×630) | Generado: logo sobre blanco + barra bicolor | Open Graph / Twitter | Derivado del oficial |
| `public/favicon.svg` | Monograma "I/A" en navy/azul de marca | Pestaña del navegador | Propio |
| `public/fonts/redhat-display-latin-var.woff2` | Google Fonts (Red Hat Display, OFL) | Titulares, botones, navegación | SIL OFL 1.1 |
| `public/fonts/redhat-text-latin-var.woff2` | Google Fonts (Red Hat Text, OFL) | Cuerpo de texto | SIL OFL 1.1 |
| Teléfono animado del hero | `src/components/PhoneJourney.astro` (marcado y CSS) + `src/scripts/phone-journey.js`; iconos SVG dibujados a mano | Portada | Propio |
| `public/images/cabina-whatsapp.png` (128×128) | Foto de perfil de la cabina en WhatsApp, entregada por Tom el 12/12/2026 (ilustración «Asistencia - Soporte», sin logos de terceros) | Avatar del chat en PhoneJourney | Por confirmar con dirección |
| Mapa de calles de PhoneJourney | OpenStreetMap (Obarrio / El Cangrejo, Ciudad de Panamá), convertido a dos `<path>` SVG estáticos en `PhoneJourney.astro`; no se cargan teselas ni librerías de mapas. Los rótulos (Calle 50, Vía Brasil, Vía España, Av. Samuel Lewis, Av. Ramón Arias, Av. Israel) son los nombres reales de esas vías | Escena de seguimiento | © OpenStreetMap contributors (ODbL); la etiqueta «© OpenStreetMap» dentro del mapa es obligatoria |

## Pendiente de dirección

- **Fotografía**: la foto del sitio actual (grúa, Getty ID 2191710462) está licenciada a través del constructor GoDaddy y **no se reutiliza**. Se necesita fotografía propia o con licencia (personal real, grúas, asistencia en hogar, atención humana) para: hero de portada, cabeceras de servicios, página Nosotros. Formatos de entrega: AVIF/WebP + JPG fallback, mínimo 1600 px de ancho; con alt descriptivo y permisos de rostros/placas.
- **Logo vectorial** (SVG/AI/PDF) y manual de marca, si existen.
- **Logos de socios** autorizados por escrito (activarían la variante con evidencia de `PartnerProof`).
