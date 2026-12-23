/* =====================================================================
   CONTENIDO DE LA GINCANA — este es el ÚNICO archivo que tienes que editar.

   Reglas para no romper nada:
   - Los textos van entre comillas simples: 'así'. Si dentro necesitas
     un apóstrofo, escríbelo como \'  (ejemplo: 'it\'s').
   - Cada elemento de una lista termina en coma.
   - Para un salto de línea dentro de un texto usa \n  (dos \n\n = párrafo nuevo).
   - Busca [CAMBIAR] para ver lo que tienes que personalizar.
   - Para quitar una prueba sin borrarla, ponle  activa: false,
   - Las respuestas de texto no distinguen mayúsculas, tildes ni signos.
   - Las fotos: súbelas a la misma carpeta que este archivo
     (ej: 'venecia.jpg') y pon ese nombre en "imagen". Mejor fotos de menos de 1 MB.
   ===================================================================== */

window.CONTENIDO = {
  titulo: 'Nuestra aventura',
  para: '[CAMBIAR] Nombre o apodo de ella',
  de: '[CAMBIAR] Tu nombre o apodo',

  // Pregunta para entrar (filtro para curiosos). Pon  entrada: null,  para quitarla.
  entrada: {
    pregunta: 'Para entrar, dime: ¿en qué fiestas empezó todo?',
    respuestas: ['valladolid', 'fiestas de valladolid'],
    pista: 'Fue la noche del pregón… 🎉',
  },

  intro: {
    titulo: '¡Feliz aniversario! 💘',
    texto: 'Hace 3 años, la noche del pregón de las fiestas de Valladolid, empezó nuestra aventura.\n\n'
      + 'Desde entonces: cervezas con patatas, pinchos de tortilla dudosos, Bermeo, Italia, Zambia, Alicante, el pueblo… y lo que nos queda.\n\n'
      + 'Hoy te toca demostrar cuánto recuerdas. Te esperan varias pruebas: algunas en el móvil y otras te harán moverte por casa. Al final hay una sorpresa. 🎁',
  },

  // Segundos que se suman al cronómetro por cada pista pedida.
  penalizacionPista: 120,

  pruebas: [
    /* ---------- 1. TEST ---------- */
    {
      tipo: 'test',
      titulo: '¿Cuánto nos conoces?',
      historia: 'Empezamos suave. Acierta todas las preguntas para pasar (puedes fallar, pero no avanzas hasta acertar 😏).',
      preguntas: [
        {
          pregunta: '¿Qué tomamos en nuestra primera cita?',
          opciones: ['Café con churros', 'Cerveza con patatas', 'Vermut y aceitunas', 'Un helado'],
          correcta: 1, // la primera opción es 0, la segunda 1...
        },
        {
          pregunta: '¿Y en la siguiente cita?',
          opciones: ['Un pincho de tortilla (malísimo)', 'Tostadas con tomate', 'Un croissant a la plancha', 'Chocolate con churros'],
          correcta: 0,
        },
        {
          pregunta: '¿Cuándo empezó oficialmente nuestra aventura?',
          opciones: ['En Nochevieja', 'En las fiestas de mi pueblo', 'La noche del pregón de las fiestas de Valladolid', 'En un concierto'],
          correcta: 2,
        },
        {
          pregunta: '¿Qué país de África hemos visitado juntos?',
          opciones: ['Kenia', 'Zambia', 'Tanzania', 'Marruecos'],
          correcta: 1,
        },
        {
          // [CAMBIAR] si es verdad que no habéis ido juntos a Roma
          pregunta: '¿Cuál de estas ciudades italianas NO hemos visitado juntos?',
          opciones: ['Florencia', 'Venecia', 'Roma', 'Bolonia'],
          correcta: 2,
        },
      ],
      pistas: ['Piensa en lo que pedimos con hambre y poco presupuesto 😂'],
      exito: '¡Ni un fallo! (bueno, igual alguno 😜). Sigamos.',
    },

    /* ---------- 2. FOTO PIXELADA ---------- */
    {
      tipo: 'pixelada',
      titulo: 'Recuerdo borroso',
      historia: 'Esta foto está muy pixelada. Cada vez que falles se verá un poco mejor.',
      imagen: 'ejemplo.svg', // [CAMBIAR] por una foto vuestra de un viaje, ej: 'venecia.jpg'
      pregunta: '¿Dónde estábamos?',
      opciones: ['Bermeo', 'Venecia', 'Alicante', 'Zambia'], // [CAMBIAR] según la foto
      correcta: 1,
      pistas: ['Había mucha agua… y ningún coche.'],
      exito: '¡Exacto! Qué bonito fue ese viaje. ❤️',
    },

    /* ---------- 3. AHORCADO (con corazones) ---------- */
    {
      tipo: 'ahorcado',
      titulo: 'Palabra misteriosa',
      historia: 'Adivina la palabra letra a letra. Tienes 6 corazones: no los rompas. 💔',
      palabra: 'TORTILLA',
      categoria: 'Lo peor de nuestra segunda cita',
      vidas: 6,
      pistas: ['Se toma en pincho… y aquel no estaba bueno.'],
      exito: 'Ese pincho de tortilla sigue en mi memoria… y no precisamente por lo bueno 😂',
    },

    /* ---------- 4. ORDENAR ---------- */
    {
      tipo: 'ordenar',
      titulo: 'Nuestra línea del tiempo',
      historia: 'Ordena estos momentos del más antiguo (arriba) al más reciente (abajo).',
      // [CAMBIAR] Escríbelos AQUÍ EN EL ORDEN CORRECTO; la app los desordena sola.
      elementos: [
        '🎉 La noche del pregón de las fiestas de Valladolid',
        '🍺 Cerveza con patatas (primera cita)',
        '💌 Primera cita formal (5 de noviembre)',
        '🏔️ Mi pueblo en la Montaña Palentina',
        '🌊 Bermeo',
        '🍝 Florencia, Venecia y Bolonia',
        '🦁 Zambia',
        '☀️ Alicante',
      ],
      pistas: ['Lo primero es fácil: las fiestas. 😉', 'Después de las fiestas viene la cerveza, y luego lo formal.'],
      exito: '¡Qué de cosas en tan poco tiempo! Y las que faltan… ✨',
    },

    /* ---------- 5. MENSAJE CIFRADO ---------- */
    {
      tipo: 'cifrado',
      titulo: 'Mensaje secreto',
      historia: 'He cifrado un mensaje desplazando cada letra del abecedario. Usa la rueda para encontrar la llave correcta y léelo.\n\nLa llave es el día de nuestra primera cita formal.',
      // [CAMBIAR] el escondite. Escribe el mensaje normal; la app lo cifra sola.
      mensaje: 'Busca en la nevera, junto a las cervezas. Palabra clave: patatas',
      llave: 5,
      respuestas: ['patatas'],
      pistas: ['Nuestra primera cita formal fue un 5 de noviembre.', 'Pon la rueda en 5.'],
      exito: '¡Descifrado! Ya sabes dónde tienes que ir… 🕵️‍♀️',
    },

    /* ---------- 6. OBJETO FÍSICO ---------- */
    {
      tipo: 'buscar',
      titulo: 'Misión en casa',
      historia: 'Ve al lugar que decía el mensaje secreto. Allí encontrarás algo con un código escrito.',
      pregunta: '¿Qué código has encontrado?',
      // [CAMBIAR] el código que escribas en la nota o el objeto escondido
      respuestas: ['AMOR3'],
      exacta: true, // la respuesta tiene que coincidir entera
      pistas: ['El mensaje decía: la nevera, junto a las cervezas. 🍺'],
      exito: '¡Encontrado! Puedes quedarte con lo que había ahí. 😉',
    },

    /* ---------- 7. PUZZLE ---------- */
    {
      tipo: 'puzzle',
      titulo: 'Pieza a pieza',
      historia: 'Toca dos piezas para intercambiarlas hasta recomponer la foto.',
      imagen: 'ejemplo.svg', // [CAMBIAR] por una foto vuestra, ej: 'nosotros.jpg'
      tamano: 3, // 3 = 3x3 piezas (4 = más difícil)
      pistas: ['Empieza por las esquinas.'],
      exito: 'Como nosotros: encajamos perfectamente. 🧩❤️',
    },

    /* ---------- 8. CANDADO FINAL ---------- */
    {
      tipo: 'candado',
      titulo: 'El cofre final',
      historia: 'Último paso. El cofre se abre con la fecha en la que lo hicimos oficial… o al menos formal. 🔐',
      codigo: '0511', // solo números
      pistas: ['Nuestra primera cita formal.', 'Día y mes, con 4 cifras: DDMM.'],
      exito: '¡Cofre abierto! Ahora sí, tu sorpresa…',
    },

    /* ---------- EXTRA: CANCIÓN (desactivada hasta que tengas la canción) ---------- */
    {
      activa: false, // [CAMBIAR] a true cuando la rellenes
      tipo: 'cancion',
      titulo: 'Nuestra canción',
      historia: 'Completa la letra de nuestra canción. 🎶',
      // Cada ___ es un hueco. Pon en "huecos" lo que va en cada uno, en orden.
      fragmento: '[CAMBIAR] Y es que tú eres mi ___ y mi ___',
      huecos: ['palabra1', 'palabra2'],
      // audio: 'cancion.mp3', // opcional: un trozo de la canción en esta carpeta
      pistas: ['[CAMBIAR] Pista de la canción'],
      exito: '¡Esa es! Ya la tengo en la cabeza todo el día. 🎵',
    },
  ],

  final: {
    titulo: '¡Lo has conseguido! 🎉',
    carta: '[CAMBIAR] Escribe aquí tu carta.\n\n'
      + 'Hace 3 años, una noche de fiestas en Valladolid, empezó algo que no imaginaba… '
      + 'Gracias por cada viaje, cada cerveza con patatas y hasta por aquel pincho de tortilla.\n\n'
      + 'Te quiero.',
    foto: '', // opcional: 'nosotros.jpg'
    plan: {
      emoji: '✈️',
      titulo: '[CAMBIAR] ¡Nos vamos a …!',
      detalle: '[CAMBIAR] Fecha, hora, qué llevar…',
    },
  },
};
