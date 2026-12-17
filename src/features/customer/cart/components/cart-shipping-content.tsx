"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Input,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Textarea,
} from "@headlessui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import {
  buildCheckoutPricingPayload,
  type CheckoutOrderPayload,
} from "@/features/customer/cart/checkout-storage";
import { useToast } from "@/hooks";
import { useCartStore, useCheckoutStore } from "@/store";
import { getProvinces, getWardsByProvinceId } from "../../userinfo/servers";
import { LocationOption } from "../../userinfo/servers/location";
import { UserAddress } from "@/types/address";
import { FaAngleDown } from "react-icons/fa";

const formatCurrency = (value: number) => `${value.toLocaleString("vi-VN")}₫`;

interface CartShippingContentProps {
  initialSavedAddresses: UserAddress[];
}

type ShippingFormValues = {
  savedAddress: string;
  fullName: string;
  phone: string;
  provinceName: string;
  wardName: string;
  address: string;
  note: string;
};

export default function CartShippingContent({
  initialSavedAddresses,
}: CartShippingContentProps) {
  const router = useRouter();
  const { showWarning } = useToast();
  const totalPrice = useCartStore((state) => state.totalPrice);
  const pricingSummary = useCheckoutStore((state) => state.pricing);
  const setCheckoutShippingData = useCheckoutStore(
    (state) => state.setShippingData,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedAddresses] = useState<UserAddress[]>(initialSavedAddresses);
  const [provinces, setProvinces] = useState<LocationOption[]>([]);
  const [wards, setWards] = useState<LocationOption[]>([]);
  const [provinceQuery, setProvinceQuery] = useState("");
  const [wardQuery, setWardQuery] = useState("");
  const [selectedProvinceId, setSelectedProvinceId] = useState("");
  const [isLoadingProvinces, setIsLoadingProvinces] = useState(false);
  const [isLoadingWards, setIsLoadingWards] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ShippingFormValues>({
    defaultValues: {
      savedAddress: "",
      fullName: "",
      phone: "",
      provinceName: "",
      wardName: "",
      address: "",
      note: "",
    },
  });

  const applySavedAddress = (selectedAddress: UserAddress) => {
    const provinceId =
      provinces.find((province) => province.name === selectedAddress.province)
        ?.id || "";

    setValue("savedAddress", selectedAddress._id);
    setValue("fullName", selectedAddress.fullName, { shouldValidate: true });
    setValue("phone", selectedAddress.phone, { shouldValidate: true });
    setValue("provinceName", selectedAddress.province, { shouldValidate: true });
    setValue("wardName", selectedAddress.ward, { shouldValidate: true });
    setValue("address", selectedAddress.address, { shouldValidate: true });

    setSelectedProvinceId(provinceId);
  };

  const handleSavedAddressChange = (addressId: string) => {
    const selectedAddress = savedAddresses.find(
      (address) => address._id === addressId,
    );
    if (!selectedAddress) {
      setValue("savedAddress", "");
      return;
    }

    applySavedAddress(selectedAddress);
  };

  useEffect(() => {
    let isMounted = true;

    const fetchProvinces = async () => {
      setIsLoadingProvinces(true);
      try {
        const data = await getProvinces();
        if (isMounted) {
          setProvinces(data);
        }
      } catch {
        if (isMounted) {
          setProvinces([]);
        }
      } finally {
        if (isMounted) {
          setIsLoadingProvinces(false);
        }
      }
    };

    void fetchProvinces();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    if (!selectedProvinceId) {
      setWards([]);
      return () => {
        isMounted = false;
      };
    }

    const fetchWards = async () => {
      setIsLoadingWards(true);
      try {
        const data = await getWardsByProvinceId(selectedProvinceId);
        if (isMounted) {
          setWards(data);
        }
      } catch {
        if (isMounted) {
          setWards([]);
        }
      } finally {
        if (isMounted) {
          setIsLoadingWards(false);
        }
      }
    };

    void fetchWards();

    return () => {
      isMounted = false;
    };
  }, [selectedProvinceId]);

  const checkoutSummary = useMemo(
    () =>
      buildCheckoutPricingPayload({
        subtotal: totalPrice,
        shippingFee: pricingSummary.shippingFee,
        couponCode: pricingSummary.couponCode,
        couponDiscount: pricingSummary.couponDiscount,
      }),
    [
      pricingSummary.couponCode,
      pricingSummary.couponDiscount,
      pricingSummary.shippingFee,
      totalPrice,
    ],
  );

  const handleProvinceChange = (provinceId: string) => {
    setSelectedProvinceId(provinceId);
    setProvinceQuery("");
    setWardQuery("");
  };

  const handleWardChange = () => {
    setWardQuery("");
  };

  const shippingFee = checkoutSummary.shippingFee;
  const discountValue = checkoutSummary.couponDiscount;
  const couponCode = checkoutSummary.couponCode;
  const subtotal = checkoutSummary.subtotal;
  const grandTotal = checkoutSummary.grandTotal;

  const canCheckout = grandTotal > 0 && !isSubmitting;

  const onSubmit = (values: ShippingFormValues) => {
    if (grandTotal <= 0) {
      showWarning("Giỏ hàng đang trống");
      return;
    }

    const payload: CheckoutOrderPayload = {
      arrivalName: values.fullName.trim(),
      arrivalPhone: values.phone.trim(),
      arrivalAddress: `${values.address.trim()}, ${values.wardName.trim()}, ${values.provinceName.trim()}`,
      note: values.note.trim() || undefined,
      coupon: couponCode,
      couponCode,
      couponDiscount: discountValue,
      subtotal,
      shippingFee,
      grandTotal,
    };

    setIsSubmitting(true);
    setCheckoutShippingData(payload);
    router.push("/cart/payment");
    setIsSubmitting(false);
  };

  const inputBaseClass =
    "w-full rounded-xl border border-neutral-7 bg-white px-4 py-3 text-sm text-neutral-1 placeholder:text-neutral-4 outline-none transition-colors focus:border-neutral-4";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px] lg:gap-8"
    >
      <div className="space-y-6">
        {/* Saved Addresses Card */}
        <div className="rounded-2xl border border-neutral-7 bg-white p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-neutral-black">
                Thông tin người nhận
              </h2>
              <p className="mt-0.5 text-xs text-neutral-4">
                Chọn địa chỉ đã lưu hoặc nhập thông tin giao hàng mới bên dưới.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.sessionStorage.setItem("userinfo:targetTab", "address");
                }
                router.push("/userinfo");
              }}
              className="rounded-lg border border-neutral-7 px-3 py-1.5 text-xs font-semibold text-neutral-2 transition-colors hover:border-neutral-4 hover:bg-neutral-9"
            >
              + Quản lý sổ địa chỉ
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-3">
                Địa chỉ đã lưu
              </label>
              <Controller
                name="savedAddress"
                control={control}
                render={({ field }) => (
                  <Listbox
                    value={field.value}
                    onChange={(val) => {
                      field.onChange(val);
                      handleSavedAddressChange(val);
                    }}
                  >
                    <div className="relative">
                      <ListboxButton className="flex w-full items-center justify-between rounded-xl border border-neutral-7 bg-neutral-9/60 px-4 py-3 text-left text-sm outline-none transition-colors data-focus:border-neutral-4 data-focus:bg-white">
                        <span
                          className={
                            field.value
                              ? "font-medium text-neutral-black"
                              : "text-neutral-4"
                          }
                        >
                          {field.value
                            ? savedAddresses.find(
                                (address) => address._id === field.value,
                              )?.fullName || "Chọn địa chỉ đã lưu"
                            : "Chọn nhanh từ sổ địa chỉ"}
                        </span>
                        <FaAngleDown className="text-neutral-4" />
                      </ListboxButton>
                      <ListboxOptions className="absolute z-20 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-neutral-7 bg-white p-1 shadow-xl outline-none ring-1 ring-black/5">
                        {savedAddresses.length === 0 ? (
                          <div className="px-3 py-3 text-sm text-neutral-4">
                            Chưa có địa chỉ đã lưu
                          </div>
                        ) : (
                          savedAddresses.map((address) => (
                            <ListboxOption
                              key={address._id}
                              value={address._id}
                              className="cursor-pointer rounded-lg px-3 py-2.5 text-neutral-1 data-focus:bg-neutral-9"
                            >
                              <div className="text-sm font-semibold">
                                {address.fullName} · {address.phone}
                              </div>
                              <div className="mt-0.5 text-xs text-neutral-4">
                                {address.address}, {address.ward}, {address.province}
                              </div>
                            </ListboxOption>
                          ))
                        )}
                      </ListboxOptions>
                    </div>
                  </Listbox>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-3">
                  Họ tên người nhận <span className="text-primary-1">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="Nguyễn Văn A"
                  {...register("fullName", {
                    required: "Vui lòng nhập họ tên người nhận",
                  })}
                  className={inputBaseClass}
                />
                {errors.fullName ? (
                  <span className="mt-1 block px-1 text-xs text-primary-1">
                    {errors.fullName.message}
                  </span>
                ) : null}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-3">
                  Số điện thoại <span className="text-primary-1">*</span>
                </label>
                <Input
                  type="tel"
                  placeholder="0909xxxxxx"
                  {...register("phone", {
                    required: "Vui lòng nhập số điện thoại người nhận",
                    pattern: {
                      value: /^[0-9]{10}$/,
                      message: "Số điện thoại phải gồm 10 chữ số",
                    },
                  })}
                  className={`price-nums ${inputBaseClass}`}
                />
                {errors.phone ? (
                  <span className="mt-1 block px-1 text-xs text-primary-1">
                    {errors.phone.message}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Shipping Address Card */}
        <div className="rounded-2xl border border-neutral-7 bg-white p-5 sm:p-6">
          <h2 className="mb-4 text-base font-bold text-neutral-black">
            Địa chỉ giao hàng
          </h2>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-3">
                  Tỉnh / Thành phố <span className="text-primary-1">*</span>
                </label>
                <Controller
                  name="provinceName"
                  control={control}
                  rules={{ required: "Vui lòng chọn tỉnh/thành phố" }}
                  render={({ field }) => (
                    <Listbox
                      value={selectedProvinceId}
                      onChange={(provinceId) => {
                        handleProvinceChange(provinceId);
                        const name =
                          provinces.find((p) => p.id === provinceId)?.name || "";
                        field.onChange(name);
                        setValue("wardName", "", { shouldValidate: true });
                      }}
                      disabled={isLoadingProvinces}
                    >
                      <div className="relative">
                        <ListboxButton className="flex w-full items-center justify-between rounded-xl border border-neutral-7 bg-white px-4 py-3 text-left text-sm outline-none transition-colors data-focus:border-neutral-4 disabled:cursor-not-allowed disabled:bg-neutral-8">
                          <span
                            className={
                              selectedProvinceId ? "text-neutral-1" : "text-neutral-4"
                            }
                          >
                            {selectedProvinceId
                              ? provinces.find(
                                  (province) => province.id === selectedProvinceId,
                                )?.name
                              : isLoadingProvinces
                                ? "Đang tải tỉnh/thành phố..."
                                : "Chọn tỉnh/thành phố"}
                          </span>
                          <FaAngleDown className="text-neutral-4" />
                        </ListboxButton>
                        <ListboxOptions className="absolute z-20 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-neutral-7 bg-white p-1 shadow-xl outline-none ring-1 ring-black/5">
                          <div className="p-2">
                            <input
                              value={provinceQuery}
                              onChange={(e) => setProvinceQuery(e.target.value)}
                              placeholder="Tìm tỉnh/thành phố..."
                              className="w-full rounded-lg border border-neutral-7 px-3 py-2 text-xs outline-none focus:border-neutral-4"
                            />
                          </div>

                          {provinces.length === 0 ? (
                            <div className="px-3 py-3 text-sm text-neutral-4">
                              {isLoadingProvinces
                                ? "Đang tải tỉnh/thành phố..."
                                : "Không có dữ liệu"}
                            </div>
                          ) : (
                            provinces
                              .filter((p) =>
                                p.name
                                  .toLowerCase()
                                  .includes(provinceQuery.toLowerCase()),
                              )
                              .map((province) => (
                                <ListboxOption
                                  key={province.id}
                                  value={province.id}
                                  className="cursor-pointer rounded-lg px-3 py-2.5 text-sm text-neutral-1 data-focus:bg-neutral-9"
                                >
                                  {province.name}
                                </ListboxOption>
                              ))
                          )}
                        </ListboxOptions>
                      </div>
                    </Listbox>
                  )}
                />
                {errors.provinceName ? (
                  <span className="mt-1 block px-1 text-xs text-primary-1">
                    {errors.provinceName.message}
                  </span>
                ) : null}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-3">
                  Phường / Xã <span className="text-primary-1">*</span>
                </label>
                <Controller
                  name="wardName"
                  control={control}
                  rules={{ required: "Vui lòng chọn phường/xã" }}
                  render={({ field }) => {
                    const selectedWardId =
                      wards.find((ward) => ward.name === field.value)?.id ?? "";
                    return (
                      <Listbox
                        value={selectedWardId}
                        onChange={(wardId) => {
                          handleWardChange();
                          const name =
                            wards.find((w) => w.id === wardId)?.name || "";
                          field.onChange(name);
                        }}
                        disabled={!selectedProvinceId || isLoadingWards}
                      >
                        <div className="relative">
                          <ListboxButton className="flex w-full items-center justify-between rounded-xl border border-neutral-7 bg-white px-4 py-3 text-left text-sm outline-none transition-colors data-focus:border-neutral-4 disabled:cursor-not-allowed disabled:bg-neutral-8">
                            <span
                              className={
                                field.value ? "text-neutral-1" : "text-neutral-4"
                              }
                            >
                              {field.value
                                ? field.value
                                : !selectedProvinceId
                                  ? "Chọn tỉnh/thành trước"
                                  : isLoadingWards
                                    ? "Đang tải phường/xã..."
                                    : "Chọn phường/xã"}
                            </span>
                            <FaAngleDown className="text-neutral-4" />
                          </ListboxButton>
                          <ListboxOptions className="absolute z-20 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-neutral-7 bg-white p-1 shadow-xl outline-none ring-1 ring-black/5">
                            <div className="p-2">
                              <input
                                value={wardQuery}
                                onChange={(e) => setWardQuery(e.target.value)}
                                placeholder="Tìm phường/xã..."
                                className="w-full rounded-lg border border-neutral-7 px-3 py-2 text-xs outline-none focus:border-neutral-4"
                              />
                            </div>

                            {!selectedProvinceId ? (
                              <div className="px-3 py-3 text-sm text-neutral-4">
                                Vui lòng chọn tỉnh/thành phố trước
                              </div>
                            ) : wards.length === 0 ? (
                              <div className="px-3 py-3 text-sm text-neutral-4">
                                {isLoadingWards
                                  ? "Đang tải phường/xã..."
                                  : "Không có dữ liệu"}
                              </div>
                            ) : (
                              wards
                                .filter((w) =>
                                  w.name
                                    .toLowerCase()
                                    .includes(wardQuery.toLowerCase()),
                                )
                                .map((ward) => (
                                  <ListboxOption
                                    key={ward.id}
                                    value={ward.id}
                                    className="cursor-pointer rounded-lg px-3 py-2.5 text-sm text-neutral-1 data-focus:bg-neutral-9"
                                  >
                                    {ward.name}
                                  </ListboxOption>
                                ))
                            )}
                          </ListboxOptions>
                        </div>
                      </Listbox>
                    );
                  }}
                />
                {errors.wardName ? (
                  <span className="mt-1 block px-1 text-xs text-primary-1">
                    {errors.wardName.message}
                  </span>
                ) : null}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-3">
                Số nhà, tên đường <span className="text-primary-1">*</span>
              </label>
              <Input
                type="text"
                placeholder="Ví dụ: 475 Man Thiện, Chung cư..."
                {...register("address", {
                  required: "Vui lòng nhập địa chỉ cụ thể",
                })}
                className={inputBaseClass}
              />
              {errors.address ? (
                <span className="mt-1 block px-1 text-xs text-primary-1">
                  {errors.address.message}
                </span>
              ) : null}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-3">
                Ghi chú cho người giao hàng (tùy chọn)
              </label>
              <Textarea
                placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..."
                {...register("note")}
                className={`h-24 resize-none ${inputBaseClass}`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Order Summary Sidebar */}
      <aside className="h-fit rounded-2xl border border-neutral-7 bg-white p-5 sm:p-6 lg:sticky lg:top-36">
        <h2 className="mb-4 text-base font-bold text-neutral-black">
          Tóm tắt đơn hàng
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
          <span className="text-sm font-semibold text-neutral-1">Tổng cộng</span>
          <span className="price-nums text-xl font-bold text-primary-1">
            {formatCurrency(grandTotal)}
          </span>
        </div>

        <button
          type="submit"
          disabled={!canCheckout}
          className="mt-5 w-full rounded-xl bg-primary-1 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-2 disabled:cursor-not-allowed disabled:bg-neutral-6"
        >
          {isSubmitting ? "Đang xử lý..." : "Tiếp tục thanh toán →"}
        </button>

        <Link
          href="/cart"
          className="mt-3 block w-full rounded-xl border border-neutral-7 py-2.5 text-center text-xs font-semibold text-neutral-2 transition-colors hover:bg-neutral-9"
        >
          ← Quay lại giỏ hàng
        </Link>
      </aside>
    </form>
  );
}
