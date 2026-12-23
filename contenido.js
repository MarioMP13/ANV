/* =====================================================================
   CONTENIDO DE LA GINCANA — este es el ÚNICO archivo que tienes que editar.

   Reglas para no romper nada:
   - Los textos van entre comillas simples: 'así'. Si dentro necesitas
     un apóstrofo, escríbelo como \'  (ejemplo: 'it\'s').
   - Cada elemento de una lista termina en coma.
   - Para un salto de línea dentro de un texto usa \n  (dos \n\n = párrafo nuevo).
   - Para quitar una prueba sin borrarla, ponle  activa: false,
   - Las respuestas de texto no distinguen mayúsculas, tildes ni signos.
   - Las fotos van en la misma carpeta que este archivo, en formato .jpg
     (el formato .HEIC del iPhone NO se ve en la mayoría de navegadores).
   ===================================================================== */

window.CONTENIDO = {
  titulo: 'Nuestra aventura',
  para: 'Para ti ❤️',

  // Pantalla de entrada. Pon  entrada: null,  para quitarla.
  entrada: {
    texto: 'Después de tantas alegrías, tantos piques, tantos aprendizajes, no quiero otra cosa que seguir sumando anécdotas a tu lado, noches y amaneceres, cafecitos, besos y muchas miradas.\n\n'
      + 'Pero todo esto empezó en algún lugar.',
    pregunta: '¿Cómo empezó todo?',
    respuestas: ['besito'],
    pista: 'Es pequeñito y se da con los labios… 😘', // sale tras 2 fallos
  },

  intro: {
    titulo: '¡Feliz aniversario! 💘',
    texto: 'Así empezó todo: con un besito.\n\n'
      + 'Ahora te toca superar unas cuantas pruebas: algunas en el móvil y otras te harán moverte por casa. Al final te espera un premio. 🎁',
  },

  // Segundos que se suman al cronómetro por cada pista pedida
  // (solo en pruebas con "pistas"; ahora mismo no hay ninguna).
  penalizacionPista: 120,

  pruebas: [
    /* ---------- 1. TEST ---------- */
    {
      tipo: 'test',
      titulo: '¿Cuánto nos conoces?',
      historia: 'Cuatro preguntas. Hasta que no aciertes una, no pasas a la siguiente 😏',
      preguntas: [
        {
          pregunta: 'Si tuvieras que ser un aperitivo, ¿cuál serías?',
          opciones: ['Tapa de embutido', 'Gilda', 'Picos con queso', 'Patatas'],
          correcta: 1, // la primera opción es 0, la segunda 1...
        },
        {
          pregunta: '¿Qué odio más?',
          opciones: ['Tus manos frías', 'Tus pedos', 'Cuando te quedas absorta', 'Cuando me robas cama'],
          correcta: 0,
        },
        {
          pregunta: '¿Qué pareja del cine seríamos?',
          opciones: ['Edward Cullen y Bella Swan', 'Katniss y Peeta', 'Bonnie y Clyde', 'Tris y Cuatro'],
          correcta: 2,
        },
        {
          pregunta: '¿Qué mote se nos ajusta más?',
          opciones: ['Pili y Mili', 'La rata y el gato', 'La poli y el palo', 'La cagona y el pedorro'],
          correcta: 3,
        },
      ],
      exito: '¡Felicidades, has acertado las 4! 👏 Se nota que nos conoces bien, cagona. 💩❤️',
    },

    /* ---------- 2. FOTOS PIXELADAS ---------- */
    {
      tipo: 'fotos',
      titulo: 'Recuerdos borrosos',
      historia: '¿Dónde estábamos? Escribe el lugar de cada foto. Con cada fallo se verá un poco mejor.',
      // La pista de cada foto aparece sola al primer fallo.
      fotos: [
        { imagen: '1.jpg', respuestas: ['altea'], pista: '¿Recuerdas las prisas que nos tuvimos que meter y qué rico estaba el indio?' },
        { imagen: '2.jpg', respuestas: ['celada'], pista: 'Nuestro nidito de la montaña' },
        { imagen: '3.jpg', respuestas: ['azores'], pista: 'Glupglup cangrejitos' },
        { imagen: '4.jpg', respuestas: ['florencia'], pista: 'Lo guapa que estabas… mi asesina' },
        { imagen: '5.jpg', respuestas: ['zambia'], pista: 'Ya sin diarrea, pero con la tripa hiena' },
      ],
      exito: '¡Las 5! Qué bien nos lo hemos pasado… y lo que nos queda por ver. 🌍❤️',
    },

    /* ---------- 3. AHORCADO ---------- */
    {
      tipo: 'ahorcado',
      titulo: 'Lo peor de nuestra segunda cita',
      historia: 'Adivina la palabra letra a letra. Tienes 3 vidas: cada letra que no esté te quita una. 💔',
      palabra: 'TORTILLA',
      vidas: 3,
      exito: 'Aquel pincho de tortilla sigue en mi memoria… y no precisamente por lo bueno 😂',
    },

    /* ---------- 4. BUSCAR POR CASA ---------- */
    {
      tipo: 'buscar',
      titulo: '¡Ahora te toca buscar!',
      historia: 'Deja el sofá: hay pistas escondidas por casa. Cada una te llevará a la siguiente, y en el último papel encontrarás un código de 4 números.',
      pregunta: 'Introduce el código',
      placeholder: '4 números',
      cifras: 4,
      respuestas: ['1124'],
      exacta: true,
      exito: '¡Código correcto! 🔓 Acaba de llegar un mensaje secreto para ti…',
    },

    /* ---------- 5. SOPA DE LETRAS POLICIACA (en el móvil) ---------- */
    {
      tipo: 'sopa',
      titulo: 'Caso nº 1124',
      historia: '23:47. La patrulla entra en el callejón con la sirena apagada. Llueve. La inspectora se ajusta la placa, enciende la linterna y se agacha: junto a la puerta hay una huella de barro, todavía fresca.\n\n'
        + 'El único testigo jura que no vio nada, pero le tiemblan las manos. El sospechoso, en cambio, sonríe: tiene una coartada perfecta. Demasiado perfecta.\n\n'
        + 'Ella cierra la libreta y sonríe también. Sabe que, en cualquier caso, la verdad está siempre en lo que sobra.',
      instrucciones: 'Seis palabras de este informe se esconden en el tablero, en horizontal, vertical y diagonal. Toca la primera letra de cada una y después la última.',
      // Las posiciones están calculadas para que no se crucen: si cambias una palabra,
      // usa otra con el mismo número de letras (y que salga en el texto).
      palabras: [
        { palabra: 'HUELLA', fila: 1, columna: 3, dir: 'horizontal' },
        { palabra: 'SIRENA', fila: 9, columna: 2, dir: 'horizontal' },
        { palabra: 'TESTIGO', fila: 1, columna: 2, dir: 'diagonal' },
        { palabra: 'COARTADA', fila: 2, columna: 1, dir: 'diagonal' },
        { palabra: 'PLACA', fila: 8, columna: 2, dir: 'diagonal-arriba' },
        { palabra: 'PATRULLA', fila: 3, columna: 1, dir: 'vertical' },
      ],
      // La app esconde este mensaje en las letras que sobran.
      mensaje: 'La siguiente pista está detrás de tu mayor hobby',
      columnas: 8,
      aviso: '🔎 Lee las letras doradas de izquierda a derecha y de arriba abajo.',
      pregunta: '¿Cuál es la última palabra del mensaje?',
      respuestas: ['hobby', 'hobbie', 'hobbi'],
      exito: '¡Mensaje descubierto, inspectora! 🕵️‍♀️\n\n«La siguiente pista está detrás de tu mayor hobby».\n\nYa sabes dónde mirar…',
    },

    /* ---------- 6. PALABRA DEL ROMPECABEZAS FÍSICO ---------- */
    {
      tipo: 'buscar',
      titulo: 'La prueba definitiva',
      historia: 'La siguiente pista está detrás de tu mayor hobby. Encuéntrala, resuélvela y vuelve aquí con la solución.',
      pregunta: '¿Qué palabra has descubierto?',
      placeholder: 'La solución',
      respuestas: ['trufa'],
      exito: '¡Trufa! 🐾 Alguien se ha hecho pedacitos y necesita tu ayuda…',
    },

    /* ---------- 7. ROMPECABEZAS EN EL MÓVIL ---------- */
    {
      tipo: 'puzzle',
      titulo: 'Pieza a pieza',
      historia: 'Toca dos piezas para intercambiarlas hasta recomponer la foto.',
      imagen: 'IMG-20261122-WA0003.jpg',
      tamano: 5, // 5x5 = 25 piezas
      exito: '¡Recompuesta! 🧩 Solo queda una cosa…',
    },
  ],

  final: {
    titulo: '¡Lo has conseguido! 🎉',
    mensaje: 'Donde ella duerme…',
    texto: 'Ahí te espera tu premio final. 🎁',
  },
};
