import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-10 px-4 py-16 text-center">
      <div className="mx-auto flex w-full max-w-lg flex-col items-center rounded-2xl border border-neutral-7 bg-white p-8 shadow-sm sm:p-10">
        <Link href="/" className="mb-6">
          <Image
            src="/logo.png"
            alt="Pet Spots Logo"
            width={120}
            height={80}
            className="h-auto w-28 object-contain"
            priority
          />
        </Link>

        <p className="text-6xl font-extrabold tracking-tight text-primary-1">404</p>
        <h1 className="mt-3 text-xl font-bold text-neutral-1 sm:text-2xl">
          Không tìm thấy trang bạn yêu cầu
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-4">
          Đường dẫn có thể đã bị thay đổi, xóa hoặc không tồn tại trên hệ thống Pet Spots.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-lg bg-primary-1 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-2"
          >
            Về trang chủ
          </Link>
          <Link
            href="/category"
            className="rounded-lg border border-primary-1 bg-white px-6 py-2.5 text-sm font-semibold text-primary-1 transition-colors hover:bg-primary-6"
          >
            Xem sản phẩm
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-neutral-20 bg-white px-5 py-2.5 text-sm font-medium text-neutral-2 transition-colors hover:border-primary-1 hover:text-primary-1"
          >
            Liên hệ hỗ trợ
          </Link>
        </div>
      </div>
    </main>
  );
}
