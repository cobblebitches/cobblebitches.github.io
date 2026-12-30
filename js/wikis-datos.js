// Las wikis del server y de cada mod. "s" es lo que en Cobblebitches está distinto o conviene saber: sale de las configs del server en vivo (24 dic 2026).
import { tr, enEspanol } from './idioma.js?v=54106cbb';
// Para agregar un mod: nombre (n), qué es (d), enlace (u), sección (c), palabras con las que alguien lo buscaría (k), datos del server (s) y dónde sigue en esta página (ir).
const M = 'https://modrinth.com/mod/';
const G = 'https://github.com/';
const D = 'https://docs.google.com/';

export const SECCIONES = [
  ['pokemon', 'Pokémon'], ['mods', 'Mods de Cobblemon'], ['aventura', 'Aventura'], ['mundo', 'Mundo y estructuras'],
  ['combate', 'Combate y equipo'], ['construir', 'Construir y decorar'], ['diversion', 'Carros, gorros y diversión'],
];

export const WIKIS = [
  // ---------- Pokémon ----------
  { c: 'pokemon', n: 'Cobblemon', d: 'La wiki oficial: bloques, objetos, berries y mecánicas', u: 'https://wiki.cobblemon.com/index.php/Main_Page', k: 'pasture healing machine apricorn balls pokeball montar shiny nivel',
    s: ['Versión 1.8.4, con nivel máximo 100.', 'Shiny: 1 de cada 8.192.', 'Las monturas no se cansan.', 'Cada Pasture aguanta 16 Pokémon.'] },
  { c: 'pokemon', n: 'Pokédex', d: 'La Pokédex oficial en español', u: 'https://www.pokemon.com/el/pokedex', k: 'evoluciones tipos' },
  { c: 'pokemon', n: 'Dónde sale cada Pokémon', d: 'Biomas, horarios y rareza de los no legendarios', u: 'https://cobblemon.tools/', k: 'spawn spawnean aparecen encontrar bioma cobblemon tools' },
  { c: 'pokemon', n: 'Legendary Monuments', d: 'Todos los monumentos y cómo invocar a cada legendario', u: 'https://legendarymonuments.com/', k: 'legendarios miticos monumento invocar mewtwo rayquaza',
    s: ['Un legendario salvaje sale muy pocas veces. Lo normal es ir a su monumento.'] },
  { c: 'pokemon', n: 'Tabla de tipos', d: 'Qué le pega fuerte a qué', u: 'https://www.pokemoneros.com/general/tabla-tipos', k: 'debilidades ventaja eficaz resistencia' },
  { c: 'pokemon', n: 'Movimientos', d: 'Todos los movimientos, con su tipo y su potencia', u: 'https://cobblemon.tools/pokedex/moves', k: 'ataques mt tm moves',
    s: ['La tienda /mt vende los 818.'], ir: ['Precios de las MT', '#/guia/precios'] },
  { c: 'pokemon', n: 'Naturalezas', d: 'Qué sube y qué baja cada una, en español e inglés', u: 'https://www.poketools.com/es/naturalezas-pokemon', k: 'nature adamant jolly timid modest menta mint stats' },
  { c: 'pokemon', n: 'Calculadora de daño', d: 'Cuánto quita un ataque antes de probarlo', u: 'https://calc.pokemonshowdown.com/', k: 'damage calc showdown competitivo',
    s: ['En los torneos todos pelean en nivel 50: ponla así.'], ir: ['Reglas de los torneos', '#/reglas/torneos'] },

  // ---------- Mods de Cobblemon ----------
  { c: 'mods', n: 'Cobbreeding', d: 'Crianza: huevos, IVs, naturalezas y shinies', u: D + 'document/d/1Hk5Iqnzm2NqkXGwzUIvPVFKhAwVHSEM3hyP3Qdhl5g4/edit?usp=sharing', k: 'cria crianza criar huevo huevos breeding egg masuda ditto pasture ivs',
    s: ['Sale un huevo cada 7 a 12 minutos, y el Pasture guarda hasta 5.', 'Con el método Masuda hay 4 veces más chance de shiny.', 'Dos Ditto juntos no dan huevos.', 'Puedes sacar los huevos con un Hopper.'] },
  { c: 'mods', n: 'Mega Showdown', d: 'Mega, Z-Moves, Dynamax y Tera', u: 'https://megashowdown.miraheze.org/', k: 'mega megas stone bracelet zmove z ring crystal dynamax gigamax tera orb shard gimmick gimmicks',
    s: ['Los cuatro gimmicks están prendidos y se venden en /gimmicks.', 'El Dynamax solo sirve a 20 bloques o menos de un Power Spot.', 'Cambiar el Tera Type cuesta 50 Tera Shards.', 'Una sola Mega a la vez.'], ir: ['Precios de los gimmicks', '#/guia/precios'] },
  { c: 'mods', n: 'Navas ZA Megas', d: 'Las Megas de Legends: Z-A', u: M + 'navas-zamega', k: 'mega za' },
  { c: 'mods', n: 'ATM x MSD', d: 'Formas y Megas extra', u: D + 'document/d/1nPZxD0zWqaCsulp_RCRTiQS5YxUrdoE6xv8rsMoWSYs/edit?usp=sharing', k: 'allthemons all the mons formas' },
  { c: 'mods', n: 'Raid Dens', d: 'Raids: cómo salen, cómo se pelean y qué dan', u: G + 'necro50n3/cobblemon-raiddens/wiki', k: 'raid raids raidite jefe incursion',
    s: ['Salen en el mundo normal, de nivel 12 a 100.', 'Entran hasta 4 jugadores, y si pierden pueden volver a intentarlo.', 'Adentro no te puedes morir.', 'Dan Raidite, que se paga en /gimmicks.'], ir: ['En qué se gasta la Raidite', '#/guia/precios'] },
  { c: 'mods', n: 'Radical Cobblemon Trainers', d: 'Entrenadores y líderes por el mundo', u: 'https://srcmc.gitlab.io/rct/docs/latest/', k: 'rct entrenador entrenadores lider gimnasio trainer card serie',
    s: ['No tienes que elegir una serie: retas a los líderes en el orden que quieras.', 'Los entrenadores no te obligan a pelear por mirarlos.'], ir: ['Los ocho gimnasios', '#/guia/gimnasios'] },
  { c: 'mods', n: 'Radical Gyms', d: 'Los edificios de los gimnasios', u: M + 'radical-gyms-cobblemon', k: 'gimnasio gimnasios lider estructura',
    s: ['El líder aparece solo si te quedas dentro unos segundos.'], ir: ['Dónde está cada gimnasio', '#/guia/gimnasios'] },
  { c: 'mods', n: 'More Radical Trainers', d: 'Más entrenadores', u: M + 'more-radical-trainers', k: 'entrenadores scarlet violet' },
  { c: 'mods', n: 'Fight or Flight', d: 'Pokémon salvajes que pelean contra ti', u: G + 'LyquidQrystal/fightorflight/wiki', k: 'agresivo atacan pega salvaje alfa alpha',
    s: ['Desde nivel 20 un salvaje te puede atacar sin que lo toques. Los alfa atacan siempre.', 'Fallar una Poké Ball también los molesta.', 'Aunque estén atacando, los puedes atrapar.'] },
  { c: 'mods', n: 'Cobblenav', d: 'El navegador que dice qué Pokémon hay cerca', u: G + 'MeAlam1/Cobblenav/wiki', k: 'pokenav navegador buscar spawn',
    s: ['Si todavía no conoces a un Pokémon, no te dice qué necesita para salir.'] },
  { c: 'mods', n: 'MissingMons', d: 'Pokémon que todavía le faltan a Cobblemon', u: M + 'missingmons-cobblemon', k: 'pokemon nuevos faltan' },
  { c: 'mods', n: 'TMCraft', d: 'Recetas para fabricar los TM', u: D + 'spreadsheets/d/1dSF5yGApMBniT_dNG_7rBsOzZgVQqpY8qVZWKixdT1Y/edit?usp=sharing', k: 'mt tm movimiento receta craftear ataques',
    s: ['Si no lo quieres fabricar, lo compras en /mt.'], ir: ['Precios de las MT', '#/guia/precios'] },
  { c: 'mods', n: 'Champions Addition', d: 'Movimientos nuevos de Pokémon Champions', u: D + 'spreadsheets/d/1WEoazBGPh7Kv1mwKqfZnKpcK82dJjogYVcWTnOTVLv4/edit?usp=sharing', k: 'ataques learnset' },
  { c: 'mods', n: 'Cobblemon Additions', d: 'Aldeas y ciudades de Pokémon', u: 'https://bca-brocraft-cobblemon-additions.fandom.com/wiki/(BCA)_Brocraft_Cobblemon_Additions_Wiki', k: 'bca aldea pueblo centro pokemon' },
  { c: 'mods', n: 'Cobblemon Cafe', d: 'Trajes de Café ReMix para tus Pokémon', u: D + 'document/d/1G0V9F28VvNr35u2ZNF3m-ci_9mDc9NlE_PCxABLw-IU/edit?usp=sharing', k: 'traje ropa outfit skin' },
  { c: 'mods', n: 'CobbledGacha', d: 'Máquinas de premios', u: M + 'cobbledgacha', k: 'gacha gachapon premio maquina suerte' },
  { c: 'mods', n: 'Firework Capsules', d: 'Fuegos artificiales al sacar a tu Pokémon', u: M + 'cobblemon-firework-capsules', k: 'sticker sello capsula' },
  { c: 'mods', n: 'Cobblemarks+', d: 'Marcas para tus Pokémon', u: M + 'cobblemarks-plus', k: 'marca mark cinta' },
  { c: 'mods', n: 'Pokémon Badges', d: 'Las medallas de los juegos', u: M + 'cobblemon-pokemon-badges', k: 'medalla medallas insignia' },

  // ---------- Aventura ----------
  { c: 'aventura', n: 'Waystones', d: 'Piedras para viajar de un lugar a otro', u: 'https://mods.twelveiterations.com/minecraft/waystones', k: 'teletransporte tp viajar warp piedra viaje rapido',
    s: ['Salen en aldeas y sueltas por el mundo.', 'Viajar gasta un poco de experiencia, según la distancia. Con un Scroll o una Warp Plate es gratis.', 'Tus mascotas no viajan contigo.'] },
  { c: 'aventura', n: "Traveler's Backpack", d: 'Mochilas con mejoras, tanques y mesa de trabajo', u: G + 'Tiviacz1337/Travelers-Backpack/wiki', k: 'mochila mochilas bolso guardar inventario',
    s: ['El kit inicial trae una.', 'Tiene 27 espacios en cuero y llega a 99 en netherite.', 'No acepta Shulker Boxes adentro.', 'No se quema, no explota y no se pierde en el vacío.'], ir: ['Qué trae cada kit', '#/guia/kits'] },
  { c: 'aventura', n: 'Open Parties and Claims', d: 'Claims y grupos', u: M + 'open-parties-and-claims', k: 'claim proteger base terreno robar grief amigo grupo party',
    s: ['50 chunks por jugador, solo en el mundo normal.', 'Se borran después de 60 días sin entrar.', 'Proteges con /claim y le das permiso a alguien con /amigo.'], ir: ['Cómo funcionan los claims', '#/guia/claims'] },
  { c: 'aventura', n: 'Simple Voice Chat', d: 'Hablar por voz con quien tengas cerca', u: 'https://modrepo.de/minecraft/voicechat/wiki', k: 'voz microfono hablar mic susurrar grupo',
    s: ['Te escuchan hasta a 48 bloques, y a 24 si susurras.', 'Puedes armar un grupo para hablar de lejos.'] },
  { c: 'aventura', n: "Explorer's Compass", d: 'Una brújula que busca estructuras', u: M + 'explorers-compass', k: 'brujula encontrar gimnasio estructura buscar',
    s: ['Busca hasta 2.500 bloques a la redonda. Si no encuentra nada, camina y prueba otra vez.', 'No gasta experiencia ni se rompe.'], ir: ['Nombres de los gimnasios', '#/guia/gimnasios'] },
  { c: 'aventura', n: "Nature's Compass", d: 'Una brújula que busca biomas', u: M + 'natures-compass', k: 'brujula encontrar bioma buscar', s: ['No gasta experiencia ni se rompe.'] },
  { c: 'aventura', n: 'Lootr', d: 'Cofres con botín propio para cada jugador', u: G + 'noobanidus/Lootr/wiki', k: 'cofre botin loot chest',
    s: ['Aunque alguien haya llegado antes, a ti también te toca. No rompas esos cofres.'] },
  { c: 'aventura', n: 'Bountiful', d: 'Tableros de recompensas', u: 'https://kambrik.ejekta.io/mods/bountiful/', k: 'mision misiones encargo recompensa bounty tablero', s: ['Los tableros están en las aldeas, y los encargos vencen.'] },
  { c: 'aventura', n: 'Aquamirae', d: 'Un cementerio de barcos en el hielo, con su jefe', u: G + 'ObscuriaLithium/Aquamirae/wiki', k: 'jefe boss cornelia barco mar' },
  { c: 'aventura', n: 'The Graveyard', d: 'Cementerios, mobs nuevos y su jefe', u: M + 'the-graveyard-fabric', k: 'jefe boss lich cementerio' },
  { c: 'aventura', n: 'True Ending', d: 'La pelea del Ender Dragon, rehecha', u: M + 'true-ending', k: 'dragon end jefe boss' },
  { c: 'aventura', n: 'Friends&Foes', d: 'Los mobs que perdieron las votaciones', u: G + 'Faboslav/friends-and-foes/wiki', k: 'friends and foes copper golem moobloom iceologer illusioner crab mauler glare' },
  { c: 'aventura', n: 'Better Archeology', d: 'Fósiles, artefactos y brochas mejores', u: G + 'Pandarix/BetterArcheology/wiki', k: 'arqueologia fosil brocha brush' },

  // ---------- Mundo y estructuras ----------
  { c: 'mundo', n: 'Terralith', d: 'Los biomas nuevos del mundo normal', u: 'https://stardustlabs.miraheze.org/wiki/Terralith', k: 'bioma biomas montaña cueva overworld' },
  { c: 'mundo', n: 'Incendium', d: 'El Nether rehecho', u: 'https://stardustlabs.miraheze.org/wiki/Incendium', k: 'nether castillo infierno', s: ['Ahí está el gimnasio de Blaine.'], ir: ['Los ocho gimnasios', '#/guia/gimnasios'] },
  { c: 'mundo', n: 'Nullscape', d: 'El End rehecho', u: 'https://stardustlabs.miraheze.org/wiki/Nullscape', k: 'end fin islas vacio elytra', s: ['El End está abierto desde el 14 de diciembre, y ahí está el gimnasio de Clair.', 'Si caes al vacío, vuelves al spawn vivo y con tus cosas.'], ir: ['Los ocho gimnasios', '#/guia/gimnasios'] },
  { c: 'mundo', n: 'Tectonic', d: 'Montañas, valles y ríos más grandes', u: M + 'tectonic', k: 'terreno montaña' },
  { c: 'mundo', n: 'When Dungeons Arise', d: 'Mazmorras gigantes', u: M + 'when-dungeons-arise', k: 'dungeon mazmorra torre barco castillo' },
  { c: 'mundo', n: 'Dungeons and Taverns', d: 'Mazmorras y tabernas', u: M + 'dungeons-and-taverns', k: 'dungeon mazmorra taberna' },
  { c: 'mundo', n: 'DeCubed Dungeons', d: 'Más mazmorras', u: M + 'decubed-dungeons', k: 'dungeon mazmorra' },
  { c: 'mundo', n: "Luki's Crazy Chambers", d: 'Trial Chambers nuevas', u: M + 'lukis-crazy-chambers', k: 'trial chamber breeze mace' },
  { c: 'mundo', n: "YUNG's Better", d: 'Minas, strongholds, templos, fortalezas y puentes', u: 'https://modrinth.com/user/YUNGNICKYOUNG', k: 'yung mina mineshaft stronghold templo fortaleza monumento bruja puente' },
  { c: 'mundo', n: 'Repurposed Structures', d: 'Las estructuras de siempre, una por bioma', u: G + 'TelepathicGrunt/RepurposedStructures/wiki', k: 'estructura' },
  { c: 'mundo', n: "Moog's Voyager Structures", d: 'Más de 130 estructuras', u: 'https://moogs-mods.fandom.com/wiki/Moog%27s_Voyager_Structures', k: 'mvs estructura' },
  { c: 'mundo', n: "Moog's End Structures", d: 'Estructuras para el End', u: 'https://moogs-mods.fandom.com/wiki/Moog%27s_End_Structures', k: 'mes estructura fin' },
  { c: 'mundo', n: 'Explorify', d: 'Estructuras chicas por todo el mapa', u: M + 'explorify', k: 'estructura' },
  { c: 'mundo', n: 'Towns and Towers', d: 'Aldeas y torres nuevas', u: M + 'towns-and-towers', k: 'aldea aldeano torre pillager' },
  { c: 'mundo', n: "ChoiceTheorem's Overhauled Village", d: 'Una aldea distinta en cada bioma', u: G + 'ChoiceTheorem/ChoiceTheorem-s-overhauled-village/wiki', k: 'ctov aldea aldeano villager' },
  { c: 'mundo', n: 'Better Ruined Portals', d: 'Portales en ruinas más grandes', u: M + 'hopo-better-ruined-portals', k: 'hopo portal nether' },
  { c: 'mundo', n: 'Hearths', d: 'Detalles nuevos en el Nether', u: M + 'hearths', k: 'nether' },
  { c: 'mundo', n: 'Galosphere', d: 'Biomas y mobs nuevos en las cuevas', u: G + '0rc1nus/Galosphere-Main/wiki', k: 'cueva cuevas bioma' },

  // ---------- Combate y equipo ----------
  { c: 'combate', n: 'Simply Swords', d: 'Lanzas, katanas, hachas gigantes y armas únicas', u: M + 'simply-swords', k: 'espada espadas arma armas katana lanza hacha runic',
    s: ['Los poderes de las armas le quitan la mitad a otros jugadores.', 'No salen en los cofres de las aldeas.'] },
  { c: 'combate', n: 'Immersive Armors', d: 'Armaduras nuevas', u: M + 'immersive-armors', k: 'armadura casco pechera', s: ['Algunos mobs también las traen puestas.'] },
  { c: 'combate', n: 'Enchanting Infuser', d: 'Una mesa donde eliges tus encantamientos', u: M + 'enchanting-infuser', k: 'encantar encantamiento mesa libro reparar',
    s: ['Cuesta 30 niveles como máximo.', 'La Advanced Enchanting Infuser también repara, y cambia encantamientos que ya tienes.'] },
  { c: 'combate', n: 'Enchantment Level Break', d: 'Encantamientos por encima del nivel normal', u: M + 'enchantmentlevelbreak', k: 'encantar encantamiento yunque anvil proteccion protection sharpness filo nivel 7 maximo',
    s: ['Dos encantamientos iguales se siguen juntando en el yunque, hasta nivel 7.'] },
  { c: 'combate', n: 'Enchants Plus', d: 'Encantamientos nuevos', u: M + 'enchants-plus', k: 'encantar encantamiento' },
  { c: 'combate', n: 'More Enchants', d: 'Más encantamientos nuevos', u: M + 'moreenchantments', k: 'encantar encantamiento' },
  { c: 'combate', n: 'Gravestones', d: 'Una tumba con tus cosas cuando mueres', u: G + 'PneumonoIsNotAvailable/Gravestones/wiki', k: 'tumba morir muerte perder cosas inventario lapida',
    s: ['Solo tú puedes abrir tu tumba, aunque esté en el claim de otro.', 'Guarda parte de tu experiencia.', 'Se gasta con el tiempo: no la dejes para después.', 'Con /volver regresas a donde moriste.'] },
  { c: 'combate', n: 'Eldritch Mobs', d: 'Mobs comunes con poderes', u: G + 'HyperPigeon/Eldritch-Mobs/wiki', k: 'elite ultra jefe poder mob',
    s: ['Más o menos 1 de cada 200 sale Elite, con el triple de vida y 2 o 3 poderes. Los Ultra y Eldritch son mucho más raros.'] },
  { c: 'combate', n: 'Improved Mobs', d: 'Mobs que se ponen más difíciles con el tiempo', u: M + 'improved-mobs', k: 'dificultad dificil zombie mob warden',
    s: ['Arrancan como en Minecraft normal y suben de a poco durante la temporada.', 'No rompen bloques ni roban de tus cofres.'] },
  { c: 'combate', n: 'SIHYWTCAMD', d: 'Cambios a cada mob vanilla, uno por uno', u: G + 'sf-inc/sihywtcamd/wiki', k: 'dificultad wither dragon zombie esqueleto creeper',
    s: ['El Wither tiene más vida, trae tormenta y llama esqueletos.'] },
  { c: 'combate', n: 'More Mobs', d: 'Variantes de los mobs de siempre', u: G + 'Tschipcraft/more_mobs/wiki', k: 'mob variante' },

  // ---------- Construir y decorar ----------
  { c: 'construir', n: 'Supplementaries', d: 'Faroles, letreros, frascos y poleas', u: G + 'MehVahdJukaar/Supplementaries/wiki', k: 'decoracion decorar jar sign farol letrero cuerda' },
  { c: 'construir', n: 'Supplementaries Squared', d: 'Más bloques del mismo mod', u: M + 'supplementaries-squared', k: 'decoracion decorar' },
  { c: 'construir', n: 'Handcrafted', d: 'Muebles', u: M + 'handcrafted', k: 'mueble muebles silla mesa cama sofa decoracion' },
  { c: 'construir', n: 'CobbleFurnies', d: 'Muebles de Pokémon', u: M + 'cobblefurnies', k: 'mueble muebles silla decoracion' },
  { c: 'construir', n: 'Chipped', d: 'Variantes de casi todos los bloques', u: M + 'chipped', k: 'bloque bloques decoracion textura' },
  { c: 'construir', n: 'Snowy Spirit', d: 'Trineos, luces y dulces de Navidad', u: M + 'snowy-spirit', k: 'navidad trineo nieve sled', s: ['La temporada de nieve va del 7 al 31 de diciembre.'] },
  { c: 'construir', n: 'Vista', d: 'Televisores, cámaras y espejos', u: M + 'vista_tv', k: 'tele tv television camara espejo video', s: ['Las teles se juntan hasta 8 bloques por lado.'] },
  { c: 'construir', n: 'Joy of Painting', d: 'Pinta tus propios cuadros', u: M + 'joy-of-painting', k: 'pintar cuadro pintura arte canvas' },
  { c: 'construir', n: 'Security', d: 'Puertas con clave, tarjetas y cámaras', u: G + 'kilhaden/SecurityMod/wiki', k: 'clave puerta keypad camara torreta seguridad base', s: ['Las Sentry también les disparan a otros jugadores.'] },
  { c: 'construir', n: "Tom's Simple Storage", d: 'Todos tus cofres en una sola pantalla', u: M + 'toms-storage', k: 'almacen cofre cofres terminal guardar ordenar',
    s: ['El Inventory Connector alcanza 16 bloques.', 'La terminal inalámbrica llega a 16 bloques, y la avanzada a 64.'] },
  { c: 'construir', n: 'ElevatorMod', d: 'Ascensores de un bloque', u: M + 'elevatormod', k: 'ascensor elevador subir', s: ['Suben hasta 384 bloques sin gastar experiencia.', 'No hace falta que sean del mismo color.'] },
  { c: 'construir', n: 'Comforts', d: 'Sacos de dormir y hamacas', u: G + 'illusivesoulworks/comforts/wiki', k: 'dormir cama saco sleeping bag hamaca hammock', s: ['El Sleeping Bag es para la noche y la Hammock para el día.', 'El Sleeping Bag no se rompe al usarlo.'] },
  { c: 'construir', n: "Farmer's Delight", d: 'Cocina, comidas y cultivos', u: G + 'vectorwing/FarmersDelight/wiki', k: 'cocina cocinar comida receta olla cultivo granja' },
  { c: 'construir', n: 'Armor Statues', d: 'Poses para los armor stands', u: M + 'armor-statues', k: 'estatua pose armor stand soporte' },
  { c: 'construir', n: 'Mob Heads', d: 'Cabezas de todos los mobs', u: 'https://codeberg.org/jodeks-datapacks/mob-heads/wiki', k: 'cabeza cabezas trofeo coleccion' },

  // ---------- Carros, gorros y diversión ----------
  { c: 'diversion', n: 'Automobility', d: 'Carros que armas pieza por pieza', u: M + 'automobility', k: 'carro carros auto autos coche vehiculo automobile manejar motor rueda' },
  { c: 'diversion', n: 'Grappling Hook', d: 'Ganchos para columpiarte y trepar', u: M + 'grappling-hook-mod', k: 'gancho ganchos cuerda spiderman trepar' },
  { c: 'diversion', n: 'Do a Barrel Roll', d: 'Volar con elytra como en avión', u: M + 'do-a-barrel-roll', k: 'elytra volar pirueta avion' },
  { c: 'diversion', n: 'Simple Hats', d: 'Gorros y accesorios', u: M + 'simple-hats', k: 'gorro gorros sombrero sombreros hat cosmetico', s: ['No los pierdes al morir.', 'Salen de mobs y de cofres.'] },
  { c: 'diversion', n: 'Cosmetic Armor', d: 'Una armadura encima de otra, solo de adorno', u: M + 'cosmetic-armor-reworked-forked', k: 'cosmetico skin esconder armadura' },
  { c: 'diversion', n: 'Emotecraft', d: 'Bailes y gestos', u: 'https://docs.zigythebird.com/emotecraft', k: 'emote emotes baile bailes bailar gesto' },
  { c: 'diversion', n: 'Sit', d: 'Siéntate en escaleras y losas', u: M + 'bl4cks-sit', k: 'sentarse sentar silla' },
  { c: 'diversion', n: 'AudioPlayer', d: 'Tu propia música en discos', u: M + 'audioplayer', k: 'musica disco cancion mp3 sonido', s: ['Acepta MP3 o WAV de hasta 20 MB y 5 minutos.', 'El disco se escucha a 65 bloques.', 'Para poner música sin discos está /musica.'], ir: ['Los comandos de música', '#/guia/comandos'] },
  { c: 'diversion', n: 'Genshin Instruments', d: 'Instrumentos que tocas con el teclado', u: M + 'genshin-instruments', k: 'instrumento musica lira arpa tocar' },
  { c: 'diversion', n: 'Even More Instruments', d: 'Guitarra, piano, trompeta y más', u: M + 'evenmoreinstruments', k: 'instrumento musica guitarra piano tocar' },
  { c: 'diversion', n: 'Personal Disc Player', d: 'Un tocadiscos para llevar', u: M + 'personal-disc-player', k: 'musica disco walkman audifonos' },
  { c: 'diversion', n: 'Ping Wheel', d: 'Marca un lugar para que otros lo vean', u: M + 'ping-wheel', k: 'marcar señalar ping' },
];

// Qué texto cuenta para buscar, y cuánto pesa.
const enSuIdioma = (x) => [[tr(x.n), 100], [tr(x.d), 45], [tr(x.tipo), 45], [(x.s || []).map(tr).join(' '), 22]];
export const campos = (x) => [[x.n, 100], [x.k, 70], [x.tipo, 45], [x.d, 40], [(x.s || []).join(' '), 22]].concat(enEspanol ? [] : enSuIdioma(x));

// Lo que ya está en otras partes de la página, listo para el mismo buscador.
const plata = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' CobbleDollars';
export function delServer(S) {
  const de = (tipo, href, xs) => xs.map((x) => Object.assign({ tipo, href }, x));
  return [
    ...S.COMANDOS.flatMap(([grupo, xs]) => de('Comando', '#/guia/comandos', xs.map(([n, d, k = '']) => ({ n, d, k: `${k} ${grupo}`, comando: true })))),
    ...de('Gimnasio', '#/guia/gimnasios', S.GIMNASIOS.map((g) => ({ n: g.lider, d: `${g.gym}, tipo ${g.tipo}, hasta nivel ${g.nivel}. ${g.zona}`, k: 'gimnasio lider medalla' }))),
    ...de('Gimnasio', '#/guia/gimnasios', [{ n: 'Kanto League', d: `${S.LIGA.nombres.join(', ')} y el campeón ${S.LIGA.campeon}, en nivel ${S.LIGA.nivel}`, k: 'liga alto mando elite four campeon' }]),
    ...de('Gimnasio', '#/guia/gimnasios', S.GYM_NOTAS.map(([n, d]) => ({ n, d, k: 'gimnasio lider gema' }))),
    ...de('Gimmick', '#/guia/precios', S.PRECIOS_GIMMICKS.flatMap(([t, xs]) => xs.map(([n, p, extra]) => ({ n, d: `${plata(p)} y ${extra}, en /gimmicks`, k: `${t} precio comprar gimmicks` })))),
    ...de('Gimmick', '#/guia/precios', S.A_MANO.map(([n, d]) => ({ n: `${n}, a mano`, d, k: 'fabricar craftear conseguir receta gimmick' }))),
    ...de('Te pagan en /vender', '#/guia/precios', S.VENTAS.map(([n, p]) => ({ n, d: plata(p), k: 'vender banco precio plata' }))),
    ...de('Auction House', '#/guia/precios', S.SUBASTAS.map(([n, d]) => ({ n, d, k: 'ah subasta vender comprar jugadores mercado' }))),
    ...de('Misiones', '#/guia/precios', S.MISIONES.map(([n, p]) => ({ n: `Misión: ${n.toLowerCase()}`, d: plata(p), k: 'misiones diarias ganar plata' }))),
    ...de('Tienda de MT', '#/guia/precios', S.PRECIOS_MT.map(([n, p]) => ({ n: `MT ${n.toLowerCase()}`, d: plata(p), k: 'tm movimiento ataque comprar precio mt' }))),
    ...de('Casino', '#/guia/casino', S.CASINO.map(([n, cond, paga, nota]) => ({ n, d: `Paga ${paga} (${cond}). ${nota}`, k: 'casino apostar juego premio' }))),
    ...de('Claims', '#/guia/claims', S.CLAIMS.map(([n, d]) => ({ n, d, k: 'claim claims proteger base terreno' }))),
    ...de('Kit', '#/guia/kits', S.KITS.map(([n, cada, trae]) => ({ n: `Kit ${n}`, d: `${tr(cada)}: ${tr(trae)}`, k: 'kits gratis' }))),
    ...(S.SERVER.ip ? de('Para entrar', '#/entrar', [{ n: 'IP del server', d: `${S.SERVER.ip}, con el modpack y Java ${S.SERVER.minecraft}`, k: 'ip direccion conectar entrar multijugador' }]) : []),
    ...de('Pregunta', '#/entrar', S.PREGUNTAS.map(([n, d]) => ({ n, d: tr(d).replace(/\*\*/g, ''), k: 'ayuda' }))),
    ...de('Regla', '#/reglas', S.REGLAS_SERVER.map(([n, d]) => ({ n, d, k: 'regla ban prohibido x-ray xray' }))),
  ];
}
