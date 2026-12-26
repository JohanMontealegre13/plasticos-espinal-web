/* Intermediario del portal del cliente (Cloudflare Pages Functions).

   Las páginas de /tienda/mi-cuenta/ le piden datos a /tienda/mi-cuenta/api/*
   y ESTE archivo es el único que habla con el CRM por ellas (la página pública
   solo lee el catálogo y las fotos, sin sesión: functions/api/). El navegador
   del cliente nunca ve la dirección del CRM ni su sesión:

   - Le añade al CRM la clave del portal (secreto PORTAL_CLAVE de Cloudflare
     Pages, el mismo valor que PORTAL_CLAVE del .env del CRM) y la IP real
     del cliente, para que el CRM cuente los intentos por persona.
   - La sesión del cliente (token firmado por el CRM) vive en una galleta
     HttpOnly de este sitio: el JavaScript de la página no la puede leer.
     Es pe_sesion y vale para toda la tienda (Path=/): el middleware la mira
     para dejar pasar a las páginas (nadie entra sin cuenta), y el CRM revisa
     su firma en cada dato. Si el CRM dice que ya no vale, aquí se borra.
     Los pasos de crear cuenta y de cambiar la contraseña (registro u
     olvide -> verificar -> clave) también: cada uno deja su paso firmado en
     la galleta pe_cuenta_p y el siguiente lo toma de ahí.
   - Solo deja pasar las rutas del portal; cualquier otra da 404.
   - También lleva el pedido de la tienda (tienda/pedido…): el CRM lo recibe
     «Por confirmar»; la página guarda el código y el secreto del pedido y
     manda el secreto en X-Pedido-Secreto para ver en qué va.
   - Y la foto de cada producto de la tienda (tienda/foto/<archivo>): el CRM
     solo entrega la de lo que se vende allá; aquí pasa tal cual, como imagen.
     Con ?ancho=480 el CRM la manda achicada (tarjetas). Cloudflare guarda una copia
     7 días: no lleva datos de nadie, su nombre cambia con cada foto, y así no se le
     pide al Mac cada vez que alguien abre la tienda.
   - Y la foto de perfil de quien entró (foto/<archivo>): el CRM solo se la da
     a su dueño, y aquí pasa igual, sin guardarse en ningún caché compartido.

   Variables de Cloudflare Pages:
     PORTAL_CLAVE  (secreto, obligatorio)
     CRM_URL       (opcional; por defecto https://portal.plasticosespinal.com) */

const GALLETA = 'pe_sesion';      /* el mismo nombre que mira functions/_middleware.js */
const PENDIENTE = 'pe_cuenta_p';
/* La sesión de antes de «nadie entra sin cuenta» vivía solo en /tienda: ya no se lee, solo se borra */
const GALLETA_VIEJA = 'pe_cuenta';
const RUTA_API = '/tienda';
const NO_RESPONDE = 'No pudimos traer sus datos. Intente más tarde o escríbanos por WhatsApp al 318 355 5246.';

/* ruta del navegador -> [método, ruta en el CRM] */
/** @type {[RegExp, string][]} */
const RUTAS = [
  [/^entrar$/, 'POST'],
  [/^registro$/, 'POST'],
  [/^olvide$/, 'POST'],
  [/^verificar$/, 'POST'],
  [/^clave$/, 'POST'],
  [/^salir$/, 'POST'],
  [/^yo$/, 'GET'],
  [/^pedidos$/, 'GET'],
  [/^pedidos\/\d{1,9}$/, 'GET'],
  [/^pedidos\/\d{1,9}\/recibo\.pdf$/, 'GET'],
  [/^datos$/, 'POST'],
  /* Foto de perfil: ponerla, quitarla y verla (solo su dueño; el nombre cambia con cada foto) */
  /* Favoritos de la tienda: la misma lista en el celular y en el computador */
  [/^favoritos$/, 'POST'],
  [/^foto$/, 'POST'],
  [/^foto\/quitar$/, 'POST'],
  [/^foto\/[0-9a-f]{32}\.jpg$/, 'GET'],
  /* Catálogo real del CRM: precio y si hay o no (nunca cuántas) */
  [/^tienda\/catalogo$/, 'GET'],
  /* Foto del producto: el nombre lo pone el CRM y cambia con cada foto */
  [/^tienda\/foto\/[0-9a-f]{32}\.(?:png|jpe?g|gif|webp)$/, 'GET'],
  /* Pedido de la tienda: crear, elegir pago y ver en qué va (con su secreto o la sesión de su cuenta) */
  [/^tienda\/pedido$/, 'POST'],
  [/^tienda\/pedido\/PE-[A-Z2-9]{5}$/, 'GET'],
  [/^tienda\/pedido\/PE-[A-Z2-9]{5}\/pago$/, 'POST'],
  /* Cancelarlo: hasta que salga a repartir (lo decide el CRM) */
  [/^tienda\/pedido\/PE-[A-Z2-9]{5}\/cancelar$/, 'POST'],
];

function leerGalleta(request, nombre) {
  const todas = request.headers.get('Cookie') || '';
  for (const parte of todas.split(';')) {
    const [clave, ...resto] = parte.trim().split('=');
    if (clave === nombre) return resto.join('=');
  }
  return '';
}

function galleta(nombre, valor, segundos, ruta = RUTA_API) {
  return `${nombre}=${valor}; Path=${ruta}; Max-Age=${segundos}; HttpOnly; Secure; SameSite=Lax`;
}
/** La sesión, para toda la tienda. Sin valor, la borra. */
function galletaSesion(valor = '', segundos = 0) {
  return galleta(GALLETA, valor, segundos, '/');
}

function json(datos, estado = 200, galletas = []) {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'X-Robots-Tag': 'noindex, nofollow',
  });
  for (const g of galletas) headers.append('Set-Cookie', g);
  return new Response(JSON.stringify(datos), { status: estado, headers });
}

async function leerJson(request) {
  try {
    const datos = await request.json();
    return datos && typeof datos === 'object' ? datos : {};
  } catch (e) {
    return {};
  }
}

/**
 * Una foto, para el navegador que la pidió. Su nombre nunca se repite, así que la guarda 30 días;
 * si llegó completa cuando se pidió chica, solo una hora, para que la chica entre pronto.
 * @param {any} cuerpo
 * @param {string} tipo
 * @param {boolean} cabal
 */
function fotoPara(cuerpo, tipo, cabal) {
  return new Response(cuerpo, {
    status: 200,
    headers: {
      'Content-Type': tipo,
      'Cache-Control': cabal ? 'private, max-age=2592000, immutable' : 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

/* Anchos en que el CRM sabe achicar la foto de un producto (ANCHOS_FOTO de app/tienda_pedido.py) */
const ANCHOS = ['480'];

/** La copia guardada en Cloudflare; sin ella (pruebas, vista previa) todo sigue igual, solo que sin copia. */
function guardadas() {
  const c = /** @type {any} */ (globalThis).caches;
  return c && c.default ? c.default : null;
}

/** @param {{ request: Request, env: any, params: any, waitUntil?: (p: Promise<any>) => void }} ctx */
export async function onRequest({ request, env, params, waitUntil }) {
  const ruta = [].concat(params.ruta || []).join('/');
  const permitida = RUTAS.find(([patron, metodo]) => patron.test(ruta) && metodo === request.method);
  if (!permitida) return json({ ok: false, error: 'No existe.' }, 404);

  /* Un POST solo vale si sale de una página de este mismo sitio */
  if (request.method === 'POST') {
    const origen = request.headers.get('Origin');
    if (origen && origen !== new URL(request.url).origin) {
      return json({ ok: false, error: 'No permitido.' }, 403);
    }
  }

  if (ruta === 'salir') {
    return json({ ok: true }, 200, [galletaSesion(), galleta(PENDIENTE, '', 0), galleta(GALLETA_VIEJA, '', 0)]);
  }

  if (!env.PORTAL_CLAVE) return json({ ok: false, error: NO_RESPONDE }, 503);
  const base = (env.CRM_URL || 'https://portal.plasticosespinal.com').replace(/\/+$/, '');

  const cabeceras = {
    'X-Portal-Clave': env.PORTAL_CLAVE,
    'X-Cliente-IP': request.headers.get('CF-Connecting-IP') || '',
    Accept: 'application/json, application/pdf, image/*',
  };
  const token = leerGalleta(request, GALLETA);
  if (token) cabeceras['X-Cuenta-Token'] = token;
  /* El secreto del pedido lo guarda la página que lo creó; solo pasa a esas rutas */
  const secreto = request.headers.get('X-Pedido-Secreto') || '';
  if (ruta.startsWith('tienda/') && /^[A-Za-z0-9_-]{16,64}$/.test(secreto)) cabeceras['X-Pedido-Secreto'] = secreto;

  let cuerpo;
  if (request.method === 'POST') {
    const datos = await leerJson(request);
    if (ruta === 'verificar') datos.pendiente = leerGalleta(request, PENDIENTE);
    if (ruta === 'clave') datos.verificado = leerGalleta(request, PENDIENTE);
    cuerpo = JSON.stringify(datos);
    cabeceras['Content-Type'] = 'application/json';
  }

  /* Foto de producto: el ancho, solo si es uno de los conocidos, y la copia de Cloudflare primero */
  const deProducto = ruta.startsWith('tienda/foto/');
  const pedido = new URL(request.url).searchParams.get('ancho') || '';
  const ancho = deProducto && ANCHOS.includes(pedido) ? pedido : '';
  const copias = deProducto ? guardadas() : null;
  const llave = new URL(`/tienda/mi-cuenta/api/${ruta}${ancho ? `?ancho=${ancho}` : ''}`, request.url).href;
  if (copias) {
    try {
      const copia = await copias.match(llave);
      if (copia) return fotoPara(copia.body, copia.headers.get('Content-Type') || '', true);
    } catch (e) { /* sin copia: se le pide al CRM */ }
  }

  let respuesta;
  try {
    /* chica=1 no le dice nada al CRM: cambia la dirección, porque delante de él Cloudflare también
       guarda fotos y con ?ancho= a secas guardó completas, de cuando el CRM no sabía achicar (26-dic-2026) */
    respuesta = await fetch(`${base}/cuenta/api/${ruta}${ancho ? `?ancho=${ancho}&chica=1` : ''}`, {
      method: request.method, headers: cabeceras, body: cuerpo, redirect: 'manual',
    });
  } catch (e) {
    return json({ ok: false, error: NO_RESPONDE }, 502);
  }

  /* La foto pasa tal cual; si el CRM no la da, no existe */
  if (ruta.startsWith('tienda/foto/') || (ruta.startsWith('foto/') && request.method === 'GET')) {
    const tipo = respuesta.headers.get('Content-Type') || '';
    if (!respuesta.ok || !tipo.startsWith('image/')) return json({ ok: false, error: 'No existe.' }, 404);
    /* Un CRM que no sabe achicar manda la completa: sirve, pero no se guarda como si fuera la chica */
    const cabal = !ancho || respuesta.headers.get('X-Foto-Ancho') === ancho;
    if (copias && cabal && respuesta.body) {
      const [una, otra] = respuesta.body.tee();
      const guardada = copias.put(llave, new Response(otra, {
        headers: { 'Content-Type': tipo, 'Cache-Control': 'public, max-age=604800' },
      })).catch(() => { /* sin copia: la próxima vez se pide otra vez */ });
      if (waitUntil) waitUntil(guardada);
      return fotoPara(una, tipo, true);
    }
    return fotoPara(respuesta.body, tipo, cabal);
  }

  /* El recibo pasa tal cual (PDF) */
  if (ruta.endsWith('recibo.pdf') && respuesta.ok) {
    return new Response(respuesta.body, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': respuesta.headers.get('Content-Disposition') || 'inline',
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  let datos;
  try {
    datos = await respuesta.json();
  } catch (e) {
    /* CRM sin la clave (404 en HTML), caído o detrás de otra página */
    return json({ ok: false, error: NO_RESPONDE }, 502);
  }

  if (respuesta.status === 401) {
    return json(datos, 401, [galletaSesion()]);
  }
  /* El catálogo nunca corta: con una sesión que ya no vale llega sin precios y con
     sesion: false. Ahí se borra la galleta, para que la puerta vuelva a pedir la cuenta. */
  if (ruta === 'tienda/catalogo' && token && respuesta.ok && datos.sesion === false) {
    return json(datos, 200, [galletaSesion()]);
  }
  const sesion = (d) => [
    galletaSesion(d.token || '', (Number(d.dias) || 30) * 86400),
    galleta(PENDIENTE, '', 0),
    galleta(GALLETA_VIEJA, '', 0),
  ];
  if ((ruta === 'entrar' || ruta === 'clave') && respuesta.ok) {
    return json({ ok: true, nombre: datos.nombre || '', estado: datos.estado || '' }, 200, sesion(datos));
  }
  if ((ruta === 'registro' || ruta === 'olvide') && respuesta.ok) {
    /* El paso queda en galleta; la página solo ve cómo confirmar el WhatsApp */
    const { pendiente, ...resto } = datos;
    return json(resto, 200, [galleta(PENDIENTE, pendiente || '', 15 * 60)]);
  }
  if (ruta === 'verificar' && respuesta.ok) {
    if (!datos.listo) return json({ ok: true, listo: false });
    return json({ ok: true, listo: true }, 200, [galleta(PENDIENTE, datos.verificado || '', 15 * 60)]);
  }
  return json(datos, respuesta.status);
}
