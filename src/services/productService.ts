import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    updateDoc,
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";
import { Product, ProductFormData } from "../types/Product";

const COLLECTION = "products";

export function validateProductForm(data: ProductFormData): string | null {
  if (!data.name.trim()) return "O nome do produto é obrigatório.";
  if (!data.price.trim()) return "O preço é obrigatório.";

  const parsedPrice = parseFloat(data.price.replace(",", "."));
  if (isNaN(parsedPrice)) return "O preço deve ser um número válido.";
  if (parsedPrice <= 0) return "O preço deve ser maior que zero.";
  if (!data.category) return "Selecione uma categoria.";

  return null;
}

export async function createProduct(data: ProductFormData): Promise<void> {
  await addDoc(collection(db, COLLECTION), {
    name: data.name.trim(),
    price: parseFloat(data.price.replace(",", ".")),
    category: data.category,
    description: data.description.trim(),
  });
}

export async function fetchProducts(): Promise<Product[]> {
  const snapshot = await getDocs(collection(db, COLLECTION));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Product);
}

export async function updateProduct(
  id: string,
  data: Partial<ProductFormData>,
): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  const updates: Record<string, unknown> = {};

  if (data.name !== undefined) updates.name = data.name.trim();
  if (data.description !== undefined)
    updates.description = data.description.trim();
  if (data.category !== undefined) updates.category = data.category;
  if (data.price !== undefined) {
    const parsed = parseFloat(data.price.replace(",", "."));
    if (isNaN(parsed) || parsed <= 0)
      throw new Error("Preço inválido para atualização.");
    updates.price = parsed;
  }

  await updateDoc(ref, updates);
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
