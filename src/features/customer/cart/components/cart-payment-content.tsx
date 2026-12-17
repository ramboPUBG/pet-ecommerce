"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IoCheckmarkOutline, IoCopyOutline, IoLockClosedOutline } from "react-icons/io5";
import {
  createOrderFromOpenCart,
  createVnpayPayment,
} from "@/features/customer/cart/servers";
import { useToast } from "@/hooks";
import { useCartStore, useCheckoutStore } from "@/store";
import { buildCheckoutPricingPayload } from "@/features/customer/cart/checkout-storage";
import { buildVietQRImageUrl, getVietQRConfig } from "@/integrations/vietqr";

const formatCurrency = (value: number) => `${value.toLocaleString("vi-VN")}₫`;

const paymentMethods = [
  {
    id: "cod",
    label: "Thanh toán khi nhận hàng (COD)",
    description: "Thanh toán tiền mặt trực tiếp cho nhân viên giao hàng.",
    image: "/payment/cod.svg",
    imageAlt: "COD",
  },
  {
    id: "vietqr",
    label: "Chuyển khoản nhanh VietQR",
    description: "Quét mã QR ngân hàng, điền sẵn số tiền và nội dung chuyển khoản.",
    image: "/payment/VietQR_Logo.svg.png",
    imageAlt: "VietQR chuyển khoản",
  },
  {
    id: "momo",
    label: "Ví điện tử MoMo",
    description: "Thanh toán nhanh chóng và tiện lợi qua ví MoMo.",
    image: "/payment/MoMo_Logo_App.svg",
    imageAlt: "Ví MoMo",
  },
  {
    id: "vnpay",
    label: "Cổng thanh toán VNPAY",
    description: "Thẻ ATM nội địa, thẻ quốc tế Visa/Mastercard hoặc VNPAY-QR.",
    image: "/payment/vnpay.svg",
    imageAlt: "Cổng VNPAY",
  },
] as const;

type PaymentMethod = (typeof paymentMethods)[number]["id"];

export default function CartPaymentContent() {
  const router = useRouter();
  const { showSuccess, showWarning } = useToast();
  const vietQRConfig = useMemo(() => getVietQRConfig(), []);
  const clearCart = useCartStore((state) => state.clearCart);
  const shippingData = useCheckoutStore((state) => state.shippingData);
  const pricingSummary = useCheckoutStore((state) => state.pricing);
  const clearCheckout = useCheckoutStore((state) => state.clearCheckout);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const checkoutSummary = useMemo(() => {
    const subtotal =
      typeof shippingData?.subtotal === "number"
        ? shippingData.subtotal
        : pricingSummary.subtotal;
    const shippingFee =
      typeof shippingData?.shippingFee === "number"
        ? shippingData.shippingFee
        : pricingSummary.shippingFee;
    const couponDiscount =
      typeof shippingData?.couponDiscount === "number"
        ? shippingData.couponDiscount
        : pricingSummary.couponDiscount;
    const couponCode =
      shippingData?.couponCode?.trim() ||
      shippingData?.coupon?.trim() ||
      pricingSummary.couponCode;

    return buildCheckoutPricingPayload({
      subtotal,
      shippingFee,
      couponCode,
      couponDiscount,
    });
  }, [pricingSummary, shippingData]);

  const subtotal = checkoutSummary.subtotal;
  const shippingFee = checkoutSummary.shippingFee;
  const discountValue = checkoutSummary.couponDiscount;
  const couponCode = checkoutSummary.couponCode;
  const grandTotal = checkoutSummary.grandTotal;

  const addressSummary = useMemo(() => {
    if (!shippingData) {
      return "";
    }
    return shippingData.arrivalAddress;
  }, [shippingData]);

  const transferContent = useMemo(() => {
    if (!shippingData) {
      return vietQRConfig.transferPrefix;
    }
    const phoneTail =
      shippingData.arrivalPhone.replace(/\D/g, "").slice(-4) || "0000";
    return `${vietQRConfig.transferPrefix} ${phoneTail}`;
  }, [shippingData, vietQRConfig.transferPrefix]);

  const vietQRImageUrl = useMemo(
    () =>
      buildVietQRImageUrl({
        bankId: vietQRConfig.bankId,
        accountNo: vietQRConfig.accountNo,
        accountName: vietQRConfig.accountName,
        template: vietQRConfig.template,
        amount: grandTotal,
        addInfo: transferContent,
      }),
    [
      grandTotal,
      transferContent,
      vietQRConfig.accountName,
      vietQRConfig.accountNo,
      vietQRConfig.bankId,
      vietQRConfig.template,
    ],
  );

  const canPlaceOrder =
    Boolean(shippingData) &&
    grandTotal > 0 &&
    !isSubmitting &&
    (paymentMethod !== "vietqr" || vietQRConfig.isConfigured);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      showWarning("Không thể sao chép. Vui lòng sao chép thủ công.");
    }
  };

  const handlePlaceOrder = async () => {
    if (!shippingData) {
      showWarning("Thiếu thông tin giao hàng");
      return;
    }

    if (grandTotal <= 0) {
      showWarning("Giỏ hàng đang trống");
      return;
    }

    if (paymentMethod === "vietqr" && !vietQRConfig.isConfigured) {
      showWarning("VietQR chưa được cấu hình. Vui lòng liên hệ quản trị viên.");
      return;
    }

    const appliedCouponCode =
      shippingData.couponCode?.trim() ||
      shippingData.coupon?.trim() ||
      couponCode;

    const payload = {
      ...shippingData,
      status: "pending",
      paymentMethod,
      coupon: appliedCouponCode,
      couponCode: appliedCouponCode,
      couponDiscount: discountValue,
      subtotal,
      shippingFee,
      grandTotal,
    };

    setIsSubmitting(true);

    try {
      const result = await createOrderFromOpenCart(payload);

      if (!result.success) {
        showWarning(result.message || "Không thể tạo đơn hàng");
        return;
      }

      if (paymentMethod === "vnpay") {
        const orderId = result.data?.orderId?.trim();

        clearCart();
        clearCheckout();

        if (!orderId) {
          showWarning("Đã tạo đơn hàng nhưng thiếu mã đơn để khởi tạo VNPAY.");
          return;
        }
        const paymentResult = await createVnpayPayment({
          orderId,
          amount: grandTotal,
        });

        if (!paymentResult.success || !paymentResult.data?.paymentUrl) {
          showWarning(
            paymentResult.message || "Không tạo được liên kết thanh toán VNPAY",
          );
          return;
        }

        showSuccess("Đang chuyển đến cổng thanh toán VNPAY...");
        window.location.assign(paymentResult.data.paymentUrl);
        return;
      }

      clearCart();
      clearCheckout();
      if (paymentMethod === "vietqr") {
        showSuccess(
          "Đã tạo đơn hàng. Vui lòng hoàn tất chuyển khoản qua VietQR.",
        );
      } else {
        showSuccess(
          "Đã tạo đơn hàng thành công. Vui lòng chờ nhân viên giao hàng liên hệ xác nhận.",
        );
      }
      router.push("/userinfo");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
      <div className="space-y-6">
        {/* Shipping Information Summary Card */}
        <div className="rounded-2xl border border-neutral-7 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-8 pb-4">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-neutral-black">
                Thông tin giao hàng
              </h2>
              {shippingData ? (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Đã xác nhận
                </span>
              ) : null}
            </div>
            <Link
              href="/cart/shipping"
              className="text-xs font-semibold text-primary-1 transition-colors hover:underline"
            >
              Thay đổi
            </Link>
          </div>

          {shippingData ? (
            <>
              <div className="mt-4 grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-4">
                    Người nhận
                  </p>
                  <p className="font-semibold text-neutral-black">
                    {shippingData.arrivalName}
                  </p>
                  <p className="price-nums text-neutral-3">
                    {shippingData.arrivalPhone}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-4">
                    Địa chỉ nhận hàng
                  </p>
                  <p className="leading-relaxed text-neutral-2">{addressSummary}</p>
                </div>
              </div>
              {shippingData.note ? (
                <div className="mt-4 rounded-xl border border-neutral-8 bg-neutral-9/70 px-4 py-3 text-xs text-neutral-3">
                  <span className="font-semibold text-neutral-1">Ghi chú:</span>{" "}
                  {shippingData.note}
                </div>
              ) : null}
            </>
          ) : (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-neutral-7 bg-neutral-9/50 p-4 text-sm text-neutral-3">
              <span>Chưa có thông tin giao hàng. Vui lòng hoàn tất bước giao hàng trước.</span>
              <Link
                href="/cart/shipping"
                className="rounded-lg bg-primary-1 px-4 py-2 text-xs font-semibold text-white hover:bg-primary-2"
              >
                Nhập địa chỉ
              </Link>
            </div>
          )}
        </div>

        {/* Payment Method Selector Card */}
        <div className="rounded-2xl border border-neutral-7 bg-white p-5 sm:p-6">
          <h2 className="mb-4 text-base font-bold text-neutral-black">
            Phương thức thanh toán
          </h2>

          <div className="space-y-2.5">
            {paymentMethods.map((method) => {
              const isSelected = paymentMethod === method.id;
              return (
                <label
                  key={method.id}
                  className={`flex cursor-pointer items-center gap-3.5 rounded-xl border p-4 transition-all ${
                    isSelected
                      ? "border-primary-1 bg-primary-6/40 ring-1 ring-primary-1/20"
                      : "border-neutral-7 bg-white hover:border-neutral-5"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value={method.id}
                    checked={isSelected}
                    onChange={() => setPaymentMethod(method.id)}
                    className="h-4 w-4 shrink-0 accent-primary-1"
                  />
                  <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg border border-neutral-8 bg-white p-1.5">
                    <Image
                      src={method.image}
                      alt={method.imageAlt}
                      width={40}
                      height={28}
                      className="h-6 w-auto object-contain"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-neutral-black">
                      {method.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-neutral-4">
                      {method.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>

          {/* VietQR Transfer Panel */}
          {paymentMethod === "vietqr" ? (
            <div className="mt-5 rounded-2xl border border-neutral-7 bg-neutral-9/70 p-4 sm:p-5">
              <h3 className="text-sm font-bold text-neutral-black">
                Thông tin chuyển khoản VietQR
              </h3>

              {vietQRConfig.isConfigured ? (
                <div className="mt-4 grid items-start gap-5 md:grid-cols-[240px_1fr]">
                  <div className="mx-auto w-full max-w-60 overflow-hidden rounded-xl border border-neutral-7 bg-white p-2.5 shadow-2xs">
                    {vietQRImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={vietQRImageUrl}
                        alt="VietQR chuyển khoản"
                        className="h-auto w-full rounded-lg"
                      />
                    ) : (
                      <div className="flex h-52 items-center justify-center text-center text-sm text-neutral-4">
                        Không thể tạo mã QR
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="divide-y divide-neutral-8 overflow-hidden rounded-xl border border-neutral-7 bg-white">
                      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                        <span className="text-xs text-neutral-4">Ngân hàng</span>
                        <span className="font-semibold text-neutral-1">
                          {vietQRConfig.bankName || vietQRConfig.bankId}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                        <span className="text-xs text-neutral-4">Số tài khoản</span>
                        <div className="flex items-center gap-2">
                          <span className="price-nums font-semibold text-neutral-black">
                            {vietQRConfig.accountNo}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy("accountNo", vietQRConfig.accountNo)}
                            className="inline-flex items-center gap-1 rounded-md border border-neutral-7 px-2 py-0.5 text-[11px] font-medium text-neutral-2 transition hover:bg-neutral-9"
                          >
                            {copiedKey === "accountNo" ? (
                              <>
                                <IoCheckmarkOutline size={12} className="text-emerald-600" />
                                Đã chép
                              </>
                            ) : (
                              <>
                                <IoCopyOutline size={12} />
                                Chép
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                        <span className="text-xs text-neutral-4">Chủ tài khoản</span>
                        <span className="font-semibold text-neutral-1">
                          {vietQRConfig.accountName || "--"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                        <span className="text-xs text-neutral-4">Số tiền</span>
                        <div className="flex items-center gap-2">
                          <span className="price-nums font-bold text-primary-1">
                            {formatCurrency(grandTotal)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy("amount", String(grandTotal))}
                            className="inline-flex items-center gap-1 rounded-md border border-neutral-7 px-2 py-0.5 text-[11px] font-medium text-neutral-2 transition hover:bg-neutral-9"
                          >
                            {copiedKey === "amount" ? (
                              <>
                                <IoCheckmarkOutline size={12} className="text-emerald-600" />
                                Đã chép
                              </>
                            ) : (
                              <>
                                <IoCopyOutline size={12} />
                                Chép
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                        <span className="text-xs text-neutral-4">Nội dung CK</span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-neutral-black">
                            {transferContent}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy("content", transferContent)}
                            className="inline-flex items-center gap-1 rounded-md border border-neutral-7 px-2 py-0.5 text-[11px] font-medium text-neutral-2 transition hover:bg-neutral-9"
                          >
                            {copiedKey === "content" ? (
                              <>
                                <IoCheckmarkOutline size={12} className="text-emerald-600" />
                                Đã chép
                              </>
                            ) : (
                              <>
                                <IoCopyOutline size={12} />
                                Chép
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <p className="rounded-xl border border-dashed border-neutral-6 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-neutral-3">
                      Vui lòng chuyển đúng số tiền và nội dung chuyển khoản để hệ thống xác nhận đơn hàng nhanh nhất.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-amber-300 bg-amber-50 px-3.5 py-3 text-xs text-amber-800">
                  Chưa cấu hình VietQR. Vui lòng thêm biến môi trường:
                  <span className="mt-1 block font-semibold">
                    NEXT_PUBLIC_VIETQR_BANK_ID, NEXT_PUBLIC_VIETQR_ACCOUNT_NO,
                    NEXT_PUBLIC_VIETQR_ACCOUNT_NAME
                  </span>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Sticky Payment Summary Sidebar */}
      <aside className="h-fit rounded-2xl border border-neutral-7 bg-white p-5 sm:p-6 lg:sticky lg:top-36">
        <h2 className="mb-4 text-base font-bold text-neutral-black">
          Tóm tắt thanh toán
        </h2>

        <div className="space-y-3 border-b border-neutral-8 pb-4 text-sm text-neutral-2">
          <div className="flex items-center justify-between">
            <span className="text-neutral-4">Tạm tính</span>
            <span className="price-nums font-semibold text-neutral-1">
              {formatCurrency(subtotal)}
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
                Giảm giá {couponCode ? `(${couponCode})` : ""}
              </span>
              <span className="price-nums font-semibold text-primary-1">
                -{formatCurrency(discountValue)}
              </span>
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <span className="text-sm font-semibold text-neutral-1">Tổng thanh toán</span>
          <span className="price-nums text-xl font-bold text-primary-1">
            {formatCurrency(grandTotal)}
          </span>
        </div>

        <button
          type="button"
          onClick={handlePlaceOrder}
          disabled={!canPlaceOrder}
          className="mt-5 w-full rounded-xl bg-primary-1 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-2 disabled:cursor-not-allowed disabled:bg-neutral-6"
        >
          {isSubmitting ? "Đang xử lý đơn hàng..." : "Xác nhận đặt hàng"}
        </button>

        <div className="mt-3.5 flex items-center justify-center gap-1.5 text-xs text-neutral-4">
          <IoLockClosedOutline size={14} />
          <span>Thanh toán an toàn & bảo mật thông tin</span>
        </div>
      </aside>
    </div>
  );
}
