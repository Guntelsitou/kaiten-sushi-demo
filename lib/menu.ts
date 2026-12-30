import type { ConveyorDish, DishTier } from "@/components/ui/sushi-conveyor-menu";

/*
 * Sample content. Every dish, description and service time below is a stand-in for the
 * restaurant's real menu; replace it here and the belt, the menu and the order update together.
 * Plates are colour-coded by price (kaiten style): the colour is shown, the price per colour
 * is set in PLATE_PRICES once the restaurant confirms it.
 */

export const PLATES: { tier: DishTier; name: string }[] = [
  { tier: 1, name: "Plato verde" },
  { tier: 2, name: "Plato azul" },
  { tier: 3, name: "Plato rojo" },
  { tier: 4, name: "Plato negro" },
  { tier: 5, name: "Plato dorado" },
];

/** Price per plate colour, e.g. { 1: "2,50 €" }. Empty until the restaurant sets it. */
export const PLATE_PRICES: Partial<Record<DishTier, string>> = {};

export const plateName = (tier: DishTier) => PLATES[tier - 1].name;

const CDN = "https://cdn.21st.dev/assets/mirror";

export const BELT: ConveyorDish[] = [
  { id: "nigiri-salmon", name: "Nigiri de salmón", tier: 2, price: plateName(2), description: "Dos lonchas de salmón sobre arroz avinagrado, con jengibre encurtido.", details: ["2 piezas", "Pescado"], image: `${CDN}/e2/e2e31360457e8c31fe830c89bb3e618ef982a6a04ba3f988b074abefad47ab4d.webp` },
  { id: "nigiri-atun", name: "Nigiri de atún", tier: 4, price: plateName(4), description: "Atún rojo magro sobre arroz templado, en plato lacado.", details: ["2 piezas", "Pescado"], image: `${CDN}/dc/dc231956590214c669df43d2a95134c610bc01c4c8d5d245393fd48febc7b85d.webp` },
  { id: "nigiri-ebi", name: "Nigiri de ebi", tier: 2, price: plateName(2), description: "Langostino cocido y abierto sobre arroz, con la cola.", details: ["2 piezas", "Marisco"], image: `${CDN}/ed/ed19038aa3d0ffb2b16e8daa4b21968e16038e1638446a55c90551e1e16b6b9f.webp` },
  { id: "california", name: "California roll", tier: 3, price: plateName(3), description: "Cangrejo, aguacate y pepino, enrollado al revés en tobiko.", details: ["4 piezas", "Marisco", "Huevas"], image: `${CDN}/7a/7a57f85603a9a61497066e45bf6fbfb10dbf7b9369f83469221eb0e9ee9fd899.webp` },
  { id: "dragon", name: "Dragon roll", tier: 5, price: plateName(5), description: "Roll de langostino en tempura cubierto de aguacate y salsa de anguila.", details: ["4 piezas", "Marisco", "Gluten"], image: `${CDN}/81/816eddcbedeb62d59f7102783e13afd81ce1207e8180a9a83cde396a2d95f5f7.webp` },
  { id: "tamago", name: "Nigiri de tamago", tier: 1, price: plateName(1), description: "Tortilla japonesa dulce atada al arroz con una tira de alga.", details: ["2 piezas", "Huevo"], image: `${CDN}/2f/2fb834a44e170a6b2919da6441a7d8239b68a5f96782a3d032a031f78b96adb4.webp` },
  { id: "edamame", name: "Edamame con sal", tier: 1, price: plateName(1), description: "Vainas de soja al vapor con escamas de sal.", details: ["1 cuenco", "Soja", "Vegano"], image: `${CDN}/12/1251847fad8f7d9288ff7f91954c54db0ef314f53dde2245bfc39497ee16fb42.webp` },
  { id: "mochi", name: "Mochi helado", tier: 3, price: plateName(3), description: "Uno de matcha y otro de fresa.", details: ["2 piezas", "Lácteos", "Postre"], image: `${CDN}/5c/5cbcce544cf25127b238252e69d6ea879115e85ae61b9a47231ebeb0719c51b5.webp` },
];

export type MenuDish = { id: string; name: string; note: string; tier: DishTier };

const fromBelt = (id: string, note: string): MenuDish => {
  const d = BELT.find((b) => b.id === id)!;
  return { id: d.id, name: d.name, note, tier: d.tier ?? 1 };
};

export const MENU: { id: string; label: string; dishes: MenuDish[] }[] = [
  {
    id: "nigiri",
    label: "Nigiri",
    dishes: [
      fromBelt("tamago", "Tortilla dulce, alga"),
      fromBelt("nigiri-salmon", "Salmón, jengibre"),
      fromBelt("nigiri-ebi", "Langostino cocido"),
      fromBelt("nigiri-atun", "Atún rojo magro"),
      { id: "nigiri-hamachi", name: "Nigiri de hamachi", note: "Pez limón, cebollino", tier: 4 },
    ],
  },
  {
    id: "rolls",
    label: "Rolls",
    dishes: [
      { id: "kappa", name: "Kappa maki", note: "Pepino y sésamo", tier: 1 },
      { id: "uramaki-salmon", name: "Uramaki de salmón", note: "Salmón y aguacate", tier: 2 },
      fromBelt("california", "Cangrejo, aguacate, tobiko"),
      fromBelt("dragon", "Langostino tempura, anguila"),
    ],
  },
  {
    id: "calientes",
    label: "Para acompañar",
    dishes: [
      fromBelt("edamame", "Soja al vapor, sal"),
      { id: "miso", name: "Sopa de miso", note: "Tofu, wakame, cebolleta", tier: 1 },
      { id: "wakame", name: "Ensalada wakame", note: "Alga, sésamo, ponzu", tier: 2 },
      { id: "gyoza", name: "Gyozas a la plancha", note: "Cerdo y col, cinco piezas", tier: 3 },
    ],
  },
  {
    id: "postres",
    label: "Postres",
    dishes: [
      fromBelt("mochi", "Matcha y fresa"),
      { id: "dorayaki", name: "Dorayaki", note: "Bizcocho y judía roja", tier: 2 },
      { id: "matcha", name: "Té matcha", note: "Batido al momento", tier: 1 },
    ],
  },
];

export const ALL_DISHES: MenuDish[] = MENU.flatMap((s) => s.dishes);

/** Bookable service times. Replace with the restaurant's real ones. */
export const SERVICES = [
  { id: "comida", label: "Comida", times: ["13:00", "13:30", "14:00", "14:30", "15:00"] },
  { id: "cena", label: "Cena", times: ["20:00", "20:30", "21:00", "21:30", "22:00"] },
];
