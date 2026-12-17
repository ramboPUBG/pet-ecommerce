import Link from "next/link";
import Image from "next/image";
import { FaFacebook, FaLinkedin, FaYoutube } from "react-icons/fa";

const paymentBadges = [
  { src: "/payment/cod.svg", alt: "COD" },
  { src: "/payment/VietQR_Logo.svg.png", alt: "VietQR" },
  { src: "/payment/MoMo_Logo_App.svg", alt: "MoMo" },
  { src: "/payment/vnpay.svg", alt: "VNPAY" },
];

export default function Footer() {
  return (
    <footer className="mt-auto w-full border-t border-neutral-7 bg-neutral-9 text-neutral-2">
      <div className="container mx-auto px-4 py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Company Info */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <Image
                src="/logo.png"
                alt="Pet Spots Logo"
                width={120}
                height={56}
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-neutral-4">
              Cửa hàng thức ăn, dinh dưỡng và phụ kiện chính hãng dành cho chó mèo. Giao nhanh, tận tâm và rõ nguồn gốc.
            </p>
            <div className="space-y-1 text-xs text-neutral-4">
              <p className="font-semibold text-neutral-2">
                Công Ty TNHH MTV Pet Spots Việt Nam
              </p>
              <p>475 Man Thiện, Thủ Đức, TP. Hồ Chí Minh</p>
              <p>MSDN: 328725</p>
            </div>
          </div>

          {/* Column 2: Chính sách mua hàng */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-neutral-black">
              Chính sách mua hàng
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-3">
              <li>
                <Link href="/purchase-policy" className="transition-colors hover:text-primary-1">
                  Mua hàng & Thanh toán
                </Link>
              </li>
              <li>
                <Link href="/delivery-policy" className="transition-colors hover:text-primary-1">
                  Chính sách giao nhận
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="transition-colors hover:text-primary-1">
                  Chính sách đổi trả
                </Link>
              </li>
              <li>
                <Link href="/customers" className="transition-colors hover:text-primary-1">
                  Tiếp nhận khiếu nại
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Thông tin & Điều khoản */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-neutral-black">
              Về Pet Spots
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-3">
              <li>
                <Link href="/about" className="transition-colors hover:text-primary-1">
                  Giới thiệu cửa hàng
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-primary-1">
                  Liên hệ hỗ trợ
                </Link>
              </li>
              <li>
                <Link href="/using-website" className="transition-colors hover:text-primary-1">
                  Điều khoản sử dụng
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="transition-colors hover:text-primary-1">
                  Chính sách bảo mật
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Hotline, Social & Payment */}
          <div className="space-y-5">
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-neutral-black">
                Hỗ trợ khách hàng
              </h3>
              <a
                href="tel:0909090909"
                className="price-nums inline-block text-xl font-bold text-neutral-black transition-colors hover:text-primary-1"
              >
                0909 090 909
              </a>
              <p className="mt-1 text-xs text-neutral-4">
                Hoạt động 08:00 – 21:00 (Thứ 2 – Chủ nhật)
              </p>
            </div>

            <div>
              <p className="mb-2.5 text-xs font-semibold text-neutral-3">
                Phương thức thanh toán
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {paymentBadges.map((badge) => (
                  <div
                    key={badge.alt}
                    className="flex h-8 items-center justify-center rounded-lg border border-neutral-7 bg-white px-2.5"
                    title={badge.alt}
                  >
                    <Image
                      src={badge.src}
                      alt={badge.alt}
                      width={48}
                      height={20}
                      className="h-4 w-auto object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Pet Spots"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-7 bg-white text-neutral-3 transition-colors hover:border-primary-1 hover:text-primary-1"
              >
                <FaFacebook size={16} />
              </a>
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Pet Spots"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-7 bg-white text-neutral-3 transition-colors hover:border-primary-1 hover:text-primary-1"
              >
                <FaLinkedin size={16} />
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube Pet Spots"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-7 bg-white text-neutral-3 transition-colors hover:border-primary-1 hover:text-primary-1"
              >
                <FaYoutube size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-neutral-7 pt-6 text-xs text-neutral-4 sm:flex-row">
          <p>© 2026 Pet Spots Việt Nam. Bảo lưu mọi quyền.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="transition-colors hover:text-neutral-black">
              Bảo mật
            </Link>
            <Link href="/using-website" className="transition-colors hover:text-neutral-black">
              Điều khoản
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
