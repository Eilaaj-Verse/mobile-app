import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import { commerceApi } from "@/lib/commerce";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import ProductDetailSkeleton from "@/components/skeleton/ProductDetailSkeleton";
import SkeletonImage from "@/components/skeleton/SkeletonImage";

const ProductDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [wishlistItems, setWishlistItems] = useState<string[]>([]);
  const showSkeleton = useScreenSkeleton();

  const load = async () => {
    try {
      const res: any = await commerceApi.productDetail(id!);
      setProduct(res.data);
      const wish: any = await commerceApi.getWishlist().catch(() => ({ data: [] }));
      setWishlistItems((wish?.data || []).map((w: any) => w.productId));
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to load product";
      Toast.show({ type: "error", text1: "Product", text2: msg });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) load();
  }, [id]);

  const inWishlist = wishlistItems.includes(id as string);
  const canBuy = (product?.stock || 0) > 0;

  const handleWishlist = async () => {
    if (!id) return;
    try {
      if (inWishlist) {
        await commerceApi.removeFromWishlist(id as string);
        setWishlistItems((prev) => prev.filter((p) => p !== id));
        Toast.show({ type: "success", text1: "Wishlist", text2: "Removed" });
      } else {
        await commerceApi.addToWishlist(id as string);
        setWishlistItems((prev) => [...prev, id as string]);
        Toast.show({ type: "success", text1: "Wishlist", text2: "Saved" });
      }
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to update wishlist";
      Toast.show({ type: "error", text1: "Wishlist", text2: msg });
    }
  };

  const handleAddToCart = async () => {
    if (!id || !product) return;
    const capped = Math.min(quantity, product.stock || 0);
    if (!canBuy || capped <= 0) {
      Toast.show({ type: "error", text1: "Out of stock" });
      return;
    }
    try {
      await commerceApi.addToCart(id as string, capped);
      Toast.show({ type: "success", text1: "Added to cart" });
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to add to cart";
      Toast.show({ type: "error", text1: "Cart", text2: msg });
    }
  };

  if (loading || showSkeleton) {
    return (
      <SafeAreaView className="flex-1 bg-[#020617]">
        <ProductDetailSkeleton />
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <View className="flex-1 items-center justify-center bg-[#020617]">
        <Text className="text-lg text-slate-200">Product not found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">
      <ScrollView className="flex-1 bg-[#020617]" contentContainerStyle={{ padding: 16 }}>
        <View className="overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0B1220] shadow-lg shadow-black/30">
        <SkeletonImage source={{ uri: product.image }} className="h-64 w-full" resizeMode="cover" />
        <View className="p-4">
          <Text className="text-xs uppercase tracking-[0.3em] text-slate-400">{product.companyName}</Text>
          <Text className="mt-1 text-2xl font-bold text-white">{product.name}</Text>
          <Text className="mt-2 text-lg font-semibold text-[#1FDCC7]">${product.price?.toFixed(2)}</Text>
          <Text className={`text-sm ${canBuy ? "text-emerald-400" : "text-rose-400"}`}>
            {canBuy ? `${product.stock} in stock` : "Out of stock"}
          </Text>
          <Text className="mt-3 text-sm leading-6 text-slate-200">{product.description}</Text>
        </View>
      </View>

      <View className="mt-5 rounded-2xl border border-[#1E293B] bg-[#0B1220] p-4">
        <Text className="text-sm font-semibold text-white">Quantity</Text>
        <View className="mt-3 flex-row items-center gap-4">
          <TouchableOpacity
            onPress={() => setQuantity((q) => Math.max(1, q - 1))}
            className="h-12 w-12 items-center justify-center rounded-xl border border-[#1E293B]"
          >
            <Ionicons name="remove" size={20} color="#fff" />
          </TouchableOpacity>
          <Text className="text-xl font-semibold text-white">{quantity}</Text>
          <TouchableOpacity
            onPress={() =>
              setQuantity((q) => {
                const next = q + 1;
                return product.stock ? Math.min(next, product.stock) : next;
              })
            }
            className="h-12 w-12 items-center justify-center rounded-xl border border-[#1E293B]"
          >
            <Ionicons name="add" size={20} color="#fff" />
          </TouchableOpacity>
          <Text className="text-xs text-slate-400">Max {product.stock} available</Text>
        </View>

        <View className="mt-4 flex-row gap-3">
          <TouchableOpacity
            disabled={!canBuy}
            onPress={handleAddToCart}
            className={`flex-1 items-center rounded-xl py-3 ${canBuy ? "bg-[#1FDCC7]" : "bg-slate-700"}`}
          >
            <Text className={`text-base font-semibold ${canBuy ? "text-[#0B1220]" : "text-slate-300"}`}>
              Add to cart
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleWishlist}
            className="h-12 w-12 items-center justify-center rounded-xl border border-[#1FDCC7]"
          >
            <Ionicons name={inWishlist ? "heart" : "heart-outline"} size={22} color="#1FDCC7" />
          </TouchableOpacity>
        </View>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProductDetailScreen;
