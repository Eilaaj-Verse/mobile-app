import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router, Stack } from "expo-router";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import { commerceApi } from "@/lib/commerce";
import ProductsListSkeleton from "@/components/skeleton/ProductsListSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const ProductCard = ({ item, onPress, onAddToCart, onWishlist }: any) => {
  const inStock = item.stock > 0;
  return (
    <Pressable
      onPress={onPress}
      className="rounded-2xl border border-[#1E293B] bg-[#0B1220] p-3 shadow-lg shadow-black/30 active:opacity-90"
    >
      <Image
        source={{ uri: item.image }}
        className="h-28 w-full rounded-xl border border-[#1E293B]"
        resizeMode="cover"
      />
      <View className="mt-2">
        <Text numberOfLines={1} className="text-sm font-semibold text-white">
          {item.name}
        </Text>
        <Text numberOfLines={1} className="mt-0.5 text-[11px] font-medium text-slate-400">
          {item.companyName}
        </Text>
        <View className="mt-2 flex-row items-center justify-between">
          <Text className="text-sm font-bold text-[#1FDCC7]">
            ${item.price?.toFixed(2)}
          </Text>
          <View
            className={`rounded-full px-2 py-1 ${inStock ? "bg-emerald-500/15" : "bg-rose-500/15"
              }`}
          >
            <Text
              className={`text-[10px] font-semibold ${inStock ? "text-emerald-300" : "text-rose-300"
                }`}
            >
              {inStock ? `${item.stock} left` : "Out"}
            </Text>
          </View>
        </View>
      </View>

      <View className="mt-3 flex-row items-center justify-between">
        <TouchableOpacity
          onPress={onWishlist}
          className="h-10 w-10 items-center justify-center rounded-xl border border-[#1E293B] bg-[#0F172A]"
        >
          <Ionicons name="heart-outline" size={20} color="#1FDCC7" />
        </TouchableOpacity>
        <TouchableOpacity
          disabled={!inStock}
          onPress={onAddToCart}
          className={`h-10 flex-1 flex-row items-center justify-center gap-2 rounded-xl ${inStock ? "bg-[#1FDCC7]" : "bg-slate-700"
            }`}
        >
          <Ionicons name="cart" size={18} color={inStock ? "#0B1220" : "#ccc"} />
          <Text className={`text-xs font-bold ${inStock ? "text-[#0B1220]" : "text-[#CBD5E1]"}`}>
            Add
          </Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
};

const ProductsScreen = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"default" | "price-low" | "price-high">("default");
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const showSkeleton = useScreenSkeleton();

  const orderedCategories = useMemo(() => {
    const copy = [...(categories || [])];
    copy.sort((a, b) => String(a?.name || "").localeCompare(String(b?.name || "")));
    return copy;
  }, [categories]);

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories || []) {
      if (cat?._id) map.set(String(cat._id), String(cat.name || ""));
    }
    return map;
  }, [categories]);

  const selectedCategoryName = useMemo(() => {
    if (selectedCategory === "all") return "All categories";
    return categoryNameById.get(String(selectedCategory)) || "Category";
  }, [categoryNameById, selectedCategory]);

  const load = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        commerceApi.listProducts(),
        commerceApi.listCategories(),
      ]);
      setProducts(productsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch {
      Toast.show({ type: "error", text1: "Unable to load products" });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...products];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((p) =>
        String(p.name || "").toLowerCase().includes(query) ||
        String(p.companyName || "").toLowerCase().includes(query) ||
        String(p.description || "").toLowerCase().includes(query) ||
        String(categoryNameById.get(String(p.category?._id ?? p.category ?? "")) || "")
          .toLowerCase()
          .includes(query)
      );
    }

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter((p) => String(p.category?._id ?? p.category) === String(selectedCategory));
    }

    // Sort
    if (sortBy === "price-low") {
      filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === "price-high") {
      filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
    }

    return filtered;
  }, [categoryNameById, products, searchQuery, selectedCategory, sortBy]);

  const handleAddToCart = async (id: string) => {
    try {
      await commerceApi.addToCart(id, 1);
      Toast.show({ type: "success", text1: "Added to cart" });
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to add to cart";
      Toast.show({ type: "error", text1: "Cart", text2: msg });
    }
  };

  const handleWishlist = async (id: string) => {
    try {
      await commerceApi.addToWishlist(id);
      Toast.show({ type: "success", text1: "Wishlist", text2: "Saved to wishlist" });
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to update wishlist";
      Toast.show({ type: "error", text1: "Wishlist", text2: msg });
    }
  };

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: "Pharmacy" }} />
        <ScrollView className="flex-1 bg-[#020617] px-4 pt-10">
          <View className="mb-6">
            <Text className="text-xs uppercase tracking-[0.3em] text-slate-400">
              Pharmacy
            </Text>
            <Text className="text-3xl font-bold text-white">Medicines</Text>
            <Text className="text-sm text-slate-400">Loading products…</Text>
          </View>
          <ProductsListSkeleton />
        </ScrollView>
      </>
    );
  }

  if (showSkeleton) {
    return (
      <>
        <Stack.Screen options={{ title: "Pharmacy" }} />
        <ScrollView className="flex-1 bg-[#020617] px-4 pt-10">
          <View className="mb-6">
            <Text className="text-xs uppercase tracking-[0.3em] text-slate-400">
              Pharmacy
            </Text>
            <Text className="text-3xl font-bold text-white">Medicines</Text>
            <Text className="text-sm text-slate-400">Loading products…</Text>
          </View>
          <ProductsListSkeleton />
        </ScrollView>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: "Pharmacy" }} />
      <FlatList
        className="flex-1 bg-[#020617] px-4 pt-4"
        data={filteredAndSortedProducts}
        keyExtractor={(item) => String(item._id)}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
          />
        }
        ListHeaderComponent={
          <View>
            <View className="mb-4">
              <Text className="text-xs uppercase tracking-[0.3em] text-slate-400">
                Pharmacy
              </Text>
              <Text className="mt-1 text-2xl font-bold text-white">
                Medicines
              </Text>
              <Text className="mt-1 text-sm text-slate-400">
                Search, filter by category, and add to cart quickly.
              </Text>
            </View>

            {/* Search Bar */}
            <View className="mb-3 flex-row items-center rounded-xl border border-[#1E293B] bg-[#0B1220] px-3 py-3">
              <Ionicons name="search" size={20} color="#64748B" />
              <TextInput
                placeholder="Search medicines..."
                placeholderTextColor="#64748B"
                value={searchQuery}
                onChangeText={setSearchQuery}
                className="ml-2 flex-1 text-white"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <Ionicons name="close-circle" size={20} color="#64748B" />
                </TouchableOpacity>
              )}
            </View>

            {/* Filters (compact) */}
            <View className="mb-4 flex-row gap-2">
              <TouchableOpacity
                onPress={() => setCategoryModalOpen(true)}
                className="flex-1 flex-row items-center justify-between rounded-lg border border-[#1E293B] bg-[#0B1220] px-3 py-3"
              >
                <View className="flex-row items-center gap-2">
                  <Ionicons name="options-outline" size={18} color="#94A3B8" />
                  <Text numberOfLines={1} className="max-w-[140px] text-sm font-semibold text-white">
                    {selectedCategoryName}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={18} color="#94A3B8" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setSortBy("price-low")}
                className={`flex-1 rounded-lg py-3 ${sortBy === "price-low"
                    ? "bg-[#1FDCC7]"
                    : "border border-[#1E293B] bg-[#0B1220]"
                  }`}
              >
                <Text
                  className={`text-center text-sm font-semibold ${sortBy === "price-low" ? "text-black" : "text-white"
                    }`}
                >
                  Price: Low
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSortBy("price-high")}
                className={`flex-1 rounded-lg py-3 ${sortBy === "price-high"
                    ? "bg-[#1FDCC7]"
                    : "border border-[#1E293B] bg-[#0B1220]"
                  }`}
              >
                <Text
                  className={`text-center text-sm font-semibold ${sortBy === "price-high" ? "text-black" : "text-white"
                    }`}
                >
                  Price: High
                </Text>
              </TouchableOpacity>
            </View>

            {!!orderedCategories.length && (
              <View className="mb-4">
                <View className="mb-2 flex-row items-center justify-between">
                  <Text className="text-xs uppercase tracking-[0.3em] text-slate-500">Categories</Text>
                  <TouchableOpacity onPress={() => setCategoryModalOpen(true)}>
                    <Text className="text-xs font-semibold text-[#1FDCC7]">See all</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 8 }}
                >
                  <TouchableOpacity
                    onPress={() => setSelectedCategory("all")}
                    className={`mr-2 rounded-full border px-4 py-2 ${selectedCategory === "all"
                        ? "border-[#1FDCC7] bg-[#1FDCC71A]"
                        : "border-[#1E293B] bg-[#0B1220]"
                      }`}
                  >
                    <Text className="text-xs font-semibold text-white">All</Text>
                  </TouchableOpacity>

                  {orderedCategories.map((cat) => (
                    <TouchableOpacity
                      key={cat._id}
                      onPress={() => setSelectedCategory(String(cat._id))}
                      className={`mr-2 rounded-full border px-4 py-2 ${String(selectedCategory) === String(cat._id)
                          ? "border-[#1FDCC7] bg-[#1FDCC71A]"
                          : "border-[#1E293B] bg-[#0B1220]"
                        }`}
                    >
                      <Text className="text-xs font-semibold text-white">{cat.name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            <Text className="mb-3 text-xs text-slate-400">
              Showing {filteredAndSortedProducts.length} of {products.length} medicines
            </Text>
          </View>
        }
        ListEmptyComponent={
          <Text className="text-sm text-slate-400">
            {searchQuery || selectedCategory !== "all"
              ? "No medicines match your filters. Try adjusting your search or category."
              : "No products available."}
          </Text>
        }
        renderItem={({ item }) => (
          <View className="mb-3 flex-1">
            <ProductCard
              item={item}
              onPress={() => router.push(`/products/${item._id}`)}
              onAddToCart={() => handleAddToCart(item._id)}
              onWishlist={() => handleWishlist(item._id)}
            />
          </View>
        )}
      />

      <Modal
        visible={categoryModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCategoryModalOpen(false)}
      >
        <Pressable
          className="flex-1 bg-black/50 px-4"
          onPress={() => setCategoryModalOpen(false)}
        >
          <Pressable
            className="mt-auto mb-8 overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0B1220]"
            onPress={() => { }}
          >
            <View className="flex-row items-center justify-between px-4 py-4">
              <Text className="text-base font-bold text-white">Categories</Text>
              <TouchableOpacity onPress={() => setCategoryModalOpen(false)}>
                <Ionicons name="close" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView className="max-h-[320px] px-3 pb-3">
              <TouchableOpacity
                onPress={() => {
                  setSelectedCategory("all");
                  setCategoryModalOpen(false);
                }}
                className={`mb-2 rounded-xl border px-4 py-3 ${selectedCategory === "all"
                    ? "border-[#1FDCC7] bg-[#1FDCC71A]"
                    : "border-[#1E293B] bg-[#0F172A]"
                  }`}
              >
                <Text className="text-sm font-semibold text-white">All categories</Text>
              </TouchableOpacity>

              {orderedCategories.map((cat) => (
                <TouchableOpacity
                  key={cat._id}
                  onPress={() => {
                    setSelectedCategory(String(cat._id));
                    setCategoryModalOpen(false);
                  }}
                  className={`mb-2 rounded-xl border px-4 py-3 ${String(selectedCategory) === String(cat._id)
                      ? "border-[#1FDCC7] bg-[#1FDCC71A]"
                      : "border-[#1E293B] bg-[#0F172A]"
                    }`}
                >
                  <Text className="text-sm font-semibold text-white">{cat.name}</Text>
                  {!!cat.description && (
                    <Text className="mt-1 text-xs font-medium text-slate-400">
                      {cat.description}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

export default ProductsScreen;
