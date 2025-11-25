
const MOCK_POSTS = [
  {
    id: 1,
    title: "Los Secretos del Tueste Perfecto",
    excerpt: "Descubre cómo el nivel de tueste afecta el sabor y aroma de tu café diario.",
    content: `
      <p>El tueste es uno de los factores más importantes en el perfil de sabor de un café. Desde los tuestes claros que resaltan la acidez y las notas frutales, hasta los oscuros que ofrecen cuerpo y sabores ahumados.</p>
      <h3>Tueste Claro</h3>
      <p>Ideal para cafés de especialidad, preserva las características únicas del origen del grano.</p>
      <h3>Tueste Medio</h3>
      <p>El equilibrio perfecto entre acidez y cuerpo. Es el más popular para el consumo diario.</p>
      <h3>Tueste Oscuro</h3>
      <p>Para los amantes de sabores intensos, con notas a chocolate amargo y nueces.</p>
    `,
    image: "/blog/post1.jpg",
    date: "2024-03-15",
    author: "María Barista"
  },
  {
    id: 2,
    title: "Guía para Preparar Café en Prensa Francesa",
    excerpt: "Aprende la técnica correcta para obtener una taza con cuerpo y sabor intenso.",
    content: `
      <p>La prensa francesa es un método de inmersión que permite extraer todos los aceites del café, resultando en una bebida con mucho cuerpo.</p>
      <ol>
        <li>Usa una molienda gruesa, similar a la sal marina.</li>
        <li>La proporción ideal es 1:15 (1 gramo de café por 15 ml de agua).</li>
        <li>Vierte el agua a unos 92-96°C.</li>
        <li>Deja infusionar por 4 minutos antes de bajar el émbolo.</li>
      </ol>
    `,
    image: "/blog/post2.jpg",
    date: "2024-03-10",
    author: "Juan Cafetero"
  },
  {
    id: 3,
    title: "Beneficios del Café para la Salud",
    excerpt: "Más allá de la energía: antioxidantes y beneficios cognitivos del café.",
    content: `
      <p>Estudios recientes han demostrado que el consumo moderado de café puede tener múltiples beneficios para la salud.</p>
      <ul>
        <li>Es una gran fuente de antioxidantes.</li>
        <li>Puede mejorar la función cerebral y la memoria.</li>
        <li>Ayuda a proteger el hígado.</li>
      </ul>
      <p>Recuerda siempre consumirlo con moderación y preferiblemente sin exceso de azúcar.</p>
    `,
    image: "/blog/post3.jpg",
    date: "2024-03-05",
    author: "Dra. Café"
  },
  {
    id: 4,
    title: "Latte Art: Arte en tu Taza",
    excerpt: "Cómo empezar en el mundo del arte latte y sorprender a tus invitados.",
    content: `
      <p>El arte latte no solo se ve bien, sino que indica una leche bien texturizada. Para lograrlo necesitas:</p>
      <p>1. Un espresso con buena crema.</p>
      <p>2. Leche vaporizada con microespuma sedosa.</p>
      <p>3. Práctica y paciencia para controlar el vertido.</p>
    `,
    image: "/blog/post4.jpg",
    date: "2024-02-28",
    author: "Carlos Artista"
  }
];

export const getPosts = async () => {
  // Simulamos delay de red
  return new Promise((resolve) => {
    setTimeout(() => resolve(MOCK_POSTS), 500);
  });
};

export const getPostById = async (id) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const post = MOCK_POSTS.find(p => p.id === Number(id));
      if (post) resolve(post);
      else reject(new Error("Post no encontrado"));
    }, 500);
  });
};
