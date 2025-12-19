import type { Producto, Categoria } from "../types";

export const CATEGORIAS: Categoria[] = [
  "Paletas",
  "Helados",
  "Aguas",
  "Snacks",
];

export const CATALOGO: Producto[] = [
  {
    id: "p1",
    nombre: "Paleta de Mango",
    descripcion: "Mango natural",
    precio: 25,
    categoria: "Paletas",
    imagen: "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea",
  },
  {
    id: "p2",
    nombre: "Paleta Fresa con Crema",
    descripcion: "Frutos rojos",
    precio: 28,
    categoria: "Paletas",
    imagen: "https://images.unsplash.com/photo-1560807707-8cc77767d783",
  },
  {
    id: "p3",
    nombre: "Helado de Vainilla",
    descripcion: "1 bola",
    precio: 30,
    categoria: "Helados",
    imagen: "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0",
  },
  {
    id: "p4",
    nombre: "Agua de Horchata",
    descripcion: "Vaso 500 ml",
    precio: 20,
    categoria: "Aguas",
    imagen: "https://images.unsplash.com/photo-1488477181946-6428a0291777",
  },
  {
    id: "p5",
    nombre: "Gomitas con Chamoy",
    descripcion: "Vaso chico",
    precio: 35,
    categoria: "Snacks",
    imagen: "https://images.unsplash.com/photo-1613478223719-3ff1bbf76366",
  },
];
