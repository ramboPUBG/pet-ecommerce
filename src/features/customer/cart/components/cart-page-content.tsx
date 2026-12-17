"use client";

import { useEffect } from "react";
import {
  CartEmptyState,
  CartItemsTable,
  CartOrderSummary,
  CartProgress,
} from "@/features/customer/cart/components";
import { removeOpenCartItem, updateOpenCartItem } from "@/features/customer/cart/servers";
import { useToast } from "@/hooks";
import { useCartStore, type CartItem } from "@/store";

interface CartPageContentProps {
  initialItems: CartItem[] | null;
  initialCoupons: Array<{
    code: string;
    discountType: "percent" | "fixed";
    discountValue: number;
    minOrderValue?: number;
    maxDiscount?: number;
    description?: string;
  }>;
}

const formatCurrency = (value: number) => `${value.toLocaleString("vi-VN")}₫`;

export default function CartPageContent({ initialItems, initialCoupons }: CartPageContentProps) {
  const { showWarning } = useToast();
  const items = useCartStore((state) => state.items);
  const setItems = useCartStore((state) => state.setItems);
  const totalPrice = useCartStore((state) => state.totalPrice);
  const updateItemQuantity = useCartStore((state) => state.updateItemQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  useEffect(() => {
    if (initialItems !== null) {
      setItems(initialItems);
    }
  }, [initialItems, setItems]);

  const handleUpdateItemQuantity = async (productId: string, quantity: number) => {
    updateItemQuantity(productId, quantity);

    const response = await updateOpenCartItem(productId, quantity);
    if (!response.success) {
      showWarning("Chưa đồng bộ được số lượng sản phẩm lên hệ thống");
    }
  };

  const handleRemoveItem = async (productId: string) => {
    removeItem(productId);

    const response = await removeOpenCartItem(productId);
    if (!response.success) {
      showWarning("Chưa đồng bộ được thao tác xóa sản phẩm lên hệ thống");
    }
  };

  const shippingFee = 0;
  const grandTotal = totalPrice + shippingFee;

  return (
    <section className="container mx-auto px-4 pb-14">
      <CartProgress currentStep={1} />

      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-black sm:text-3xl">
          Giỏ hàng của bạn
        </h1>
        {items.length > 0 ? (
          <p className="price-nums text-sm text-neutral-4">
            {items.reduce((sum, item) => sum + item.quantity, 0)} sản phẩm
          </p>
        ) : null}
      </div>

      {items.length === 0 ? (
        <CartEmptyState />
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
          <CartItemsTable
            items={items}
            updateItemQuantity={handleUpdateItemQuantity}
            removeItem={handleRemoveItem}
            formatCurrency={formatCurrency}
          />

          <CartOrderSummary
            totalPrice={totalPrice}
            shippingFee={shippingFee}
            grandTotal={grandTotal}
            availableCoupons={initialCoupons}
            formatCurrency={formatCurrency}
          />
        </div>
      )}
    </section>
  );
}
