# Checklist de lanzamiento

## A. Aprobaciones de dirección (bloqueantes)

- [ ] Copy de hero, servicios, proceso y proveedores (`status: 'proposed'` en `src/content/site.ts`).
- [ ] Confirmar que `+507 397-0612` e `info@intelasist.com` siguen vigentes y a qué público se destinan (hoy: teléfono = asistencia 24/7; correo = empresas/proveedores).
- [ ] Alcance real de "24/7" y de "operación en Panamá".
- [ ] Categorías y requisitos de proveedores; destino del formulario (correo/CRM) y responsable.
- [ ] Aviso de privacidad revisado por responsable legal (Ley 81 de 2019); plazos de retención.
- [ ] Fotografía con derechos (ver `docs/ASSETS.md`).
- [ ] Socios/métricas con período y fuente, o mantener la variante sin evidencia.
- [ ] Decisión sobre GPTBot (entrenamiento) en `robots.txt`; OAI-SearchBot ya permitido.
- [ ] Analítica: herramienta, consentimiento y actualización del aviso de privacidad.
- [ ] Teléfono del hero (`phoneJourney` en `src/content/site.ts`, todo `proposed`): textos, número de WhatsApp 6513-5555 (el sitio publica hoy +507 397-0612) y que el seguimiento en vivo y la encuesta se muestren como capacidades del servicio.
- [ ] Excepciones del hero aprobadas por dirección (ver `docs/BRAND-TOKENS.md`, «Excepción: interfaz de chat en PhoneJourney»): colores de interfaz de chat y animación en bucle con pausa.
- [ ] Derechos de la foto de perfil de la cabina (`public/images/cabina-whatsapp.png`, ver `docs/ASSETS.md`).

## B. Técnico pre-producción

- [ ] `npm run build` y `npm run check` sin errores.
- [ ] Hosting estático con HTTPS (Netlify/Vercel/Cloudflare Pages/GoDaddy hosting estático).
- [ ] Redirecciones 301 (`docs/ROUTES.md`).
- [ ] Headers: HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, CSP ajustada (`default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'`). Nota: Astro inyecta `<script type="application/ld+json">` y scripts inline por componente; si la CSP bloquea inline, activar `experimental.csp` de Astro o hashes. El teléfono del hero (`src/scripts/phone-journey.js`) se empaqueta como módulo externo en `/_astro/`, compatible con `script-src 'self'`.
- [ ] Caché: `public/fonts` e `images` con `Cache-Control: max-age=31536000, immutable`; HTML sin caché larga.
- [x] Staging: vista previa en GitHub Pages (`.github/workflows/pages.yml`) con `noindex` automático y enlaces prefijados por `scripts/rewrite-base.mjs`. Producción se construye con `npm run build` (sin `PAGES_BASE`) y queda indexable.
- [ ] Verificar HTTP 200, canonicals, `sitemap.xml`, `robots.txt` en el dominio real.
- [ ] Google Search Console + Bing Webmaster Tools: enviar sitemap; IndexNow opcional.
- [ ] Revisión manual en Safari iOS y Chrome Android (dispositivos reales).
- [ ] PhoneJourney probado en Safari iOS y Chrome Android reales (container queries, mapa SVG, pausa y pestañas con teclado). Hasta ahora solo se probó en Chrome de escritorio, a tamaños de escritorio y móvil.
- [ ] Lighthouse móvil (3 ejecuciones, mediana) y registro de CWV reales tras 28 días.

## C. Post-lanzamiento (30/60/90 días)

- [ ] Línea base: impresiones/clics no marcarios, visitas a `/servicios/*`, consultas de proveedores válidas.
- [ ] Revisión mensual de contenido; trimestral de autoridad externa (perfiles empresariales, enlaces de socios).
