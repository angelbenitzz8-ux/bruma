/** Contenido de bruma.cafe, tal cual aparece en el reel. El producto 04 no se ve en el reel: es el único inventado. */

export type Producto = {
  titulo: [string, string];
  origen: string;
  texto: string;
  etiquetas: string[];
  precio: string;
  img: string;
  alt: string;
};

export const PRODUCTOS: Producto[] = [
  {
    titulo: ["Flat", "white"],
    origen: "Huila, Colombia",
    texto: "Doble ristretto y leche texturizada fina. Chico, intenso y sedoso: el que pide todo Palermo a las nueve.",
    etiquetas: ["Caramelo", "Avellana", "Cacao"],
    precio: "$ 4.900",
    img: "/img/flatwhite.webp",
    alt: "Flat white con arte latte, cuchara dorada, canela y trozos de chocolate, visto desde arriba",
  },
  {
    titulo: ["Cortado en", "jarrito"],
    origen: "Blend de la casa",
    texto: "El clásico de bar porteño, en vaso de vidrio y con su sobrecito. Espresso cortado con una nube de leche.",
    etiquetas: ["Dulce de leche", "Nuez"],
    precio: "$ 3.600",
    img: "/img/cortado.webp",
    alt: "Cortado en jarrito de vidrio con medialuna, alfajor y sobre de azúcar, visto desde arriba",
  },
  {
    titulo: ["Cold", "brew"],
    origen: "Sidama, Etiopía",
    texto: "Dieciocho horas de infusión en frío, hielo grande y una rodaja de naranja. Para las tardes de Plaza Serrano.",
    etiquetas: ["Cítrico", "Floral", "Té negro"],
    precio: "$ 3.600",
    img: "/img/coldbrew.webp",
    alt: "Cold brew con hielo y rodaja de naranja, visto desde arriba",
  },
  {
    titulo: ["Submarino", "de invierno"],
    origen: "Leche entera y 70 %",
    texto: "Leche bien caliente y una barra de chocolate que se hunde despacio. Para las tardes de julio.",
    etiquetas: ["Chocolate", "Vainilla"],
    precio: "$ 4.200",
    img: "/img/submarino.webp",
    alt: "Submarino: taza de leche caliente con una barra de chocolate hundiéndose, visto desde arriba",
  },
];

export type Dulce = { nombre: string; detalle: string; precio: string; img: string };

export const DULCES: Dulce[] = [
  { nombre: "Medialuna de manteca", detalle: "Hojaldre de 27 capas", precio: "$ 1.400", img: "/img/medialuna.webp" },
  { nombre: "Alfajor de maicena", detalle: "Dulce de leche y coco", precio: "$ 2.200", img: "/img/alfajor.webp" },
  { nombre: "Budín de naranja", detalle: "Glaseado cítrico", precio: "$ 2.600", img: "/img/budin.webp" },
  { nombre: "Brownie 70 %", detalle: "Húmedo, con sal en escamas", precio: "$ 2.900", img: "/img/brownie.webp" },
];

export type Estilo = "original" | "apple" | "stripe" | "linear";

export const ESTILOS: { id: Estilo; nombre: string; insignia: string; tokens: string }[] = [
  { id: "original", nombre: "Original", insignia: "BRUMA · ORIGINAL", tokens: "#e07a3f · serif itálica · píldora" },
  { id: "apple", nombre: "Apple", insignia: "DESIGN.md · APPLE", tokens: "#0066cc · SF Pro 600 · pill" },
  { id: "stripe", nombre: "Stripe", insignia: "DESIGN.md · STRIPE", tokens: "#533afd · peso 300 · mesh" },
  { id: "linear", nombre: "Linear", insignia: "DESIGN.md · LINEAR", tokens: "#010102 · #5e6ad2 · hairlines" },
];
