export type ProductCategory =
  | "pizza"
  | "lanche"
  | "bebida"
  | "sobremesa"
  | "outros";

export interface Product {
  id: string;
  name: string;
  price: number;
  category: ProductCategory;
  description: string;
}

export interface ProductFormData {
  name: string;
  price: string;
  category: ProductCategory;
  description: string;
}
