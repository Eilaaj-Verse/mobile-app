import React, { useCallback, useLayoutEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import { commerceApi } from "@/lib/commerce";
import { router, useNavigation } from "expo-router";
import ProductsListSkeleton from "@/components/skeleton/ProductsListSkeleton";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";

const WishlistScreen = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const showSkeleton = useScreenSkeleton();
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({ headerTitle: "Wishlist" });
  }, [navigation]);

  const load = async () => {
    try {
      const res: any = await commerceApi.getWishlist();
      setItems(res.data || []);
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to load wishlist";
      Toast.show({ type: "error", text1: "Wishlist", text2: msg });
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, []),
  );

  const removeItem = async (id: string) => {
    try {
      await commerceApi.removeFromWishlist(id);
      Toast.show({ type: "success", text1: "Removed from wishlist" });
      load();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to remove";
      Toast.show({ type: "error", text1: "Wishlist", text2: msg });
    }
  };

  const moveToCart = async (id: string) => {
    try {
      await commerceApi.moveToCart(id, 1);
      Toast.show({ type: "success", text1: "Moved to cart" });
      load();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to move to cart";
      Toast.show({ type: "error", text1: "Cart", text2: msg });
    }
  };

  if (loading) {
    return (
      <ScrollView className="flex-1 bg-[#020617] px-4 pt-10">
        <View className="mb-6">
          <Text className="text-xs uppercase tracking-[0.3em] text-slate-400">Wishlist</Text>
          <Text className="text-3xl font-bold text-white">Saved medicines</Text>
          <Text className="text-sm text-slate-400">Loading wishlist…</Text>
        </View>
        <ProductsListSkeleton />
      </ScrollView>
    );
  }

  if (showSkeleton) {
    return (
      <ScrollView className="flex-1 bg-[#020617] px-4 pt-10">
        <View className="mb-6">
          <Text className="text-xs uppercase tracking-[0.3em] text-slate-400">Wishlist</Text>
          <Text className="text-3xl font-bold text-white">Saved medicines</Text>
          <Text className="text-sm text-slate-400">Loading wishlist…</Text>
        </View>
        <ProductsListSkeleton />
      </ScrollView>
    );
  }

  return (
    <ScrollView className="flex-1 bg-[#020617] px-4 pt-10">
      <View className="mb-6">
        <Text className="text-xs uppercase tracking-[0.3em] text-slate-400">Wishlist</Text>
        <Text className="text-3xl font-bold text-white">Saved medicines</Text>
        <Text className="text-sm text-slate-400">Items stay here even when stock is low.</Text>
      </View>

      {items.length === 0 ? (
        <Text className="text-sm text-slate-400">No items in your wishlist.</Text>
      ) : (
        items.map((item) => {
          const inStock = (item.stock || 0) > 0;
          return (
            <View
              key={item.productId}
              className="mb-4 rounded-2xl border border-[#1E293B] bg-[#0B1220] p-4 shadow-lg shadow-black/30"
            >
              <View className="flex-row gap-3">
                <Image
                  source={{ uri: item.image }}
                  className="h-20 w-20 rounded-xl border border-[#1E293B]"
                  resizeMode="cover"
                />
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-white">{item.name}</Text>
                  <Text className="text-sm text-slate-400">{item.companyName}</Text>
                  <Text className="text-base font-semibold text-[#1FDCC7]">${item.price?.toFixed(2)}</Text>
                  <Text className={`text-xs ${inStock ? "text-emerald-400" : "text-rose-400"}`}>
                    {inStock ? `${item.stock} in stock` : "Out of stock"}
                  </Text>
                </View>
              </View>
              <View className="mt-3 flex-row gap-3">
                <TouchableOpacity
                  onPress={() => router.push(`/products/${item.productId}`)}
                  className="flex-1 items-center rounded-xl bg-[#1E293B] py-3"
                >
                  <Text className="text-sm font-semibold text-white">View</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => moveToCart(item.productId)}
                  disabled={!inStock}
                  className={`flex-1 items-center rounded-xl py-3 ${inStock ? "bg-[#1FDCC7]" : "bg-slate-700"
                    }`}
                >
                  <Text className={`text-sm font-semibold ${inStock ? "text-[#0B1220]" : "text-slate-300"}`}>
                    Move to cart
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => removeItem(item.productId)}
                  className="h-12 w-12 items-center justify-center rounded-xl border border-rose-500/80"
                >
                  <Ionicons name="trash" size={20} color="#f87171" />
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
};

export default WishlistScreen;

export const options = {
  title: "Wishlist",
  headerTitle: "Wishlist",
};
