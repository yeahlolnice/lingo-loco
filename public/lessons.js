// Lesson content for Lingo Loco.
// Each item: es (main Spanish answer), en (English meaning),
//   alt  – other Spanish answers that also count as correct
//   lit  – what the Spanish literally says, shown after answering
//   note – a tip shown after answering
//   trap – a word-for-word translation nobody actually says (used as a decoy)
//   hint – shown when you have to produce the Spanish
// Main Spanish is Latin American (Duolingo-style); Spain versions are in alt and tagged 🇪🇸 in notes.
window.LINGO_UNITS = [
  {
    id: 'basics', title: 'The Basics', es: 'Lo básico', emoji: '👋', color: '#ff7a3d',
    desc: 'Greetings, numbers, colours and days.',
    lessons: [
      {
        id: 'basics-hello', title: 'Hola & adiós', icon: '👋', items: [
          { es: 'Hola', en: 'Hello' },
          { es: 'Adiós', en: 'Goodbye' },
          { es: 'Buenos días', en: 'Good morning', lit: 'Good days' },
          { es: 'Buenas tardes', en: 'Good afternoon' },
          { es: 'Buenas noches', en: 'Good night', note: 'Also used for "good evening".' },
          { es: '¿Cómo estás?', en: 'How are you?' },
          { es: 'Estoy bien, gracias', en: "I'm good, thanks" },
          { es: 'Hasta luego', en: 'See you later', lit: 'Until later' },
          { es: 'Mucho gusto', en: 'Nice to meet you', lit: 'Much pleasure' },
          { es: 'Por favor', en: 'Please' },
        ],
      },
      {
        id: 'basics-numbers', title: 'Los números', icon: '🔢', items: [
          { es: 'uno', en: 'one' }, { es: 'dos', en: 'two' }, { es: 'tres', en: 'three' },
          { es: 'cuatro', en: 'four' }, { es: 'cinco', en: 'five' }, { es: 'seis', en: 'six' },
          { es: 'siete', en: 'seven' }, { es: 'ocho', en: 'eight' }, { es: 'nueve', en: 'nine' },
          { es: 'diez', en: 'ten' }, { es: 'veinte', en: 'twenty' }, { es: 'cien', en: 'one hundred' },
        ],
      },
      {
        id: 'basics-colours', title: 'Los colores', icon: '🎨', items: [
          { es: 'rojo', en: 'red' }, { es: 'azul', en: 'blue' }, { es: 'verde', en: 'green' },
          { es: 'amarillo', en: 'yellow' }, { es: 'negro', en: 'black' }, { es: 'blanco', en: 'white' },
          { es: 'rosa', en: 'pink', alt: ['rosado'] },
          { es: 'morado', en: 'purple' },
          { es: 'naranja', en: 'orange', alt: ['anaranjado'] },
          { es: 'gris', en: 'grey' },
        ],
      },
      {
        id: 'basics-days', title: 'Los días', icon: '📅', items: [
          { es: 'lunes', en: 'Monday', lit: "Moon's day" }, { es: 'martes', en: 'Tuesday', lit: "Mars' day" },
          { es: 'miércoles', en: 'Wednesday' }, { es: 'jueves', en: 'Thursday' },
          { es: 'viernes', en: 'Friday' }, { es: 'sábado', en: 'Saturday' }, { es: 'domingo', en: 'Sunday' },
          { es: 'hoy', en: 'today' },
          { es: 'mañana', en: 'tomorrow', note: '"Mañana" also means "morning".' },
          { es: 'ayer', en: 'yesterday' },
        ],
      },
    ],
  },
  {
    id: 'cafe', title: 'Café & Restaurant', es: 'En el café', emoji: '☕', color: '#e8566f',
    desc: 'Drinks, food, ordering and paying the bill.',
    lessons: [
      {
        id: 'cafe-drinks', title: 'Bebidas', icon: '🥤', items: [
          { es: 'un café', en: 'a coffee' },
          { es: 'el agua', en: 'water' },
          { es: 'un té', en: 'a tea' },
          { es: 'una cerveza', en: 'a beer' },
          { es: 'el vino tinto', en: 'red wine', lit: 'the dyed wine' },
          { es: 'un jugo de naranja', en: 'an orange juice', alt: ['un zumo de naranja'], note: '🇪🇸 In Spain, juice is "zumo".' },
          { es: 'la leche', en: 'milk' },
          { es: 'un refresco', en: 'a soft drink', lit: 'a refreshment' },
        ],
      },
      {
        id: 'cafe-food', title: 'La comida', icon: '🍽️', items: [
          { es: 'el pan', en: 'bread' }, { es: 'el queso', en: 'cheese' }, { es: 'el pollo', en: 'chicken' },
          { es: 'la carne', en: 'meat' }, { es: 'el pescado', en: 'fish', note: '"Pescado" is fish to eat; a live fish is "pez".' },
          { es: 'las papas fritas', en: 'hot chips', alt: ['las patatas fritas'], lit: 'fried potatoes', note: '🇪🇸 Spain says "patatas".' },
          { es: 'la ensalada', en: 'salad' }, { es: 'el huevo', en: 'egg' },
          { es: 'el arroz', en: 'rice' }, { es: 'el postre', en: 'dessert' },
        ],
      },
      {
        id: 'cafe-order', title: 'Pedir comida', icon: '🧾', items: [
          { es: 'Quiero un café, por favor', en: 'I want a coffee, please' },
          { es: 'Me gustaría el pollo', en: 'I would like the chicken' },
          { es: 'Para mí, una cerveza', en: 'For me, a beer' },
          { es: '¿Qué me recomienda?', en: 'What do you recommend?' },
          { es: 'Una mesa para dos, por favor', en: 'A table for two, please' },
          { es: '¿Tienen comida vegetariana?', en: 'Do you have vegetarian food?' },
          { es: 'Sin hielo, por favor', en: 'No ice, please', lit: 'Without ice, please' },
          { es: '¡Está delicioso!', en: "It's delicious!" },
        ],
      },
      {
        id: 'cafe-bill', title: 'La cuenta', icon: '💳', items: [
          { es: 'La cuenta, por favor', en: 'The bill, please' },
          { es: '¿Cuánto cuesta?', en: 'How much does it cost?' },
          { es: '¿Puedo pagar con tarjeta?', en: 'Can I pay by card?' },
          { es: 'en efectivo', en: 'in cash' },
          { es: 'la propina', en: 'the tip' },
          { es: 'Todo estuvo muy rico', en: 'Everything was really tasty', lit: 'Everything was very rich' },
          { es: '¿Está incluida la propina?', en: 'Is the tip included?' },
          { es: 'Quédese con el cambio', en: 'Keep the change', alt: ['Quédese con la vuelta'], note: '🇪🇸 Spain: "Quédese con la vuelta".' },
        ],
      },
    ],
  },
  {
    id: 'me', title: 'All About Me', es: 'Sobre mí', emoji: '🙋', color: '#1fa596',
    desc: 'Introduce yourself, your family, your job and what you like.',
    lessons: [
      {
        id: 'me-intro', title: 'Me presento', icon: '🤝', items: [
          { es: 'Me llamo Ana', en: 'My name is Ana', lit: 'I call myself Ana' },
          { es: '¿Cómo te llamas?', en: "What's your name?", lit: 'How do you call yourself?' },
          { es: 'Soy de Australia', en: "I'm from Australia" },
          { es: '¿De dónde eres?', en: 'Where are you from?' },
          { es: 'Vivo en Brisbane', en: 'I live in Brisbane' },
          { es: 'Tengo treinta años', en: "I'm thirty years old", lit: 'I have thirty years' },
          { es: 'Soy australiano', en: "I'm Australian", alt: ['Soy australiana'], note: 'Women say "australiana".' },
          { es: 'Encantado', en: 'Pleased to meet you', alt: ['Encantada'], lit: 'Enchanted', note: 'Women say "encantada".' },
        ],
      },
      {
        id: 'me-family', title: 'La familia', icon: '👨‍👩‍👧', items: [
          { es: 'la madre', en: 'mother', alt: ['la mamá'] },
          { es: 'el padre', en: 'father', alt: ['el papá'] },
          { es: 'el hermano', en: 'brother' },
          { es: 'la hermana', en: 'sister' },
          { es: 'mi pareja', en: 'my partner' },
          { es: 'mi novio', en: 'my boyfriend' },
          { es: 'mi novia', en: 'my girlfriend' },
          { es: 'los abuelos', en: 'the grandparents' },
          { es: 'Tengo un perro', en: 'I have a dog' },
        ],
      },
      {
        id: 'me-work', title: 'El trabajo', icon: '💼', items: [
          { es: '¿A qué te dedicas?', en: 'What do you do for work?', lit: 'To what do you dedicate yourself?' },
          { es: 'Soy profesor', en: "I'm a teacher", alt: ['Soy profesora'], note: 'No "a" in Spanish: just "Soy profesor".' },
          { es: 'Soy programador', en: "I'm a programmer", alt: ['Soy programadora'] },
          { es: 'Soy estudiante', en: "I'm a student" },
          { es: 'Trabajo en una oficina', en: 'I work in an office' },
          { es: 'Trabajo desde casa', en: 'I work from home' },
          { es: 'Estoy jubilado', en: "I'm retired", alt: ['Estoy jubilada'], lit: "I'm jubilant", note: 'Retirement is a jubilation! 🎉' },
          { es: 'Me encanta mi trabajo', en: 'I love my job', lit: 'My job enchants me' },
        ],
      },
      {
        id: 'me-likes', title: 'Me gusta...', icon: '❤️', items: [
          { es: 'Me gusta la playa', en: 'I like the beach', lit: 'The beach pleases me' },
          { es: 'No me gusta el frío', en: "I don't like the cold" },
          { es: 'Me encanta bailar', en: 'I love dancing' },
          { es: '¿Te gusta el fútbol?', en: 'Do you like soccer?' },
          { es: 'Me gustan los perros', en: 'I like dogs', note: 'Plural things use "gustan".' },
          { es: 'Prefiero el café', en: 'I prefer coffee' },
          { es: 'Mi comida favorita es la pizza', en: 'My favourite food is pizza' },
          { es: 'Me gusta mucho la música', en: 'I really like music' },
        ],
      },
    ],
  },
  {
    id: 'out', title: 'Out & About', es: 'Por ahí', emoji: '🗺️', color: '#3a86ff',
    desc: 'Directions, shopping and travelling.',
    lessons: [
      {
        id: 'out-directions', title: 'Direcciones', icon: '🧭', items: [
          { es: '¿Dónde está el baño?', en: 'Where is the bathroom?' },
          { es: 'a la derecha', en: 'to the right' },
          { es: 'a la izquierda', en: 'to the left' },
          { es: 'Siga derecho', en: 'Go straight ahead', alt: ['Siga todo recto'], note: '🇪🇸 Spain: "Siga todo recto".' },
          { es: 'Está cerca', en: "It's close" },
          { es: 'Está lejos', en: "It's far" },
          { es: 'la estación de tren', en: 'the train station' },
          { es: '¿Me puede ayudar?', en: 'Can you help me?' },
          { es: 'Estoy perdido', en: "I'm lost", alt: ['Estoy perdida'] },
        ],
      },
      {
        id: 'out-shopping', title: 'De compras', icon: '🛍️', items: [
          { es: '¿Cuánto cuesta esto?', en: 'How much is this?' },
          { es: 'Es muy caro', en: "It's very expensive" },
          { es: 'Es barato', en: "It's cheap" },
          { es: 'Solo estoy mirando', en: "I'm just looking" },
          { es: '¿Tiene esto en otra talla?', en: 'Do you have this in another size?' },
          { es: 'Me lo llevo', en: "I'll take it", lit: 'I carry it away' },
          { es: 'la tienda', en: 'the shop' },
          { es: 'el mercado', en: 'the market' },
        ],
      },
      {
        id: 'out-travel', title: 'De viaje', icon: '✈️', items: [
          { es: 'el aeropuerto', en: 'the airport' },
          { es: 'el pasaporte', en: 'the passport' },
          { es: 'Tengo una reservación', en: 'I have a booking', alt: ['Tengo una reserva'], note: '🇪🇸 Spain: "una reserva".' },
          { es: 'un boleto', en: 'a ticket', alt: ['un billete'], note: '🇪🇸 Spain: "un billete".' },
          { es: '¿A qué hora sale el autobús?', en: 'What time does the bus leave?' },
          { es: 'la maleta', en: 'the suitcase' },
          { es: 'Estoy de vacaciones', en: "I'm on holiday" },
          { es: '¿Hablas inglés?', en: 'Do you speak English?' },
          { es: 'No entiendo', en: "I don't understand" },
          { es: 'Más despacio, por favor', en: 'Slower, please' },
        ],
      },
    ],
  },
  {
    id: 'next', title: 'Next Level', es: 'Siguiente nivel', emoji: '🚀', color: '#8a4fff',
    desc: 'Weather, making plans, the future and the past.',
    lessons: [
      {
        id: 'next-weather', title: 'El tiempo', icon: '☀️', items: [
          { es: 'Hace calor', en: "It's hot", lit: 'It makes heat' },
          { es: 'Hace frío', en: "It's cold", lit: 'It makes cold' },
          { es: 'Hace sol', en: "It's sunny", lit: 'It makes sun' },
          { es: 'Está lloviendo', en: "It's raining" },
          { es: 'Está nublado', en: "It's cloudy" },
          { es: 'Hace mucho viento', en: "It's very windy" },
          { es: 'Hace buen tiempo', en: 'The weather is nice', lit: 'It makes good weather' },
          { es: '¿Qué tiempo hace?', en: "What's the weather like?", lit: 'What weather does it make?' },
        ],
      },
      {
        id: 'next-plans', title: 'Hacer planes', icon: '📆', items: [
          { es: '¿Quieres salir esta noche?', en: 'Do you want to go out tonight?' },
          { es: 'Vamos a la playa', en: "Let's go to the beach" },
          { es: '¿A qué hora nos vemos?', en: 'What time shall we meet?', lit: 'At what time do we see each other?' },
          { es: 'Nos vemos a las ocho', en: 'See you at eight' },
          { es: '¿Estás libre mañana?', en: 'Are you free tomorrow?' },
          { es: 'Lo siento, no puedo', en: "Sorry, I can't", lit: 'I feel it, I cannot' },
          { es: '¡Claro, cuenta conmigo!', en: 'Sure, count me in!', lit: 'Of course, count with me!' },
          { es: '¿Qué hacemos el fin de semana?', en: 'What shall we do on the weekend?' },
        ],
      },
      {
        id: 'next-future', title: 'Voy a...', icon: '🔮', items: [
          { es: 'Voy a comer', en: "I'm going to eat" },
          { es: 'Voy a dormir', en: "I'm going to sleep" },
          { es: 'Voy a estudiar español', en: "I'm going to study Spanish" },
          { es: '¿Qué vas a hacer?', en: 'What are you going to do?' },
          { es: 'Vamos a viajar', en: "We're going to travel" },
          { es: 'Vamos a bailar', en: "Let's dance" },
          { es: 'Va a llover', en: "It's going to rain" },
          { es: 'Mañana voy a trabajar', en: "Tomorrow I'm going to work" },
        ],
      },
      {
        id: 'next-past', title: 'Ayer...', icon: '⏪', items: [
          { es: 'Ayer comí tacos', en: 'Yesterday I ate tacos' },
          { es: 'Fui a la playa', en: 'I went to the beach' },
          { es: '¿Qué hiciste ayer?', en: 'What did you do yesterday?' },
          { es: 'Hablé con mi madre', en: 'I talked to my mum' },
          { es: 'Vi una película', en: 'I watched a movie', lit: 'I saw a film' },
          { es: 'Bebí demasiado', en: 'I drank too much' },
          { es: 'Trabajé todo el día', en: 'I worked all day' },
          { es: 'Me divertí mucho', en: 'I had a lot of fun', lit: 'I amused myself a lot' },
        ],
      },
    ],
  },

  // ----------------------------------------------------------- bonus units (always unlocked)
  {
    id: 'aussie', bonus: true, title: 'Aussie to Español', es: 'De Australia', emoji: '🦘', color: '#1f9d55',
    desc: 'Classic Aussie slang, and what a Spanish speaker would actually say. Watch out for the word-for-word traps!',
    lessons: [
      {
        id: 'aussie-classics', title: 'Aussie classics', icon: '🦘', items: [
          { en: "She'll be right", es: 'Tranqui, ya se arreglará', alt: ['Ya se arreglará', 'Todo saldrá bien'], lit: "Chill, it'll fix itself", trap: 'Ella estará correcta' },
          { en: 'Looks good from my house', es: 'De lejos no se nota', lit: "From far away you can't tell", trap: 'Se ve bien desde mi casa', note: 'Same cheeky energy: not perfect, but who’s checking?' },
          { en: 'No worries', es: 'No pasa nada', alt: ['No te preocupes'], lit: "Nothing's happening", trap: 'No preocupaciones' },
          { en: "G'day mate!", es: '¿Qué onda, amigo?', alt: ['¿Qué tal, tío?', '¿Qué tal, amigo?'], lit: 'What wave, friend?', trap: '¡Día bueno, compañero!', note: '🇪🇸 In Spain: "¿Qué tal, tío?" (literally "How\'s it going, uncle?")' },
          { en: 'Mad as a cut snake', es: 'Está como una cabra', alt: ['Está loco', 'Está loca'], lit: "He's like a goat 🐐", trap: 'Loco como una serpiente cortada', hint: 'the goat one 🐐' },
          { en: 'Flat out like a lizard drinking', es: 'Estoy hasta el cuello', alt: ['Estoy hasta arriba'], lit: "I'm up to my neck", trap: 'Plano como un lagarto bebiendo' },
          { en: 'Spit the dummy', es: 'Hacer un berrinche', lit: 'Throw a tantrum', trap: 'Escupir el chupete' },
          { en: 'Rack off!', es: '¡Vete a freír espárragos!', alt: ['¡Lárgate!'], lit: 'Go fry asparagus! 🥦', trap: '¡Estante afuera!' },
          { en: 'Fair dinkum?', es: '¿En serio?', alt: ['¿De verdad?', '¿Neta?'], lit: 'Seriously?', trap: '¿Justo dinkum?', note: '🇲🇽 Mexicans also say "¿Neta?"' },
        ],
      },
      {
        id: 'aussie-gold', title: 'More Aussie gold', icon: '🏖️', items: [
          { en: 'Bloody oath!', es: '¡Claro que sí!', alt: ['¡Y tanto!', '¡Por supuesto!'], lit: 'Clearly yes!', trap: '¡Juramento sangriento!', note: '🇪🇸 Spain also says "¡Y tanto!" ("And so much!")' },
          { en: 'Stone the crows!', es: '¡Madre mía!', alt: ['¡Dios mío!'], lit: 'Mother of mine!', trap: '¡Apedrea a los cuervos!' },
          { en: "I'm feeling crook", es: 'Me siento fatal', alt: ['Me siento mal', 'Estoy enfermo', 'Estoy enferma'], lit: 'I feel terrible', trap: 'Me siento ladrón', note: '"Ladrón" means a crook… as in a thief. 🦹' },
          { en: 'Sweet as!', es: '¡Qué padre!', alt: ['¡Qué chido!', '¡Qué guay!', '¡Genial!'], lit: 'How father!', trap: '¡Dulce como!', note: '🇲🇽 "¡Qué padre!" / 🇪🇸 "¡Qué guay!"' },
          { en: "Where's the dunny?", es: '¿Dónde está el baño?', alt: ['¿Dónde está el servicio?'], lit: 'Where is the bathroom?', trap: '¿Dónde está la letrina del patio?' },
          { en: 'See you this arvo', es: 'Nos vemos esta tarde', lit: 'We see each other this afternoon', trap: 'Te veo este arvo' },
          { en: 'Chuck another shrimp on the barbie', es: 'Echa otro camarón a la parrilla', alt: ['Echa otra gamba a la barbacoa'], lit: 'Throw another shrimp on the grill', trap: 'Tira otro camarón a la Barbie', note: '🇪🇸 Spain: "Echa otra gamba a la barbacoa". And "la Barbie" is the doll. 💅' },
          { en: "Grab your thongs, we're going to the beach", es: 'Agarra tus chanclas, vamos a la playa', alt: ['Coge tus chanclas, vamos a la playa'], lit: "Grab your flip-flops, let's go to the beach", trap: 'Agarra tu tanga, vamos a la playa', note: '⚠️ "Tanga" is the underwear kind of thong. Do not mix these up.' },
          { en: 'Yeah, nah', es: 'Bueno... no', alt: ['Pues no', 'Bueno, no'], lit: 'Well... no', trap: 'Sí, nah' },
        ],
      },
    ],
  },
  {
    id: 'fun', bonus: true, title: 'Fun Stuff', es: '¡Qué divertido!', emoji: '🎉', color: '#e09b00',
    desc: 'Slang, crazy idioms, flirting and party Spanish.',
    lessons: [
      {
        id: 'fun-slang', title: 'Slang', icon: '😎', items: [
          { es: '¡Qué padre!', en: 'How cool!', alt: ['¡Qué chido!', '¡Qué guay!'], lit: 'How father!', note: '🇲🇽 "¡Qué padre!" / "¡Qué chido!" · 🇪🇸 "¡Qué guay!"' },
          { es: '¿Qué onda?', en: "What's up?", lit: 'What wave?' },
          { es: '¡No manches!', en: 'No way!', lit: "Don't stain!", note: '🇲🇽 Very Mexican.' },
          { es: 'No pasa nada', en: "It's all good", lit: 'Nothing happens' },
          { es: 'Estoy crudo', en: "I'm hungover", alt: ['Estoy cruda', 'Tengo resaca'], lit: "I'm raw", note: '🇲🇽 Mexico. Everywhere else: "Tengo resaca".' },
          { es: '¡Aguas!', en: 'Watch out!', lit: 'Waters!', note: '🇲🇽 Mexico.' },
          { es: 'Me da igual', en: "I don't mind", lit: 'It gives me the same' },
          { es: '¡Qué asco!', en: 'Gross!', lit: 'What disgust!' },
          { es: 'Tranqui', en: 'Chill', lit: 'Calm (short for "tranquilo")' },
          { es: '¡Vale!', en: 'OK!', note: '🇪🇸 Spaniards say "vale" constantly. 🇲🇽 Mexico: "¡Sale!"' },
        ],
      },
      {
        id: 'fun-idioms', title: 'Crazy idioms', icon: '🤪', items: [
          { es: 'Es pan comido', en: "It's a piece of cake", lit: "It's eaten bread", hint: 'bread 🍞' },
          { es: 'Me estás tomando el pelo', en: "You're pulling my leg", lit: "You're taking my hair", hint: 'hair 💇' },
          { es: 'Estás en las nubes', en: "You're daydreaming", lit: "You're in the clouds", hint: 'clouds ☁️' },
          { es: 'Cuesta un ojo de la cara', en: 'It costs an arm and a leg', lit: 'It costs an eye from your face', hint: 'an eye 👁️' },
          { es: '¡Ponte las pilas!', en: 'Get your act together!', lit: 'Put your batteries in!', hint: 'batteries 🔋' },
          { es: 'Somos uña y carne', en: "We're inseparable", lit: "We're fingernail and flesh", hint: 'fingernail 💅' },
          { es: 'No tiene pelos en la lengua', en: 'She says it like it is', lit: 'She has no hairs on her tongue', hint: 'tongue 👅' },
          { es: 'Metí la pata', en: 'I put my foot in it', lit: 'I put my paw in', hint: 'paw 🐾' },
          { es: 'Estoy hecho polvo', en: "I'm exhausted", alt: ['Estoy hecha polvo'], lit: "I'm made of dust", hint: 'dust 💨' },
          { es: '¡Ojo!', en: 'Careful!', lit: 'Eye!', note: 'Often with a finger pulling down under your eye. 👁️' },
        ],
      },
      {
        id: 'fun-flirt', title: 'Flirting', icon: '😘', items: [
          { es: '¡Qué guapa estás!', en: 'You look gorgeous!', alt: ['¡Qué guapo estás!'], lit: 'How pretty you are!' },
          { es: 'Tienes una sonrisa preciosa', en: 'You have a beautiful smile' },
          { es: '¿Vienes aquí a menudo?', en: 'Do you come here often?' },
          { es: '¿Me das tu número?', en: 'Can I have your number?', lit: 'Do you give me your number?' },
          { es: '¿Quieres bailar?', en: 'Do you want to dance?' },
          { es: 'Me caes muy bien', en: 'I really like you', lit: 'You fall on me very well', note: 'Friendly "like", not romantic.' },
          { es: 'Te invito a una copa', en: 'Let me buy you a drink', lit: 'I invite you to a glass' },
          { es: 'Eres muy gracioso', en: "You're really funny", alt: ['Eres muy graciosa'] },
          { es: 'Te quiero', en: 'I love you', lit: 'I want you', note: '"Te amo" is stronger and more romantic.' },
          { es: 'Mi amor', en: 'My love' },
        ],
      },
      {
        id: 'fun-party', title: 'Party time', icon: '🥳', items: [
          { es: '¡Salud!', en: 'Cheers!', lit: 'Health!' },
          { es: '¡Vamos de fiesta!', en: "Let's party!", lit: "Let's go of party!" },
          { es: 'Otra ronda, por favor', en: 'Another round, please' },
          { es: '¡Me encanta esta canción!', en: 'I love this song!' },
          { es: '¿Dónde es la fiesta?', en: "Where's the party?", note: 'Events use "es", not "está". Sneaky!' },
          { es: 'Estoy un poco borracho', en: "I'm a bit drunk", alt: ['Estoy un poco borracha'] },
          { es: '¡Una más y nos vamos!', en: "One more and we're off!" },
          { es: '¿Bailamos?', en: 'Shall we dance?' },
          { es: '¡Qué buena fiesta!', en: 'What a great party!' },
        ],
      },
    ],
  },
];
