// Todo lo que la página cuenta del server, en un solo sitio. Para corregir un precio, un comando o una novedad se edita aquí.
// Sale de los archivos del server en vivo y de los anuncios del Discord (24 dic 2026).

export const SERVER = {
  // Dirección para conectarse. Si queda vacía, la página dice que se pide en el Discord.
  ip: 'cobblebitches.mctun.net',
  minecraft: '1.21.1',
  cobblemon: '1.8.4',
  reinicio: '6:00 a. m. de Perú',
};

export const DUENO = {
  nick: 'Luchito280',
  rango: 'Admin',
  texto: 'Es el dueño y el admin del server. Arma los torneos, hace los comandos y arregla lo que se rompe. También juega: quedó tercero en el Torneo #2.',
};

// El cofre del inicio. "n" es el número de la esquina, como un montón de ítems; "de" dice qué cuenta.
export const COFRE = [
  { item: 'puerta', nombre: 'Entrar', texto: 'Discord, modpack, IP y cuenta. Entras con Minecraft premium o sin él.', href: '#/entrar' },
  { item: 'trofeo', nombre: 'Torneos', texto: 'Singles 6v6 cada semana. Los campeones van a la final del mes.', href: '#/torneos' },
  { item: 'medalla', nombre: 'Gimnasios', n: '8', de: 'gimnasios', texto: 'Ocho líderes en el orden que quieras y después la Kanto League.', href: '#/guia/gimnasios' },
  { item: 'huevo', nombre: 'Crianza', texto: 'Dos Pokémon compatibles en un Pasture y sale el huevo.', href: '#/server/pokemon' },
  { item: 'ala', nombre: 'Monturas', texto: 'Vuelan, nadan y corren sin cansarse.', href: '#/server/pokemon' },
  { item: 'espadas', nombre: 'Raids', texto: 'De ahí sale la Raidite, que pagas en la tienda de gimmicks.', href: '#/server/pokemon' },
  { item: 'mundo', nombre: 'El mundo', texto: 'Biomas nuevos, mazmorras, pueblos y un Nether y un End rehechos.', href: '#/server/mundo' },
  { item: 'dado', nombre: 'Casino', n: '9', de: 'juegos', texto: 'Tragamonedas, ruleta, blackjack y seis juegos más con CobbleDollars.', href: '#/guia/casino' },
  { item: 'disco', nombre: 'Tienda MT', n: '818', de: 'movimientos', texto: 'Los 818 movimientos, abierta para todos con /mt.', href: '#/guia/precios' },
  { item: 'gema', nombre: 'Gimmicks', n: '4', de: 'gimmicks', texto: 'Mega, Z-Moves, Dynamax y Tera. Los compras o los haces a mano.', href: '#/guia/precios' },
  { item: 'moneda', nombre: 'Economía', texto: 'Vendes minerales y reliquias al banco y pagas con /yape.', href: '#/server/economia' },
  { item: 'cofre', nombre: 'Kits', n: '6', de: 'kits', texto: 'El inicial, comida y bolas gratis. Dos se abren con medallas.', href: '#/guia/kits' },
  { item: 'escudo', nombre: 'Claims', n: '50', de: 'chunks', texto: 'Hasta 50 chunks tuyos: nadie rompe ni abre nada.', href: '#/guia/claims' },
  { item: 'consola', nombre: 'Comandos', n: 'todos', texto: 'Todos los comandos, con buscador y para copiar.', href: '#/guia' },
  { item: 'cartel', nombre: 'Reglas', n: '6', de: 'reglas', texto: 'Las seis del server y las de los torneos.', href: '#/reglas' },
  { item: 'voz', nombre: 'Voz', texto: 'Hablas con quien tengas cerca, sin salir del juego.', href: '#/server/vida' },
  { item: 'campana', nombre: 'Novedades', texto: 'Lo último que cambió en el server.', href: '#/novedades' },
  { item: 'chat', nombre: 'Discord', texto: 'Anuncios, modpack, ayuda y soporte.', href: 'discord' },
];

// ---------- Entrar ----------
export const PASOS_ENTRAR = [
  { corto: 'Entra al Discord', nota: 'Ahí está el modpack', titulo: 'Entra al Discord', texto: 'Ahí están el modpack, los avisos y la gente que te ayuda si algo falla.' },
  { corto: 'Instala el modpack', nota: 'Low End o High End', titulo: 'Instala el modpack', texto: 'Está en el canal **mods**. Bájalo como .mrpack y ábrelo con Modrinth App, o copia los mods a mano: en el canal está la guía de las dos formas.',
    lista: [['Low End', 'Si tu PC sufre con Minecraft'], ['High End', 'Si tu PC aguanta: más visuales']] },
  { corto: 'Conéctate', nota: 'Java 1.21.1', titulo: 'Conéctate', texto: 'Abre el juego con el modpack, entra a Multijugador, elige Añadir servidor y pega la IP.' },
  { corto: 'Crea tu cuenta', nota: 'Una vez y listo', titulo: 'Crea tu cuenta', texto: 'La primera vez te registras y después solo entras con tu clave. No uses la clave de otros juegos.',
    comandos: [['/register <clave> <clave>', 'La primera vez'], ['/login <clave>', 'Cada vez que entras']] },
];

export const PRIMEROS_PASOS = [
  ['Elige tu inicial', 'El juego te lo pide apenas entras.'],
  ['Reclama tu kit', 'Trae Trainer Card, mochila, Pokédex y 64 Poké Ball.', '/kits'],
  ['Sal a explorar', 'Te lleva a más de 1.000 bloques del spawn.', '/rtp'],
  ['Protege tu base', 'Sin claim, cualquiera puede romper o abrir tus cosas.', '/claim'],
  ['Guarda tu casa', 'Puedes tener dos.', '/sethome casa'],
  ['Compra lo que falte', 'El Pokémart. Para movimientos usa /mt.', '/tienda'],
  ['Reta a los líderes', 'Aquí ves dónde está cada uno y qué nivel trae.', '/gimnasios'],
];

export const PREGUNTAS = [
  ['¿Necesito Minecraft comprado?', 'No. Entran cuentas premium y no premium. Por eso el server te pide registrarte con una clave.'],
  ['¿Puedo entrar desde el celular o Bedrock?', 'No. Es Java 1.21.1 con mods, así que necesitas una PC con el modpack.'],
  ['¿Cuál modpack elijo?', 'Si tu PC ya sufre con Minecraft, **Low End**. Si aguanta, **High End**. Los dos entran al mismo server.'],
  ['Olvidé mi clave', 'Habla con un admin en el Discord.'],
  ['¿Puedo entrar si soy de otro país?', 'Sí. El server está en Perú, así que desde lejos vas a tener más ping. El chat, los menús y los comandos propios del server están en español; Minecraft y los mods salen en el idioma que elijas.'],
  ['¿Cuándo se reinicia?', 'Todos los días a las 6:00 a. m. de Perú. Avisa 5 minutos antes: busca un lugar seguro y no estés en un combate.'],
  ['La cámara se mueve sola, como en una película', 'Apretaste F6. Apriétala otra vez y listo.'],
  ['Encontré un bug', 'Repórtalo en el canal **problemas-o-bugs** del Discord.'],
];

// ---------- Recorrido del server ----------
export const PARADAS = [
  { id: 'pokemon', corto: 'Pokémon', foto: 'selva', foco: '70% 12%', titulo: 'Pokémon por todos lados', texto: 'Los atrapas, crías, montas y haces pelear en el mismo mundo donde construyes tu base.',
    datos: [['Crianza', 'Dos compatibles en un Pasture'], ['Monturas', 'Vuelan, nadan y corren sin cansarse'], ['Gimmicks', 'Mega, Z-Moves, Dynamax y Tera'], ['Legendarios', 'Tienen sus monumentos en el mapa'], ['Raids', 'Dan Raidite para los gimmicks'], ['Gachapón', 'Máquinas de premios']],
    enlace: ['Cómo conseguir cada gimmick', '#/guia/precios'] },
  { id: 'gimnasios', corto: 'Gimnasios', foto: 'coliseo', titulo: 'Ocho gimnasios y la Kanto League', texto: 'Los retas en el orden que quieras, desde Brock en nivel 14 hasta Clair en nivel 81. Después te esperan Lorelei, Bruno, Agatha, Lance y el campeón Terry, todos en nivel 85.',
    datos: [['Medallas', 'Abren los kits Super Balls y Ultra Balls'], ['Revancha', 'Con una gema de su tipo'], ['Para encontrarlos', "Explorer's Compass"]],
    enlace: ['Dónde está cada gimnasio', '#/guia/gimnasios'] },
  { id: 'economia', corto: 'Economía', foto: 'tienda', titulo: 'Todo se paga con CobbleDollars', texto: 'Vendes minerales y reliquias al banco, y gastas en movimientos, gimmicks, el Pokémart o el casino.',
    datos: [['Pagarle a alguien', '/yape'], ['Tu saldo', '/saldo'], ['Los más ricos', '/ricos'], ['818 movimientos', '/mt']],
    enlace: ['Ver todos los precios', '#/guia/precios'] },
  { id: 'casino', corto: 'Casino', foto: 'noche', titulo: 'Nueve juegos dentro de un cofre', texto: 'Tragamonedas, ruleta, blackjack y seis más. Apuestas de 50 a 10.000 por clic. La casa siempre tiene ventaja, así que no metas lo de tu próxima Mega Stone.',
    datos: [['El premio mayor', '7 7 7 paga ×500'], ['En los torneos', 'Apuestas por quién gana con /apuestas']],
    enlace: ['Cuánto paga cada juego', '#/guia/casino'] },
  { id: 'mundo', corto: 'El mundo', foto: 'cerezos', titulo: 'Un mundo hecho para perderse', texto: 'Montañas, bosques y océanos nuevos, con mazmorras, tabernas, pueblos y torres para saquear. El Nether y el End también están rehechos.',
    datos: [['Terreno', 'Terralith y Tectonic'], ['Nether', 'Incendium'], ['End', 'Nullscape'], ['Si caes al vacío', 'Vuelves al spawn vivo y con tus cosas']] },
  { id: 'vida', corto: 'Vivir aquí', foto: 'pueblo', titulo: 'Tu base y tu gente', texto: 'Protege lo que construyes, arma un grupo con tus amigos y habla con quien tengas al lado.',
    datos: [['Claims', '50 chunks por jugador'], ['Chat de voz', 'Por cercanía'], ['Viajes', 'Waystones, casas y /visitar'], ['Para cargar', 'Mochilas'], ['Por gusto', 'Autos, gancho, sombreros, instrumentos y emotes']],
    enlace: ['Cómo funcionan los claims', '#/guia/claims'] },
  { id: 'torneos', corto: 'Torneos', foto: 'estadio-arriba', titulo: 'Un estadio y torneos cada semana', texto: 'Singles 6v6 en nivel 50. Te inscribes aquí con tu equipo, marcas tus horas y se juega cuando pueda más gente. Los campeones de la semana van a la final del mes.',
    datos: [['Ir al estadio', '/estadio'], ['Quien gana', 'Tiene su estatua en el Salón del Campeón']],
    enlace: ['Ver los torneos', '#/torneos'] },
];

export const RANGOS = [
  { nombre: 'Admin', color: '#ff6b6b', nota: 'Lleva el server' },
  { nombre: 'Champ', color: '#ffaa00', nota: 'Campeón de torneo' },
  { nombre: 'Refere', color: '#ffcf5c', nota: 'Arbitra los torneos' },
  { nombre: 'YouTuber', color: '#ff8a8a', nota: 'Hace videos. 100 chunks' },
  { nombre: 'Streamer', color: '#d9a6ff', nota: 'Hace directos. 100 chunks' },
  { nombre: 'Miembro', color: '#5ff0f0', nota: 'Todos los demás' },
];

export const FICHA = [
  ['Juego', 'Minecraft Java 1.21.1'],
  ['Cobblemon', '1.8.4 sobre Fabric'],
  ['Cuentas', 'Premium y no premium'],
  ['Modpack', 'Low End y High End'],
  ['Reinicio diario', '6:00 a. m. de Perú'],
  ['Jugadores de', 'Perú, Argentina y Chile'],
];

// ---------- Guía ----------
// Comando, qué hace y, si hace falta, otras palabras con las que alguien lo buscaría.
export const COMANDOS = [
  ['Lo básico', [
    ['/servidor', 'El menú principal del server. También /menu.'],
    ['/ayuda', 'La ayuda dentro del juego.'],
    ['/kits', 'Tus kits: inicial, comida, Pokébolas y los de medallas.'],
    ['/reglas', 'Las reglas del server.'],
    ['/afk', 'Avisa que estás ausente. Si no te mueves en 15 minutos, te marca solo.'],
    ['/comandos', 'La lista completa, dentro del juego.'],
    ['/web', 'Te da el enlace de esta página.'],
  ]],
  ['Moverte', [
    ['/spawn', 'Te lleva al spawn.'],
    ['/rtp', 'Un lugar al azar a más de 1.000 bloques del spawn. Cada 30 segundos y solo en el mundo normal.'],
    ['/estadio', 'Te lleva al estadio.'],
    ['/volver', 'Regresas a donde estabas, o a donde moriste. También /back.'],
    ['/visitar <jugador>', 'Le pides ir a donde está. La solicitud dura 60 segundos.'],
    ['/invitar <jugador>', 'Le pides que venga contigo.'],
    ['/aceptar', 'Aceptas la solicitud.'],
    ['/rechazar', 'Rechazas la solicitud.'],
  ]],
  ['Casas y claims', [
    ['/sethome <nombre>', 'Guarda una casa donde estás. Máximo dos.'],
    ['/casa <nombre>', 'Te lleva a tu casa.'],
    ['/casas', 'Tus casas guardadas.'],
    ['/borrarcasa <nombre>', 'Borra una casa para guardar otra.'],
    ['/claim', 'Protege el chunk donde estás.', 'base proteger'],
    ['/unclaim', 'Suelta el chunk donde estás.'],
    ['/amigo <jugador>', 'Le das permiso en tus claims. Él lo acepta en el chat.', 'amigos base compartir'],
    ['/oparties create', 'Crea tu grupo.', 'amigos party'],
  ]],
  ['Pokémon', [
    ['/pc', 'Abre tu PC desde cualquier lugar.', 'pokemon caja'],
    ['/curar', 'Cura a todo tu equipo. También /pokeheal.', 'pokemon vida'],
    ['/nivel', 'Hasta qué nivel pueden llegar tus Pokémon.'],
    ['/ranking', 'Los mejores del server en gimnasios, Pokédex, capturas, shinies, batallas y plata.', 'top mejores'],
    ['/gimnasios', 'Los ocho gimnasios: dónde están y qué nivel traen.', 'lideres medallas'],
    ['/gemas', 'Gemas, Z-Crystals y cómo conseguir cada cosa.'],
    ['/monturas', 'Paquete opcional: arregla el asiento de Reshiram, Rayquaza y otros. Con él tardas más en entrar.', 'pokemon montar volar'],
  ]],
  ['Plata y tiendas', [
    ['/saldo', 'Cuántos CobbleDollars tienes.', 'plata dinero'],
    ['/yape <jugador> <cantidad>', 'Le pasas CobbleDollars a alguien. No se puede deshacer: revisa el nombre.', 'plata dinero pagar'],
    ['/ricos', 'Quién tiene más CobbleDollars. También /rank.', 'plata dinero'],
    ['/vender', 'Un cofre donde pones tus cosas, ves cuánto te dan y las vendes. Más rápido: /vender mano vende lo de tu mano y /vender todo, también lo igual que lleves encima.', 'plata dinero banco vendo'],
    ['/precio', 'Cuánto vale lo que tienes en la mano.', 'plata vender cuesta'],
    ['/precios', 'La lista de precios de venta. También /precios <nombre en inglés> para buscar.', 'plata vender cuesta'],
    ['/ah', 'Auction House: compra y vende con otros jugadores, a precio fijo o en subasta. /ah vender <precio> publica lo de tu mano.', 'plata dinero vender comprar mercado subasta jugadores'],
    ['/misiones', 'Tres misiones al día. Pagan hasta 15.000 CobbleDollars.', 'plata dinero diarias ganar'],
    ['/tienda', 'Te lleva al Pokémart. El botón del banco abre el cofre de venta.', 'plata comprar vender banco'],
    ['/mt', 'La tienda de MT, con los 818 movimientos.', 'plata comprar ataques'],
    ['/gimmicks', 'Mega, Z-Moves, Dynamax y Tera.', 'plata comprar'],
  ]],
  ['Torneos y casino', [
    ['/torneo', 'Fechas, reglas y cómo inscribirte.'],
    ['/casino', 'Los nueve juegos.'],
    ['/apuestas', 'Apuestas del torneo, mientras estén abiertas.', 'plata apostar'],
  ]],
];

export const GIMNASIOS = [
  { lider: 'Brock', tipo: 'Rock', gym: 'Pewter Gym', nivel: 14, zona: 'Montañas y praderas altas' },
  { lider: 'Misty', tipo: 'Water', gym: 'Cerulean Gym', nivel: 27, zona: 'Playas, pantanos y océano cálido', premio: 'Abre el kit Super Balls' },
  { lider: 'Lt. Surge', tipo: 'Electric', gym: 'Vermilion Gym', nivel: 34, zona: 'Sabana y badlands' },
  { lider: 'Erika', tipo: 'Grass', gym: 'Celadon Gym', nivel: 44, zona: 'Bosques comunes y de flores' },
  { lider: 'Sabrina', tipo: 'Psychic', gym: 'Saffron Gym', nivel: 59, zona: 'Dark Forest y Cherry Grove' },
  { lider: 'Koga', tipo: 'Poison', gym: 'Fuchsia Gym', nivel: 68, zona: 'Junglas', premio: 'Abre el kit Ultra Balls' },
  { lider: 'Blaine', tipo: 'Fire', gym: 'Cinnabar Gym', nivel: 76, zona: 'Nether: Wastes, Crimson y Warped' },
  { lider: 'Clair', tipo: 'Dragon', gym: 'Blackthorn Gym', nivel: 81, zona: 'End: tierras altas y medias' },
];
export const LIGA = { nivel: 85, nombres: ['Lorelei', 'Bruno', 'Agatha', 'Lance'], campeon: 'Terry' };
export const TIPOS = { Rock: '#c9b06b', Water: '#5b9dff', Electric: '#ffd83d', Grass: '#5fcf5a', Psychic: '#ff6b9a', Poison: '#b96be0', Fire: '#ff8a3d', Dragon: '#8a7bff' };

export const GYM_NOTAS = [
  ['Encontrarlos', "Usa un Explorer's Compass y busca el nombre del gimnasio."],
  ['¿No está el líder?', 'Quédate dentro unos segundos: aparece solo.'],
  ['Revancha', 'Lleva una gema de su tipo y aprieta el botón. La gema se hace con 1 Emerald y la berry que resiste ese tipo: una Occa Berry da una Fire Gem.'],
];

// Lo que más se vende. La lista entera está en lista-precios.js.
export const VENTAS = [
  ['Iron Ingot', 50], ['Gold Ingot', 80], ['Diamond', 400], ['Emerald', 450], ['Netherite Ingot', 6320],
  ['Relic Coin', 150], ['Relic Coin Pouch', 1700], ['Relic Coin Sack', 15000], ['Raidite', 120], ['Rare Candy', 900],
];
export const SUBASTAS = [
  ['Precio fijo (BIN)', 'Quien pague se lo lleva al momento.'],
  ['Subasta', 'Gana la puja más alta al terminar. Si te superan, tu plata vuelve sola. Una puja al final da 2 minutos más.'],
  ['Precio mínimo', 'Lo que te darían en /vender, menos un 10 % (de 1 a 100.000 CD). Lo que no se vende ahí, desde 1 CD.'],
  ['Cuánto cuesta', 'Publicar cuesta 1 % del precio y no se devuelve.'],
  ['Cuánto dura', 'De 1 hora a 7 días, y hasta 10 cosas a la vez.'],
  ['Si no estás', 'La plata te llega al entrar. Lo que ganas o no se vende te espera en /ah recoger.'],
];
export const MISIONES = [['Fácil', 1500], ['Media', 3000], ['Difícil', 6000], ['Bono por hacer las tres', 4500]];
export const PRECIOS_MT = [['Útiles', 15000], ['De recuperación', 30000], ['Los que cambian partidas', 50000]];
export const PRECIOS_GIMMICKS = [
  ['Mega', [['Mega Bracelet', 300000, '4 Netherite Ingot'], ['Mega Stone', 175000, '2 Netherite Ingot']]],
  ['Z-Moves', [['Z-Ring', 220000, '24 Raidite'], ['Blank-Z', 80000, '10 Raidite']]],
  ['Dynamax', [['Dynamax Band', 265000, '32 Raidite'], ['Max Soup', 105000, '12 Raidite'], ['Dynamax Candy', 26000, '3 Raidite']]],
  ['Tera', [['Tera Orb', 520000, '3 Stellar Tera Shard'], ['Stellar Tera Shard', 105000, '20 Raidite'], ['10 Tera Shards de un tipo', 52000, '4 gemas de ese tipo']]],
];
export const A_MANO = [
  ['Z-Ring', 'Una Light Sparkling Stone, Iron Ingot y White Apricorn. La piedra sale de un Archaeological Site del desierto: usa un Brush en la arena sospechosa.'],
  ['Z-Crystals', 'Un Blank-Z rodeado por 4 gemas del tipo que quieras. 4 Fire Gem dan un Firium Z.'],
  ['Blank-Z', 'Está en los Observatory, en la jungla.'],
  ['Wishing Star', 'Para Dynamax. Sale de los cristales del Wishing Weald, en los bosques oscuros.'],
  ['Raidite', 'Se mina o sale de las raids.'],
];

export const CASINO = [
  ['Tragamonedas', '7 7 7', '×500', 'Tres rodillos. Tres estrellas pagan ×100.'],
  ['Ruleta', 'un número', '×36', 'Del 0 al 36. Color paga ×2 y docena ×3.'],
  ['Cohete', 'al llegar', 'hasta ×50', 'Eliges hasta dónde sube, desde ×1,5. Si explota antes, pierdes.'],
  ['Carrera Pokémon', 'al ganador', '×2,3 a ×9,5', 'Mientras menos favorito, más paga.'],
  ['Dados', '7 o dobles', '×5,7', 'Más o menos de 7 paga ×2,3.'],
  ['Pokébolas misteriosas', 'la correcta', '×2,8', 'Una de tres tiene el premio.'],
  ['Blackjack', 'natural', '3 a 2', 'Contra la casa. Puedes doblar y dividir.'],
  ['Cara o sello', 'acertar', '×1,9', 'Eliges un lado y ya.'],
  ['Mayor o menor', 'según el riesgo', 'cambia', 'Adivinas la siguiente carta. Si sale igual, pierdes.'],
];

export const CLAIMS = [
  ['Cuántos', '50 chunks por jugador. YouTuber y Streamer tienen 100.'],
  ['Dónde', 'Solo en el mundo normal. Cada chunk mide 16 × 16.'],
  ['Qué protege', 'Bloques, cofres y puertas. Nadie rompe ni abre nada tuyo.'],
  ['Qué puede hacer la gente', 'Atrapar y pelear con los Pokémon salvajes, y usar las mesas de trabajo.'],
  ['PvP', 'Está prendido. El dueño lo puede apagar en su claim.'],
  ['Desde el mapa', 'Ábrelo con la tecla N, clic derecho y selecciona la zona.'],
  ['Con amigos', 'Usa /amigo, o crea un grupo con /oparties create y todos usan lo que hay en tus claims.'],
  ['Si no entras', 'Se borran después de 60 días sin entrar.'],
  ['Si mueres', 'Puedes recoger tu tumba aunque esté en el claim de otro.'],
];

export const KITS = [
  ['Inicial', 'Una vez', 'Trainer Card, mochila, Pokédex, 64 Poké Ball, comida, armadura y herramientas'],
  ['Pokébolas', 'Cada 30 min', '32 Poké Ball'],
  ['Comida', 'Cada 30 min', '64 Steak y 16 Oran Berry'],
  ['Super Balls', 'Cada hora', '16 Great Ball. Se abre al ganarle a Misty'],
  ['Ultra Balls', 'Cada 2 horas', '10 Ultra Ball. Se abre al ganarle a Koga'],
  ['Navidad', 'Una vez', '10 Ultra Ball, 5 Rare Candy, 5.000 CobbleDollars, gorro y dulces'],
];

// ---------- Reglas del server ----------
export const REGLAS_SERVER = [
  ['Respeto', 'Nada de insultos graves, acoso ni discriminación.'],
  ['Sin trampas', 'Nada de hacks, x-ray, dupeos ni aprovechar bugs. Si encuentras uno, repórtalo.'],
  ['No grief', 'No rompas, robes ni quemes bases ajenas, aunque no tengan claim.'],
  ['Espacio', 'No construyas pegado a la base de otro sin su permiso.'],
  ['Sin lag', 'Nada de granjas o máquinas que laguéen el server.'],
  ['Sin spam', 'No llenes el chat.'],
];

// ---------- Novedades (la más nueva arriba) ----------
export const NOVEDADES = [
  { fecha: '2026-12-25', titulo: 'Todo se vende, Auction House y misiones', resumen: 'Más de 17.000 cosas con precio en /vender, un /ah entre jugadores y misiones diarias que pagan.', puntos: [
    '**/vender**: pones tus cosas en un cofre, ves el total y lo cobras. Vale para Minecraft, Cobblemon y todos los mods.',
    '**/precio** te dice cuánto vale lo que tienes en la mano, y **/precios** abre la lista completa. También está en la guía de esta página.',
    '**/ah**: la Auction House. Vendes a otros jugadores a precio fijo o en subasta, y cobras aunque no estés conectado.',
    '**/misiones**: tres al día, hasta 15.000 CobbleDollars. Y **/ranking**, con los mejores del server.',
    'El botón del banco en las tiendas ahora compra de todo.',
    'Los precios de **/gimmicks** bajaron más o menos 12 %.'] },
  { fecha: '2026-12-24', titulo: 'Tienda de gimmicks, comandos cortos y menos lag', resumen: 'Mega, Z-Moves, Dynamax y Tera en /gimmicks, y un regalo de Navidad en /kits.', puntos: [
    '**/gimmicks**: Mega, Z-Moves, Dynamax y Tera en un cofre, igual que la tienda de MT.',
    'Comandos más cortos: /casa, /visitar, /invitar, /volver, /curar, /amigo y /estadio.',
    'Los líderes ya aparecen aunque tu equipo sea de nivel alto, y mejores premios en la liga.',
    'Si caes al vacío, vuelves al spawn vivo y con tus cosas.',
    'Tu montura ya no desaparece al volar hacia terreno nuevo. **/monturas** arregla a Reshiram, Zekrom y Rayquaza.',
    'El mundo se guarda distinto, con menos congelones al explorar.',
    'Regalo de Navidad en **/kits**, uno por persona.'] },
  { fecha: '2026-12-17', titulo: 'Claims', resumen: 'Protege hasta 50 chunks de tu base.', puntos: ['Con **/claim** proteges hasta 50 chunks: nadie rompe ni abre nada tuyo.'] },
  { fecha: '2026-12-15', titulo: 'Tienda de MT y rangos', resumen: 'Los 818 movimientos en /mt y el casino en un cofre.', puntos: ['**/mt** con los 818 movimientos.', 'El casino ahora se juega en un cofre.', 'Nueva /ayuda y rangos con color.'] },
  { fecha: '2026-12-14', titulo: 'Se abrió el End', resumen: 'Con el gimnasio de Clair.', puntos: ['Ya se puede ir al End, donde está el gimnasio de Clair.'] },
  { fecha: '2026-12-13', titulo: 'Salón del Campeón', resumen: 'El campeón tiene su estatua.', puntos: ['El Salón del Campeón, con la estatua de quien gana el torneo.', 'Casino 2.0.'] },
  { fecha: '2026-12-12', titulo: 'Crianza, Gachapón y casino', resumen: 'Y el primer torneo.', puntos: ['Crianza de Pokémon.', 'Máquinas de Gachapón.', 'El casino.', 'Se jugó el primer torneo del server.'] },
];
