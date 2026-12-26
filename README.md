# Sitio web público — Plásticos Espinal

Página de presentación del negocio con su catálogo sin precios (HTML/CSS/JS puro, sin
dependencias externas). Diseño 4: **«hermana del CRM, más sobria»** (oct 2026).

## Diseño

- **Cabecera:** una cápsula azul noche con la cinta roja y azul como borde y
  olas tenues por dentro (`img/ondas.svg`). Logo al centro en su caja blanca;
  a la izquierda el teléfono y a la derecha **«Pida ahora»** (WhatsApp), el
  gemelo del botón «Vender» del CRM. El menú va debajo, en pastillas
  centradas. Desde 1120 px la cabecera queda fija.
- **Página clara:** secciones alternas `#eef2fc` / blanco; títulos de sección
  en Archivo Black en mayúsculas sobre una línea de 2 px; el producto manda.
- **Sin animaciones de entrada.** Lo interactivo solo sube 1 px al pasar el
  mouse y se hunde al tocarlo; con `prefers-reduced-motion`, ni eso.
- **Colores de uso:**
  - azul noche `#0e1a47`: cápsula, bloque de teléfono en Contacto y pie;
  - azul `#1e49b8`: enlaces, íconos y pastilla del menú activo;
  - verde `#0f7a43`: todos los botones de WhatsApp del cuerpo y la línea
    ecológica;
  - amarillo `#ffc933`: solo acción o cifra («Pida ahora», el número de
    WhatsApp en Contacto y «Saltar al contenido»), nunca decoración;
  - rojo `#e63927`: solo en la cinta (arriba de la cabecera y del pie); el
    texto rojo y los filos rojos usan `#c42b1c`.
- Todo el texto va en **usted** («Pida», «Pregunte», «Conozca»).

## Dónde vive

- **Esta carpeta** (`plasticos-espinal-web/`, en el Escritorio dentro de
  "Plasticos Espinal") es el repositorio real del sitio.
- **GitHub**: <https://github.com/johanmontealegre13/plasticos-espinal-web>
  (rama `main`).
- **Hosting**: Cloudflare Pages (proyecto `plasticos-espinal-web`), que
  publica solo cada `git push` a `main`. Lee `_headers` tal cual.
- **Dominio en producción**: <https://plasticosespinal.com> (se configura en
  el panel de Cloudflare, no en el repositorio).
- El CRM es un proyecto aparte: `~/PlasticosEspinal-CRM` (Flask; ver su
  `CLAUDE.md`).

## Ver el sitio en el computador

```bash
python3 -m http.server 5500 --directory "/Users/johanmontealegrep/Desktop/Plasticos Espinal/plasticos-espinal-web"
```

Luego abre <http://localhost:5500/>.

## Publicar un cambio

1. Edita los archivos **en una rama**, no en `main`: lo que llega a `main`
   sale al aire en ~1 minuto (Cloudflare Pages).
2. Si tocaste un CSS o JS, sube su `?v=N` en todas las páginas que lo piden.
   `_headers` los guarda 7 días en caché; sin subir el número, los visitantes
   siguen viendo la versión vieja. `node pruebas/versiones.mjs` dice cuál
   falta, y la revisión automática lo exige.
   Los de la tienda también se guardan 7 días (`guardar()` en
   `functions/_middleware.js`); sus logos y videos, 30: uno nuevo lleva otro
   nombre. El QR del pago nunca se guarda.
3. Si cambias el script embebido de `index.html`, recalcula su huella
   `sha256` en la CSP de `index.html`, `404.html`, `terminos/`, `privacidad/`,
   `_headers` y `.htaccess`
   (la prueba que falla dice cuál es la huella nueva).
4. Corre la revisión (abajo), abre un PR y fusiona cuando salga en verde.

## Pruebas y revisión automática

Viven en `pruebas/` (no en la raíz a propósito: un `package.json` en la raíz
haría que Cloudflare instale dependencias y podría publicar `node_modules`).

```bash
cd pruebas
npm ci                 # la primera vez
npm run check          # lint + tipos + pruebas rápidas + navegador
node versiones.mjs     # ¿subí el ?v= de lo que cambié? (frente a origin/main)
npm run mutaciones     # rompe a propósito partes críticas en una copia y
                       # comprueba que alguna prueba lo atrapa
```

| Qué | Dónde |
|---|---|
| Enlaces, CSP, caché, regresiones de contenido | `pruebas/unit/sitio.test.mjs` |
| Que `tienda/catalogo.json` esté bien escrito | `pruebas/unit/catalogo.test.mjs` |
| La puerta de la tienda (nadie entra sin cuenta, subdominio, noindex) | `pruebas/unit/candado.test.mjs` |
| Intermediario de Mi cuenta (clave del CRM, galletas, rutas) | `pruebas/unit/mi-cuenta.test.mjs` |
| La lógica de cada función de la tienda (llegada, buscador, guardados, GPS, vendedor) | `pruebas/unit/*.test.mjs` con su nombre |
| Canasta y domicilio | `pruebas/e2e/tienda.spec.js` |
| Cada función de la tienda en Chromium | `pruebas/e2e/*.spec.js` con su nombre |
| La entrada (bienvenida, crear cuenta, entrar, olvidé) y Mi cuenta (pedidos, datos) | `pruebas/e2e/mi-cuenta.spec.js` |
| La tienda con cuenta (precio por cantidad, datos de entrega de la cuenta) | `pruebas/e2e/con-cuenta.spec.js` |
| Inicio y 404 en Chromium, con las cabeceras reales de `_headers` | `pruebas/e2e/inicio.spec.js` |

GitHub Actions (`.github/workflows/revision.yml`) corre todo en cada PR y en
cada push a `main`. Cloudflare publica `main` sin esperarla: para que nada
roto llegue al aire, en GitHub se marca «Revisión del sitio» como obligatoria
(Settings > Branches > main).

## ✏️ Datos pendientes de mejorar

1. **Reseñas reales** — «Nosotros» solo invita a dejar reseña en Google.
   Cuando haya reseñas reales (con permiso) o ficha de Google Business
   Profile, pueden sumarse ahí.
2. **Fotos del local** — las escenas de `img/escenas/` son de referencia,
   hechas con IA (ver su `CREDITS.txt`). Seis ya muestran productos de verdad
   (repostería, heladería y salsas en el mosaico por negocio; portacomidas,
   bolsas de papel y moldes de aluminio en las categorías): se hicieron con la
   foto real de cada producto como referencia. Las demás son genéricas. Del
   local solo hay capturas de videos y maquetas con gente inventada, y esas no
   se muestran como el local. Una foto real entra con nombre nuevo, cambiado
   en `index.html`. Lo visual del catálogo lo ponen las fotos en uso de cada
   producto (ver «Catálogo público»).
3. **Presentaciones de venta** — cuando se definan ("paca x100", "desde 1
   caja"), añadirlas a las tarjetas del catálogo; también un bloque "Los más
   pedidos" con productos concretos.

## Estructura de archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La página completa (franja, cabecera, portada, marcas, categorías en carrusel, mosaico por negocio, banners mayorista y ecológico, confianza, nosotros, preguntas, contacto) |
| `css/estilos.css` | Todos los estilos («vitrina de mostrador»: patrones de tienda grande con los colores del `:root` del CRM) |
| `js/principal.js` | JS mínimo con `defer` (año del pie, sombra de la cabecera, menú activo, aparecer al bajar, el carrusel con flechas, puntos y pausa, y la pausa de la cinta de marcas); el sitio funciona sin JavaScript |
| `img/` | Logo restaurado en SVG (`logo-color.svg`, el mismo del manual de marca), favicons, `escenas/` (fotos del inicio), `productos/` (fotos que usa la tienda), `ondas.svg` y `og-image.jpg` |
| `favicon.ico`, `site.webmanifest` | Iconos del navegador y de "agregar a pantalla de inicio" |
| `robots.txt`, `sitemap.xml` | Para Google |
| `_headers` | Cabeceras de seguridad y caché que aplica Cloudflare Pages |
| `404.html` | Página de error con la cabecera, «Volver al inicio» y pedido por WhatsApp (rutas desde la raíz) |
| `pruebas/` | Pruebas automáticas y herramientas de revisión (no hacen parte de la página) |
| `.github/workflows/` | Revisión automática en GitHub |

## Secciones de la página

0. **Franja** noche con el domicilio gratis y **cabecera** blanca (logo,
   dirección, teléfono, «Pida ahora») con la banda del menú debajo. Entre las
   dos va la cinta roja y azul de la marca, la misma que abre el pie; sale en
   todas las páginas y se queda arriba cuando la cabecera queda fija.
1. **Portada ancha** (11-nov-2026, pedido de Johan): tres láminas de borde a
   borde (la mesa del Tolima, el domicilio y la línea biodegradable), fotos de
   Higgsfield con productos REALES del catálogo y la cinta roja y azul de la
   marca como objeto dentro de la escena (sin amarillo). El texto va en código
   (`img/portada/`, sin letras en la imagen). Computador y tableta: el texto
   sobre la foto, a la izquierda, con velo azul noche y una cuadrícula que casi
   no se ve; celular: la foto arriba y el texto abajo en un panel azul noche.
   Usa el mismo carrusel de las categorías (puntos, pausa, avance solo cada
   5 s; con «menos movimiento» quieto). La primera lámina lleva el título
   dictado por Johan y el WhatsApp de la portada; nunca precios de producto.
   El punto de la etiqueta es verde y late como un «en línea».
2. **Marcas** que distribuimos: cinta que avanza sola, con botón de pausa; con
   «menos movimiento» queda quieta. Solo marcas que de verdad se venden, cada
   una con su logo y sus colores (`img/marcas/`): el de su página oficial o el
   archivo que mandó el negocio, nunca uno sacado de otro lado ni dibujado. El
   logo que trae fondo de color lleva la casilla de ese color (`.marca--sol`,
   `.marca--wau`); `es-alta` y `es-baja` emparejan el tamaño de los que son
   muy cuadrados o muy alargados. Sumar o quitar una marca es cambiar las
   cuatro listas iguales de `index.html` y la lista `MARCAS` de
   `pruebas/e2e/inicio.spec.js`.
3. **Categorías** (`#catalogo`) — carrusel de 10 tarjetas; cada una abre una
   ventana con lo que trae y el botón a la tienda. Sin JS es una fila deslizable.
4. **Sectores** — mosaico parejo (alta | dos | dos | alta); cada negocio lleva
   a la tienda.

**Pedir va a la tienda** (Johan, 11-nov-2026): la cabecera, la portada, la
línea ecológica y contacto llevan a la tienda en línea. WhatsApp queda solo para
dudas, con un botón en contacto. Sin burbuja flotante ni WhatsApp en el pie,
sectores o banners.
5. **Banners**: mayorista (oscuro) y línea ecológica (`#ecologicos`, claro).
6. **Confianza**: cuatro tarjetas, cada una con el filo de arriba del color
   de su ícono.
7. **Nosotros** con tres cifras y enlace para dejar reseña en Google.
8. **Preguntas** — `details` nativos + datos `FAQPage` (el texto visible debe
   seguir siendo espejo exacto del JSON-LD) y los términos del domicilio.
9. **Contacto**: cómo se pide en tres pasos numerados (buscar en el
   catálogo, escribir por WhatsApp, recibir), el botón de WhatsApp, dirección,
   horario, teléfono y enlace al mapa. Los pasos no llevan botones.

## Seguridad

- `_headers` (Netlify/Cloudflare Pages) y `.htaccess` (Apache/cPanel) con:
  CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy`, HSTS y caché. **Mantener ambos archivos sincronizados.**
- `<meta http-equiv="Content-Security-Policy">` en `index.html` como respaldo.
- El único script inline es el de `index.html` (abre arriba e ignora el
  `#ancla`, salvo si se llega desde nuestras propias páginas). Si cambia,
  calcula su hash:
  `printf "NUEVO_SCRIPT" | openssl dgst -sha256 -binary | openssl base64`
  y actualízalo en `_headers`, `.htaccess` y la meta CSP.
- `.well-known/security.txt` con contacto para reportes de seguridad.

## Cumplimiento de la Front-End Checklist

Título <65 caracteres, descripción <160, favicons completos, Open Graph +
Twitter Card, `lang="es"`, un solo H1 con jerarquía correcta, HTML semántico,
`rel="noopener"` en todos los `target="_blank"`, `alt` en todas las imágenes,
enlace "saltar al contenido", `:focus-visible`, `prefers-reduced-motion`, datos
estructurados JSON-LD (negocio local + FAQ), sitemap y robots. Cero peticiones
externas, JS con `defer`, sin errores en consola. Contrastes AA verificados en
los pares principales de la paleta. Probado en escritorio y móvil.

## Historial de diseños

1. **Diseño 1** — primera versión.
2. **Diseño 2 "Cartel de plaza"** — azul noche, stickers rotados, sombras
   duras de imprenta (respaldo en `../respaldo-diseno-20260814_191840/`).
3. **Diseño 3 "Mercado de día"** (ago 2026) — claro y comercial,
   basado en el lenguaje visual del sector mayorista (Darnel, Carvajal, MAHA).
   Direcciones alternativas documentadas en `../analisis-rediseno-2026/`.
4. **Diseño 4 «hermana del CRM, más sobria»** (actual, oct 2026) — la cápsula
   y los botones del CRM sin su lado festivo (morado, neón, vidrio,
   animaciones de entrada).

## Sin catálogo propio: todo se pide en la tienda (y políticas)

- **El catálogo `/productos/` ya no existe** (decisión de Johan, 11-nov-2026):
  todo botón de pedir y todo enlace a productos lleva a la tienda en línea
  (`https://tienda.plasticosespinal.com/`). Su dirección se va con 301 a la
  tienda (`functions/_middleware.js`, `destinoProductos`), y un enlace viejo a
  una ficha (`/productos/?p=ID`) abre ese mismo producto en la tienda (`#p=ID`),
  para que no se pierda ningún enlace compartido. Con él se fueron
  `js/catalogo.js` y las funciones `functions/api/catalogo.js` y
  `functions/api/foto/`: la página pública ya no le pide nada al CRM.
- **Sin precios en lo público** (decisión de Johan, 9-nov-2026): el precio
  publicado obliga (art. 26, Ley 1480). Los precios solo los ve quien entró a la
  tienda con su cuenta.
- Las tarjetas de «Compre por categoría» abren una ventana con lo que trae la
  categoría y el botón a la tienda; sin JavaScript, la tarjeta lleva a la tienda.
  Los sectores y el banner mayorista también van a la tienda.
- «Así se ven en su mesa» (inicio, 11-nov-2026, pedido de Johan): seis fotos de
  muestra fijas en HTML (`img/en-uso/`), sin enlace, con el nombre dentro de la
  foto (velo azul noche, Archivo Black y la cinta roja y azul de la portada).
- Medidor de visitas: Cloudflare Web Analytics (sin galletas). La CSP deja pasar
  su guion (`static.cloudflareinsights.com`) y su envío (`cloudflareinsights.com`);
  se enciende en el panel de Cloudflare Pages, no en el código.
- `/terminos/` y `/privacidad/`: las políticas públicas (las de la tienda viven
  en su subdominio). El pie de todas las páginas públicas trae enlaces rápidos,
  políticas y contacto.

## Tienda en línea (`tienda.plasticosespinal.com`, en pruebas: nadie entra sin cuenta)

- Vive en la carpeta `tienda/` y se abre en **tienda.plasticosespinal.com**
  (decisión de Johan, 10-nov-2026). Es el mismo proyecto de Cloudflare Pages:
  `functions/_middleware.js` reconoce el subdominio y sirve `/` desde `tienda/`,
  `/terminos/` desde `tienda/terminos/` y así. Lo que la tienda pide por su ruta
  completa (`/tienda/tienda.css`, `/tienda/mi-cuenta/api/…`) pasa tal cual, y
  una página pedida con `/tienda/` delante se manda a su dirección limpia.
  `plasticosespinal.com/tienda/…` (con o sin www) redirige con 301 al subdominio.
- **Fotos de producto**: las tarjetas piden `?ancho=480` (el CRM las achica) y la
  ficha la completa. Cloudflare guarda una copia 7 días para no pedírsela al Mac.
- Los enlaces entre páginas de la tienda van **relativos** (`terminos/`,
  `../mi-cuenta/`) y los scripts calculan su raíz (`RAIZ`: `/` en el subdominio,
  `/tienda/` en las pruebas y vistas previas). Un enlace a la página principal
  va completo (`https://plasticosespinal.com/`): en el subdominio, `/` es la tienda.
- **`_routes.json`** dice qué rutas despiertan las funciones; lo demás (fotos,
  letras, estilos) se sirve solo y no gasta peticiones del plan gratis. Una
  página nueva de la tienda (`tienda/<algo>/`) necesita ahí `/<algo>` y `/<algo>/*`
  (una prueba lo exige).
- Para que el subdominio funcione hace falta, una sola vez, agregarlo en
  Cloudflare: Workers & Pages → plasticos-espinal-web → Custom domains →
  «Set up a custom domain» → `tienda.plasticosespinal.com` (Cloudflare crea el
  registro DNS solo). Primero el dominio y después publicar este cambio: si se
  publica antes, `/tienda` de la página redirige a un subdominio que aún no existe.
- **Vista previa** (`*.pages.dev`): `<vista previa>/?sitio=tienda` la muestra
  como el subdominio; `?sitio=web` vuelve a la página. En las pruebas en
  navegador, `tienda.localhost:4173` imita el subdominio (`pruebas/servidor.mjs`).
- **Nadie entra sin cuenta** (decisión de Johan, 10-nov-2026; antes había una
  contraseña de prueba). Sin la galleta de la sesión (`pe_sesion`), el middleware
  manda toda página de la tienda a la entrada (`/mi-cuenta/`, con `?volver=` para
  regresar a lo que se pidió); sin cuenta solo se ven la entrada, los términos y
  la política de datos. El middleware solo mira que la galleta exista: si la
  sesión vale lo dice el CRM (catálogo con `sesion: false` y sin precios, 401 en
  lo demás), y ahí la tienda misma manda a la entrada. Mientras está en pruebas
  **no tiene enlaces desde el sitio** y todo va `noindex`.
- **La entrada** (`tienda/mi-cuenta/index.html`, `entrada.css`, `cuenta.js`): una
  sola página con sus pantallas (bienvenida, crear cuenta en tres pasos, entrar y
  olvidé mi contraseña). El cliente crea su cuenta (nombre, cédula, celular),
  confirma su WhatsApp escribiendo el código que le manda la tienda (o, si el CRM
  está en «cliente_escribe», mandándonos el que le muestra la página) y pone su
  contraseña; después entra con cédula o celular + contraseña, y «Olvidé mi
  contraseña» repite la confirmación por WhatsApp. Al entrar vuelve a lo que
  estaba viendo (solo direcciones de la misma tienda). En un celular donde ya
  entró alguien, abre directo en «Entrar».
- **Mi cuenta**: en la cabecera despliega un panel pequeño (Mis pedidos, Mis
  datos, Salir). Ve sus compras de tienda y mostrador, descarga el recibo PDF y
  edita nombre, barrio, dirección e indicaciones (celular y documento NO: son la
  llave).
- **El pedido** no pide la cédula (el CRM pone la de la cuenta) y propone los
  datos de entrega: lo último que esa cuenta escribió en ese celular y, si no, lo
  guardado en «Mis datos». La canasta suma con el **precio por cantidad** que
  manda el CRM en `escalones` (`precioDe` en `tienda.js`); la ficha lo anuncia.
  Los datos vienen del CRM a través de `functions/tienda/mi-cuenta/api/[[ruta]].js`,
  el único de la tienda que habla con el CRM (lo público solo lee el catálogo y
  las fotos, ver «Catálogo público»): le pone la clave `PORTAL_CLAVE` (secreto de
  Cloudflare Pages, el mismo valor del `.env` del CRM) y guarda la sesión del
  cliente en una galleta HttpOnly. Sin ese secreto el portal dice que no pudo
  traer los datos (el secreto va en Production y solo se carga en la siguiente
  publicación). El navegador nunca ve la dirección del CRM.
- Diseño «tienda primero»: búsqueda y canasta arriba, categorías en fotos,
  combo, lo más pedido y compra por tipo de negocio; Plásticos Espinal queda en
  el logo y el pie.
- Foto de cada producto: la que tiene en el CRM. El catálogo trae su `foto`
  (nombre del archivo) y la imagen pasa por el intermediario
  (`/tienda/mi-cuenta/api/tienda/foto/<archivo>`), así que sale en la tienda
  sola en cuanto se sube al CRM. Sin foto, la de su categoría.
- Los productos, precios, disponibilidad y domicilio salen del CRM (por el
  intermediario `/tienda/mi-cuenta/api/tienda/catalogo`): la tienda no tiene
  precios propios.
- `tienda/catalogo.json` trae solo lo de la página y Johan lo cambia a mano.
  Todo es opcional: si una clave falta, queda mal escrita o el archivo no
  carga, la tienda sigue sin eso (sin horario, por ejemplo, queda el texto fijo
  de la franja). Su `nota` repite esta explicación para quien abre el archivo.
  - `whatsapp`: el número entre comillas, solo dígitos y con el 57 adelante.
  - `pago`: `qr` (la imagen del QR Bre-B) y `llave` (el texto de la llave).
  - `categorias`: la foto de cada categoría (`id`, `nombre`, `imagen`); va a
    la categoría del CRM cuyo nombre lleva la primera palabra de este.
  - `horario.alistar_min`: los minutos que tarda en alistar y llevar un pedido,
    contando solo los minutos en que la tienda está abierta.
  - `horario.dias`: los tramos abiertos de cada día, como
    `[["08:00", "12:30"], ["14:00", "18:30"]]`: hora de 24 (`HH:MM`) y la de
    abrir antes que la de cerrar. Los días van en minúscula y sin tilde
    (`domingo`, `lunes`, `martes`, `miercoles`, `jueves`, `viernes`, `sabado`);
    un día que no está, o con `[]`, no abre.
  - `horario.festivos`: las fechas de los festivos, `"AAAA-MM-DD"`. **Hay que
    renovar la lista cada año**: la que trae hoy llega hasta el 2027-12-25, y
    después de la última fecha la tienda trata los festivos como días normales.
  - `horario.festivo`: el día de `dias` con cuyo horario se atiende en
    festivo, entre comillas (`"domingo"`). Sin esta clave, en festivo no se
    atiende.
  - `sinonimos`: `"palabra": ["otra", "otra más"]`. Quien busca la palabra
    (una sola) también ve los productos que tienen alguna de las otras. Va en
    **un solo sentido**: para que valga al revés, se escribe también al revés.
  - `entrega`: el punto de la tienda (`tienda.lat`, `tienda.lng`) y
    `radio_km`, hasta dónde en línea recta se acepta la ubicación del GPS del
    cliente (solo El Espinal). Números sin comillas.
  - `vendedor`: quién vende, como pide la Ley 1480 (`nombre`, `documento`,
    `direccion`, `telefono`, `correo`), entre comillas. Sale en el pie de la
    tienda y en los términos; lo vacío (`""`) no se muestra.
- Después de cambiar el archivo: `cd pruebas && npm test`.
  `unit/catalogo.test.mjs` es la única prueba que lee el archivo de verdad y
  dice en palabras qué quedó mal escrito; las demás usan copias congeladas
  (`pruebas/unit/fixtures/` y `SITIO_FIJO` en `pruebas/e2e/ayudas.js`), así
  que cambiar una hora, un festivo o un sinónimo no las pone rojas.
- La canasta se guarda en el navegador; «Pedir ya» manda el pedido al CRM
  «Por confirmar» (el CRM pone precios y domicilio) y luego se paga con el QR
  Bre-B o en efectivo.
