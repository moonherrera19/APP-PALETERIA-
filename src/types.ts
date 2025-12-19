export type Categoria = "Paletas" | "Helados" | "Aguas" | "Snacks";


export type Producto = {
id: string;
nombre: string;
descripcion: string;
precio: number; // MXN
categoria: Categoria;
imagen?: string;
};


export type CartItem = {
producto: Producto;
qty: number;
};S