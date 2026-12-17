"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Listbox } from "@headlessui/react";
import { FaAngleDown } from "react-icons/fa";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { syncOpenCartPricing } from "@/features/customer/cart/servers";
import { useToast } from "@/hooks";
import { useCheckoutStore } from "@/store";

interface CartOrderSummaryProps {
  totalPrice: number;
  shippingFee: number;
  grandTotal: number;
  availableCoupons: CouponOption[];
  formatCurrency: (value: number) => string;
}

interface CouponOption {
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderValue?: number;
  maxDiscount?: number;
  description?: string;
}

const buildCouponLabel = (
  coupon: CouponOption,
  formatCurrency: (value: number) => string
): string => {
  const discountText =
    coupon.discountType === "percent"
      ? `Giảm ${coupon.discountValue}%`
      : `Giảm ${formatCurrency(coupon.discountValue)}`;

  const ruleTexts: string[] = [];

  if (coupon.minOrderValue && coupon.minOrderValue > 0) {
    ruleTexts.push(`đơn từ ${formatCurrency(coupon.minOrderValue)}`);
  }

  if (coupon.discountType === "percent" && coupon.maxDiscount && coupon.maxDiscount > 0) {
    ruleTexts.push(`tối đa ${formatCurrency(coupon.maxDiscount)}`);
  }

  return `${coupon.code} - ${discountText}${
    ruleTexts.length > 0 ? ` (${ruleTexts.join(", ")})` : ""
  }`;
};

const calculateDiscount = (coupon: CouponOption | undefined, orderValue: number) => {
  if (!coupon) {
    return 0;
  }

  if (coupon.minOrderValue && orderValue < coupon.minOrderValue) {
    return 0;
  }

  if (coupon.discountType === "percent") {
    const rawDiscount = (orderValue * coupon.discountValue) / 100;
    if (coupon.maxDiscount) {
      return Math.min(rawDiscount, coupon.maxDiscount);
    }

    return rawDiscount;
  }

  return Math.min(coupon.discountValue, orderValue);
};

export default function CartOrderSummary({
  totalPrice,
  shippingFee,
  grandTotal,
  availableCoupons,
  formatCurrency,
}: CartOrderSummaryProps) {
  const router = useRouter();
  const { showWarning } = useToast();
  const showWarningRef = useRef(showWarning);
  const setCheckoutPricing = useCheckoutStore((state) => state.setPricing);
  const clearCheckoutShippingData = useCheckoutStore(
    (state) => state.clearShippingData,
  );
  const [selectedCouponCode, setSelectedCouponCode] = useState<string>("");

  const couponOptions = useMemo(
    () =>
      availableCoupons.map((coupon) => ({
        ...coupon,
        label: buildCouponLabel(coupon, formatCurrency),
      })),
    [availableCoupons, formatCurrency],
  );

  const selectedCoupon = useMemo(
    () => availableCoupons.find((coupon) => coupon.code === selectedCouponCode),
    [availableCoupons, selectedCouponCode],
  );

  const isCouponEligible =
    !selectedCoupon?.minOrderValue || totalPrice >= selectedCoupon.minOrderValue;
  const appliedCouponCode = isCouponEligible ? selectedCoupon?.code : undefined;
  const discountValue = calculateDiscount(isCouponEligible ? selectedCoupon : undefined, totalPrice);
  const finalGrandTotal = Math.max(0, grandTotal - discountValue);
  const canGoToShipping = totalPrice > 0;

  const handleCouponChange = (nextCouponCode: string) => {
    setSelectedCouponCode(nextCouponCode);
  };

  useEffect(() => {
    setCheckoutPricing({
      subtotal: totalPrice,
      shippingFee,
      couponCode: appliedCouponCode,
      couponDiscount: discountValue,
    });
  }, [
    appliedCouponCode,
    discountValue,
    setCheckoutPricing,
    shippingFee,
    totalPrice,
  ]);

  useEffect(() => {
    void (async () => {
      const response = await syncOpenCartPricing({
        coupon: appliedCouponCode,
        couponCode: appliedCouponCode,
        totalPrice,
        totalDiscount: discountValue,
        finalPrice: finalGrandTotal,
      });

      if (!response.success) {
        showWarningRef.current("Chưa đồng bộ được mã giảm giá lên giỏ hàng");
      }
    })();
  }, [
    appliedCouponCode,
    discountValue,
    finalGrandTotal,
    totalPrice,
  ]);

  const handlePlaceOrder = () => {
    if (!canGoToShipping) {
      return;
    }

    clearCheckoutShippingData();
    setCheckoutPricing({
      subtotal: totalPrice,
      shippingFee,
      couponCode: appliedCouponCode,
      couponDiscount: discountValue,
    });

    router.push("/cart/shipping");
  };

  return (
    <aside className="h-fit rounded-2xl border border-neutral-7 bg-white p-5 sm:p-6 lg:sticky lg:top-36">
      <h2 className="mb-4 text-base font-bold text-neutral-black">Tóm tắt đơn hàng</h2>

      {/* Coupon Picker */}
      <div className="mb-5 border-b border-neutral-8 pb-5">
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-4">
          Mã giảm giá
        </label>
        <Listbox value={selectedCouponCode} onChange={handleCouponChange}>
          <div className="relative">
            <Listbox.Button className="flex w-full items-center justify-between gap-2 rounded-xl border border-neutral-7 bg-neutral-9/70 px-3.5 py-2.5 text-left text-sm text-neutral-1 outline-none transition-colors data-focus:border-neutral-4 data-focus:bg-white">
              <span
                className={`truncate ${
                  selectedCouponCode ? "font-medium text-neutral-black" : "text-neutral-4"
                }`}
              >
                {selectedCouponCode
                  ? couponOptions.find((c) => c.code === selectedCouponCode)?.label
                  : "Chọn mã giảm giá..."}
              </span>
              <FaAngleDown className="shrink-0 text-neutral-4" />
            </Listbox.Button>

            <Listbox.Options className="absolute z-20 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-neutral-7 bg-white p-1 shadow-xl outline-none ring-1 ring-black/5">
              <Listbox.Option value="" className="cursor-pointer">
                <div className="rounded-lg px-3 py-2.5 text-sm text-neutral-3 data-focus:bg-neutral-9">
                  Không áp dụng
                </div>
              </Listbox.Option>
              {couponOptions.map((coupon) => (
                <Listbox.Option key={coupon.code} value={coupon.code} className="cursor-pointer">
                  <div className="rounded-lg px-3 py-2.5 text-sm text-neutral-1 data-focus:bg-neutral-9">
                    {coupon.label}
                  </div>
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </div>
        </Listbox>
        {couponOptions.length === 0 ? (
          <p className="mt-2 text-xs text-neutral-4">Hiện chưa có mã giảm giá khả dụng.</p>
        ) : null}
        {selectedCoupon && !isCouponEligible && selectedCoupon.minOrderValue ? (
          <p className="price-nums mt-2 text-xs font-medium text-primary-1">
            Cần đơn tối thiểu {formatCurrency(selectedCoupon.minOrderValue)} để dùng mã này.
          </p>
        ) : null}
      </div>

      {/* Pricing Breakdown */}
      <div className="space-y-3 border-b border-neutral-8 pb-4 text-sm text-neutral-2">
        <div className="flex items-center justify-between">
          <span className="text-neutral-4">Tạm tính</span>
          <span className="price-nums font-semibold text-neutral-1">
            {formatCurrency(totalPrice)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-neutral-4">Phí vận chuyển</span>
          <span className="price-nums font-semibold text-neutral-1">
            {shippingFee === 0 ? "Miễn phí" : formatCurrency(shippingFee)}
          </span>
        </div>
        {discountValue > 0 ? (
          <div className="flex items-center justify-between">
            <span className="text-neutral-4">
              Giảm giá {appliedCouponCode ? `(${appliedCouponCode})` : ""}
            </span>
            <span className="price-nums font-semibold text-primary-1">
              -{formatCurrency(discountValue)}
            </span>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex items-baseline justify-between">
        <span className="text-sm font-semibold text-neutral-1">Tổng cộng</span>
        <span className="price-nums text-xl font-bold text-primary-1">
          {formatCurrency(finalGrandTotal)}
        </span>
      </div>

      <button
        type="button"
        onClick={handlePlaceOrder}
        disabled={!canGoToShipping}
        className="mt-5 w-full rounded-xl bg-primary-1 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-2 disabled:cursor-not-allowed disabled:bg-neutral-6"
      >
        Tiến hành đặt hàng →
      </button>

      <Link
        href="/category"
        className="mt-3 block w-full rounded-xl border border-neutral-7 py-2.5 text-center text-xs font-semibold text-neutral-2 transition-colors hover:bg-neutral-9"
      >
        Tiếp tục mua sắm
      </Link>
    </aside>
  );
}
