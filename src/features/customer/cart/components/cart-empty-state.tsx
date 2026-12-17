import Link from "next/link";
import { IoBagOutline } from "react-icons/io5";

export default function CartEmptyState() {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-neutral-7 bg-neutral-9/50 px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-neutral-4 shadow-xs ring-1 ring-neutral-7">
        <IoBagOutline size={28} />
      </div>
      <h2 className="mt-4 text-lg font-bold text-neutral-black">
        Giỏ hàng của bạn đang trống
      </h2>
      <p className="mt-1.5 max-w-sm text-sm text-neutral-4">
        Khám phá các sản phẩm thức ăn, pate và phụ kiện chính hãng dành cho thú cưng của bạn.
      </p>
      <Link
        href="/category"
        className="mt-6 inline-flex items-center rounded-xl bg-primary-1 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-2"
      >
        Khám phá sản phẩm
      </Link>
    </div>
  );
}
