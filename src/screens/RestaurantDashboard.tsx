import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
  validateProductForm,
} from "../services/productService";
import { Product, ProductCategory, ProductFormData } from "../types/Product";

const CATEGORIES: ProductCategory[] = [
  "pizza",
  "lanche",
  "bebida",
  "sobremesa",
  "outros",
];

const EMPTY_FORM: ProductFormData = {
  name: "",
  price: "",
  category: "outros",
  description: "",
};

export default function RestaurantDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<ProductFormData>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch {
      Alert.alert("Erro", "Não foi possível carregar os produtos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  function startEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      price: String(product.price),
      category: product.category,
      description: product.description,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSave() {
    const error = validateProductForm(form);
    if (error) {
      Alert.alert("Dados inválidos", error);
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateProduct(editingId, form);
        Alert.alert("Sucesso", "Produto atualizado!");
      } else {
        console.log("Tentando salvar produto:", form);
        await createProduct(form);
        console.log("Produto salvo com sucesso!");
        Alert.alert("Sucesso", "Produto cadastrado!");
      }
      cancelEdit();
      await loadProducts();
    } catch (e: unknown) {
      console.error("ERRO AO SALVAR:", e);
      const msg = e instanceof Error ? e.message : "Erro ao salvar produto.";
      Alert.alert("Erro", msg);
    } finally {
      setSaving(false);
    }
  }
  function confirmDelete(id: string, name: string) {
    Alert.alert("Remover produto", `Deseja remover "${name}" do cardápio?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteProduct(id);
            await loadProducts();
          } catch {
            Alert.alert("Erro", "Não foi possível remover o produto.");
          }
        },
      },
    ]);
  }

  function renderCategory(cat: ProductCategory) {
    return (
      <TouchableOpacity
        key={cat}
        style={[
          styles.categoryBtn,
          form.category === cat && styles.categoryBtnActive,
        ]}
        onPress={() => setForm((f) => ({ ...f, category: cat }))}
      >
        <Text
          style={[
            styles.categoryText,
            form.category === cat && styles.categoryTextActive,
          ]}
        >
          {cat.charAt(0).toUpperCase() + cat.slice(1)}
        </Text>
      </TouchableOpacity>
    );
  }

  function renderProduct({ item }: { item: Product }) {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardName}>{item.name}</Text>
          <Text style={styles.cardBadge}>{item.category}</Text>
        </View>
        {item.description ? (
          <Text style={styles.cardDesc}>{item.description}</Text>
        ) : null}
        <View style={styles.cardFooter}>
          <Text style={styles.cardPrice}>
            R$ {item.price.toFixed(2).replace(".", ",")}
          </Text>
          <View style={styles.cardActions}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.editBtn]}
              onPress={() => startEdit(item)}
            >
              <Text style={styles.actionBtnText}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.deleteBtn]}
              onPress={() => confirmDelete(item.id, item.name)}
            >
              <Text style={styles.actionBtnText}>Remover</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🍕 FoodExpress</Text>
          <Text style={styles.headerSub}>Painel do Restaurante</Text>
        </View>

        {/* Formulário */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            {editingId ? "✏️ Editar Produto" : "➕ Novo Produto"}
          </Text>

          <Text style={styles.label}>Nome do produto *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Pizza Margherita"
            value={form.name}
            onChangeText={(v) => setForm((f) => ({ ...f, name: v }))}
          />

          <Text style={styles.label}>Preço (R$) *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 39,90"
            value={form.price}
            onChangeText={(v) => setForm((f) => ({ ...f, price: v }))}
            keyboardType="decimal-pad"
          />

          <Text style={styles.label}>Categoria *</Text>
          <View style={styles.categoryRow}>
            {CATEGORIES.map(renderCategory)}
          </View>

          <Text style={styles.label}>Descrição / Ingredientes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Ex: Molho de tomate, mussarela, manjericão..."
            value={form.description}
            onChangeText={(v) => setForm((f) => ({ ...f, description: v }))}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <View style={styles.formActions}>
            {editingId && (
              <TouchableOpacity style={styles.cancelBtn} onPress={cancelEdit}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveBtnText}>
                  {editingId ? "Salvar alterações" : "Cadastrar produto"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Lista */}
        <Text style={styles.listTitle}>
          📋 Cardápio ({products.length}{" "}
          {products.length === 1 ? "item" : "itens"})
        </Text>

        {loading ? (
          <ActivityIndicator
            style={{ marginTop: 24 }}
            size="large"
            color="#E63946"
          />
        ) : products.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              Nenhum produto cadastrado ainda.
            </Text>
          </View>
        ) : (
          <FlatList
            data={products}
            keyExtractor={(item) => item.id}
            renderItem={renderProduct}
            scrollEnabled={false}
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F4F8" },
  scroll: { padding: 16, paddingBottom: 40 },

  header: {
    backgroundColor: "#E63946",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: "center",
  },
  headerTitle: { fontSize: 26, fontWeight: "800", color: "#fff" },
  headerSub: { fontSize: 14, color: "rgba(255,255,255,0.85)", marginTop: 4 },

  formCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    ...Platform.select({
      web: {
        boxShadow: "0px 4px 8px rgba(0,0,0,0.07)",
      },
      default: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.07,
        shadowRadius: 8,
        elevation: 3,
      },
    }),
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1D3557",
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#555",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: "#222",
    backgroundColor: "#FAFAFA",
  },
  textArea: { height: 100, paddingTop: 10 },

  categoryRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  categoryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#DDD",
    backgroundColor: "#F0F0F0",
    marginBottom: 4,
  },
  categoryBtnActive: { backgroundColor: "#E63946", borderColor: "#E63946" },
  categoryText: { fontSize: 13, color: "#555", fontWeight: "600" },
  categoryTextActive: { color: "#fff" },

  formActions: { flexDirection: "row", gap: 10, marginTop: 20 },
  saveBtn: {
    flex: 1,
    backgroundColor: "#E63946",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  cancelBtn: {
    flex: 0.45,
    backgroundColor: "#EEE",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelBtnText: { color: "#555", fontWeight: "600", fontSize: 15 },

  listTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1D3557",
    marginBottom: 12,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    ...Platform.select({
      web: {
        boxShadow: "0px 2px 6px rgba(0,0,0,0.06)",
      },
      default: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
      },
    }),
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardName: { fontSize: 16, fontWeight: "700", color: "#1D3557", flex: 1 },
  cardBadge: {
    backgroundColor: "#FFF0F1",
    color: "#E63946",
    fontSize: 11,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    overflow: "hidden",
    textTransform: "uppercase",
  },
  cardDesc: { fontSize: 13, color: "#888", marginTop: 6, lineHeight: 18 },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  cardPrice: { fontSize: 18, fontWeight: "800", color: "#E63946" },
  cardActions: { flexDirection: "row", gap: 8 },
  actionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  editBtn: { backgroundColor: "#457B9D" },
  deleteBtn: { backgroundColor: "#E63946" },
  actionBtnText: { color: "#fff", fontWeight: "600", fontSize: 13 },

  emptyState: {
    alignItems: "center",
    padding: 40,
    backgroundColor: "#fff",
    borderRadius: 14,
  },
  emptyText: { color: "#AAA", fontSize: 15 },
});
