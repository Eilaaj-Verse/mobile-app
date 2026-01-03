import React, { useCallback, useLayoutEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import { commerceApi } from "@/lib/commerce";
import useScreenSkeleton from "@/hooks/useScreenSkeleton";
import ProductsListSkeleton from "@/components/skeleton/ProductsListSkeleton";
import SkeletonImage from "@/components/skeleton/SkeletonImage";
import { useNavigation } from "expo-router";

const CartScreen = () => {
  const [cart, setCart] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [promoInput, setPromoInput] = useState<string>("");
  const [actingId, setActingId] = useState<string | null>(null);
  const showSkeleton = useScreenSkeleton();
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({ headerTitle: "Cart" });
  }, [navigation]);

  const load = async () => {
    try {
      const res: any = await commerceApi.getCart();
      setCart(res.data);
      setPromoInput(res.data?.appliedPromo?.code || "");
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to load cart";
      Toast.show({ type: "error", text1: "Cart", text2: msg });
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

  const setFromResponse = (res: any) => {
    if (res?.data) {
      setCart(res.data);
      setPromoInput(res.data.appliedPromo?.code || "");
    }
  };

  const adjustQuantity = async (item: any, delta: number) => {
    const desired = Math.max(0, (item.quantity || 0) + delta);
    if (desired > item.stock) {
      Toast.show({ type: "info", text1: "Stock limit", text2: `Only ${item.stock} available.` });
      return;
    }
    setActingId(item.productId);
    try {
      const res: any = await commerceApi.updateCartItem(item.productId, desired);
      setFromResponse(res);
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to update cart";
      Toast.show({ type: "error", text1: "Cart", text2: msg });
    } finally {
      setActingId(null);
    }
  };

  const removeItem = async (id: string) => {
    setActingId(id);
    // Optimistically drop the item so the UI reacts immediately
    setCart((prev: any) => {
      if (!prev) return prev;
      const nextItems = (prev.items || []).filter((i: any) => i.productId !== id);
      const originalTotal = nextItems.reduce(
        (sum: number, i: any) => sum + (i.price || 0) * (i.quantity || 0),
        0,
      );
      let discount = 0;
      if (prev.appliedPromo) {
        discount =
          prev.appliedPromo.discountType === "flat"
            ? Math.min(originalTotal, prev.appliedPromo.discountValue)
            : Math.min(originalTotal, (originalTotal * prev.appliedPromo.discountValue) / 100);
      }
      const finalTotal = Math.max(0, originalTotal - discount);
      return {
        ...prev,
        items: nextItems.map((i: any) => ({ ...i, lineTotal: (i.price || 0) * (i.quantity || 0) })),
        totals: { originalTotal, discount, finalTotal },
      };
    });
    try {
      const res: any = await commerceApi.removeCartItem(id);
      if (res?.data) {
        setFromResponse(res);
      } else {
        await load();
      }
      Toast.show({ type: "success", text1: "Removed from cart" });
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to remove item";
      Toast.show({ type: "error", text1: "Cart", text2: msg });
      await load();
    } finally {
      setActingId(null);
    }
  };

  const clearCart = async () => {
    try {
      const res: any = await commerceApi.clearCart();
      setFromResponse(res);
      Toast.show({ type: "success", text1: "Cart cleared" });
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to clear cart";
      Toast.show({ type: "error", text1: "Cart", text2: msg });
    }
  };

  const applyPromo = async () => {
    if (!promoInput.trim()) return;
    try {
      const res: any = await commerceApi.applyPromo(promoInput.trim());
      setFromResponse(res);
      Toast.show({ type: "success", text1: "Promo applied" });
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Invalid promo code";
      Toast.show({ type: "error", text1: "Promo", text2: msg });
    }
  };

  const removePromo = async () => {
    try {
      const res: any = await commerceApi.removePromo();
      setFromResponse(res);
      setPromoInput("");
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to remove promo";
      Toast.show({ type: "error", text1: "Promo", text2: msg });
    }
  };

  const checkout = async () => {
    try {
      const res: any = await commerceApi.checkout();
      setFromResponse(res);
      Toast.show({ type: "success", text1: "Checkout", text2: "Cart retained until payment." });
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Unable to checkout";
      Toast.show({ type: "error", text1: "Checkout", text2: msg });
    }
  };

  if (loading) {
    return (
      <ScrollView className="flex-1 bg-[#020617] px-4 pt-10">
        <View className="mb-6">
          <Text className="text-xs uppercase tracking-[0.3em] text-slate-400">Cart</Text>
          <Text className="text-3xl font-bold text-white">Your items</Text>
          <Text className="text-sm text-slate-400">Loading cart…</Text>
        </View>
        <ProductsListSkeleton />
      </ScrollView>
    );
  }

  const items = cart?.items || [];

  if (showSkeleton) {
    return (
      <ScrollView className="flex-1 bg-[#020617] px-4 pt-10">
        <View className="mb-6 flex-row items-center justify-between">
          <View>
            <Text className="text-xs uppercase tracking-[0.3em] text-slate-400">Cart</Text>
            <Text className="text-3xl font-bold text-white">Your items</Text>
            <Text className="text-sm text-slate-400">Loading cart…</Text>
          </View>
        </View>
        <ProductsListSkeleton />
      </ScrollView>
    );
  }

  return (
    <ScrollView className="flex-1 bg-[#020617] px-4 pt-10">
      <View className="mb-6 flex-row items-center justify-between">
        <View>
          <Text className="text-xs uppercase tracking-[0.3em] text-slate-400">Cart</Text>
          <Text className="text-3xl font-bold text-white">Your items</Text>
          <Text className="text-sm text-slate-400">Quantities stay within available stock.</Text>
        </View>
        {items.length > 0 && (
          <TouchableOpacity onPress={clearCart} className="rounded-xl border border-rose-500/60 px-4 py-2">
            <Text className="text-sm font-semibold text-rose-400">Clear cart</Text>
          </TouchableOpacity>
        )}
      </View>

      {items.length === 0 ? (
        <Text className="text-sm text-slate-400">Your cart is empty.</Text>
      ) : (
        items.map((item: any) => (
          <View
            key={item.productId}
            className="mb-4 rounded-2xl border border-[#1E293B] bg-[#0B1220] p-4 shadow-lg shadow-black/30"
          >
            <View className="flex-row gap-3">
              <SkeletonImage source={{ uri: item.image }} className="h-20 w-20 rounded-xl border border-[#1E293B]" resizeMode="cover" />
              <View className="flex-1">
                <Text className="text-lg font-semibold text-white">{item.name}</Text>
                <Text className="text-sm text-slate-400">{item.companyName}</Text>
                <Text className="text-base font-semibold text-[#1FDCC7]">${item.price?.toFixed(2)}</Text>
                <Text className={`text-xs ${(item.stock || 0) > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {(item.stock || 0) > 0 ? `${item.stock} in stock` : "Out of stock"}
                </Text>
              </View>
            </View>

            <View className="mt-3 flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <TouchableOpacity
                  onPress={() => adjustQuantity(item, -1)}
                  className="h-10 w-10 items-center justify-center rounded-lg border border-[#1E293B]"
                  disabled={actingId === item.productId}
                >
                  <Ionicons name="remove" size={18} color="#fff" />
                </TouchableOpacity>
                <Text className="text-lg font-semibold text-white">{item.quantity}</Text>
                <TouchableOpacity
                  onPress={() => adjustQuantity(item, 1)}
                  className="h-10 w-10 items-center justify-center rounded-lg border border-[#1E293B]"
                  disabled={actingId === item.productId}
                >
                  <Ionicons name="add" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                onPress={() => removeItem(item.productId)}
                className="rounded-lg border border-rose-500/70 px-3 py-2"
                disabled={actingId === item.productId}
              >
                <Text className="text-xs font-semibold text-rose-400">Remove</Text>
              </TouchableOpacity>
            </View>
            <Text className="mt-2 text-xs text-slate-400">Line total: ${item.lineTotal?.toFixed(2)}</Text>
          </View>
        ))
      )}

      <View className="mt-4 rounded-2xl border border-[#1E293B] bg-[#0B1220] p-4">
        <Text className="text-sm font-semibold text-white">Promo code</Text>
        <View className="mt-3 flex-row items-center gap-2">
          <TextInput
            value={promoInput}
            onChangeText={setPromoInput}
            placeholder="Enter code"
            placeholderTextColor="#64748b"
            className="flex-1 rounded-xl border border-[#1E293B] bg-[#0f172a] px-3 py-2 text-white"
            autoCapitalize="characters"
          />
          <TouchableOpacity onPress={applyPromo} className="rounded-xl bg-[#1FDCC7] px-4 py-2">
            <Text className="text-sm font-semibold text-[#0B1220]">Apply</Text>
          </TouchableOpacity>
          {cart?.appliedPromo && (
            <TouchableOpacity onPress={removePromo} className="rounded-xl border border-amber-500/60 px-3 py-2">
              <Text className="text-xs font-semibold text-amber-400">Remove</Text>
            </TouchableOpacity>
          )}
        </View>
        {cart?.appliedPromo && (
          <Text className="mt-2 text-xs text-emerald-400">
            Applied {cart.appliedPromo.code} — {cart.appliedPromo.discountType} discount
          </Text>
        )}
      </View>

      <View className="mt-4 rounded-2xl border border-[#1E293B] bg-[#0B1220] p-4">
        <Text className="text-sm font-semibold text-white">Totals</Text>
        <View className="mt-3 space-y-2">
          <View className="flex-row justify-between">
            <Text className="text-slate-300">Original total</Text>
            <Text className="font-semibold text-white">${cart?.totals?.originalTotal?.toFixed(2) || "0.00"}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-slate-300">Discount</Text>
            <Text className="font-semibold text-emerald-400">-${cart?.totals?.discount?.toFixed(2) || "0.00"}</Text>
          </View>
          <View className="flex-row justify-between border-t border-[#1E293B] pt-2">
            <Text className="text-slate-200">Final payable</Text>
            <Text className="text-lg font-bold text-white">${cart?.totals?.finalTotal?.toFixed(2) || "0.00"}</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={checkout}
          disabled={items.length === 0}
          className={`mt-4 items-center rounded-xl py-3 ${items.length === 0 ? "bg-slate-700" : "bg-[#1FDCC7]"}`}
        >
          <Text className={`text-base font-semibold ${items.length === 0 ? "text-slate-300" : "text-[#0B1220]"}`}>
            Proceed to checkout
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default CartScreen;

export const options = {
  title: "Cart",
  headerTitle: "Cart",
};
