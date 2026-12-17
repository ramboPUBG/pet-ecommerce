import Link from "next/link";
import { FaTruck } from "react-icons/fa";
import { IoCardOutline, IoCartOutline, IoCheckmarkOutline } from "react-icons/io5";

type CartStep = 1 | 2 | 3;

interface CartProgressProps {
  currentStep?: CartStep;
}

const getStepClasses = (status: "active" | "completed" | "inactive") => {
  if (status === "completed") {
    return {
      circle: "bg-neutral-black text-white border-neutral-black",
      text: "text-neutral-1 font-semibold",
    };
  }
  if (status === "active") {
    return {
      circle: "bg-primary-1 text-white border-primary-1 ring-4 ring-primary-6",
      text: "text-neutral-black font-bold",
    };
  }
  return {
    circle: "bg-white text-neutral-4 border-neutral-7",
    text: "text-neutral-4 font-medium",
  };
};

export default function CartProgress({ currentStep = 1 }: CartProgressProps) {
  const cartStatus = currentStep === 1 ? "active" : "completed";
  const shippingStatus =
    currentStep === 2 ? "active" : currentStep > 2 ? "completed" : "inactive";
  const paymentStatus = currentStep === 3 ? "active" : "inactive";

  const cart = getStepClasses(cartStatus);
  const shipping = getStepClasses(shippingStatus);
  const payment = getStepClasses(paymentStatus);
  const canNavigateToPayment = currentStep >= 3;

  return (
    <nav aria-label="Tiến trình đặt hàng" className="mx-auto mb-8 max-w-2xl pt-2">
      <div className="grid grid-cols-3">
        {/* Step 1: Cart */}
        <div className="relative flex flex-col items-center">
          <Link
            href="/cart"
            aria-current={currentStep === 1 ? "step" : undefined}
            className="z-10 flex flex-col items-center gap-2"
          >
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all ${cart.circle}`}
            >
              {cartStatus === "completed" ? (
                <IoCheckmarkOutline size={18} />
              ) : (
                <IoCartOutline size={18} />
              )}
            </span>
            <span className={`text-xs sm:text-sm ${cart.text}`}>Giỏ hàng</span>
          </Link>
          <div
            className={`pointer-events-none absolute left-[calc(50%+24px)] top-5 h-0.5 w-[calc(100%-48px)] transition-colors ${
              currentStep >= 2 ? "bg-neutral-black" : "bg-neutral-7"
            }`}
          />
        </div>

        {/* Step 2: Shipping */}
        <div className="relative flex flex-col items-center">
          <Link
            href="/cart/shipping"
            aria-current={currentStep === 2 ? "step" : undefined}
            className="z-10 flex flex-col items-center gap-2"
          >
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all ${shipping.circle}`}
            >
              {shippingStatus === "completed" ? (
                <IoCheckmarkOutline size={18} />
              ) : (
                <FaTruck size={15} />
              )}
            </span>
            <span className={`text-xs sm:text-sm ${shipping.text}`}>Giao hàng</span>
          </Link>
          <div
            className={`pointer-events-none absolute left-[calc(50%+24px)] top-5 h-0.5 w-[calc(100%-48px)] transition-colors ${
              currentStep >= 3 ? "bg-neutral-black" : "bg-neutral-7"
            }`}
          />
        </div>

        {/* Step 3: Payment */}
        <div className="relative flex flex-col items-center">
          {canNavigateToPayment ? (
            <Link
              href="/cart/payment"
              aria-current={currentStep === 3 ? "step" : undefined}
              className="z-10 flex flex-col items-center gap-2"
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all ${payment.circle}`}
              >
                <IoCardOutline size={18} />
              </span>
              <span className={`text-xs sm:text-sm ${payment.text}`}>Thanh toán</span>
            </Link>
          ) : (
            <div
              aria-disabled="true"
              className="z-10 flex cursor-not-allowed flex-col items-center gap-2"
              title="Vui lòng hoàn tất bước giao hàng để tiếp tục"
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all ${payment.circle}`}
              >
                <IoCardOutline size={18} />
              </span>
              <span className={`text-xs sm:text-sm ${payment.text}`}>Thanh toán</span>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
