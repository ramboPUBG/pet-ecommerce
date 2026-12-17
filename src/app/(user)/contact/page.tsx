import type { Metadata } from "next";
import Link from "next/link";
import { FiClock, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import ContactForm from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Liên hệ | PetSpots",
  description:
    "Liên hệ với đội ngũ chăm sóc khách hàng Pet Spots Việt Nam qua hotline, email hoặc biểu mẫu trực tuyến.",
};

const contactItems = [
  {
    icon: FiMapPin,
    label: "Địa chỉ cửa hàng",
    value: "475 Man Thiện, TP. Thủ Đức, TP. Hồ Chí Minh",
  },
  {
    icon: FiPhone,
    label: "Hotline đặt hàng & CSKH",
    value: "0909 090 909",
    href: "tel:0909090909",
  },
  {
    icon: FiMail,
    label: "Email hỗ trợ",
    value: "support@petspots.vn",
    href: "mailto:support@petspots.vn",
  },
  {
    icon: FiClock,
    label: "Giờ làm việc",
    value: "08:00 - 21:00 (Thứ 2 - Chủ nhật)",
  },
];

export default function ContactPage() {
  return (
    <div className="bg-white">
      <div className="border-b border-neutral-7 bg-neutral-10">
        <div className="container mx-auto px-4 py-4">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-neutral-4 sm:text-sm"
          >
            <Link href="/" className="transition-colors hover:text-primary-1">
              Trang chủ
            </Link>
            <span>/</span>
            <span className="font-medium text-neutral-1">Liên hệ</span>
          </nav>
        </div>
      </div>

      <section className="container mx-auto px-4 py-10 sm:py-14">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold text-neutral-1 sm:text-4xl">Liên hệ với Pet Spots</h1>
          <p className="mt-3 text-sm text-neutral-4 sm:text-base">
            Bạn cần tư vấn chọn thức ăn cho thú cưng, kiểm tra đơn hàng hay góp ý dịch vụ? Hãy để
            lại lời nhắn hoặc liên hệ trực tiếp với chúng tôi.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-2xl border border-neutral-7 bg-neutral-10 p-6">
              <h2 className="text-lg font-semibold text-neutral-1">Thông tin liên hệ</h2>
              <p className="mt-1 text-sm text-neutral-4">
                Công Ty TNHH MTV Pet Spots Việt Nam (MST: 328725)
              </p>

              <div className="mt-6 space-y-4">
                {contactItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-6 text-primary-1">
                        <Icon size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-neutral-5">
                          {item.label}
                        </p>
                        {item.href ? (
                          <a
                            href={item.href}
                            className="mt-0.5 block text-sm font-medium text-neutral-1 transition-colors hover:text-primary-1"
                          >
                            {item.value}
                          </a>
                        ) : (
                          <p className="mt-0.5 text-sm font-medium text-neutral-1">{item.value}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-7 bg-white p-6">
              <h3 className="text-base font-semibold text-neutral-1">Chính sách hỗ trợ nhanh</h3>
              <ul className="mt-3 space-y-2 text-sm text-neutral-3">
                <li>
                  <Link href="/purchase-policy" className="transition-colors hover:text-primary-1">
                    Hướng dẫn mua hàng &amp; thanh toán
                  </Link>
                </li>
                <li>
                  <Link href="/delivery-policy" className="transition-colors hover:text-primary-1">
                    Chính sách giao nhận hàng
                  </Link>
                </li>
                <li>
                  <Link href="/return-policy" className="transition-colors hover:text-primary-1">
                    Chính sách đổi trả hàng
                  </Link>
                </li>
                <li>
                  <Link href="/customers" className="transition-colors hover:text-primary-1">
                    Quy trình tiếp nhận khiếu nại
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-7 bg-white p-6 shadow-sm sm:p-8 lg:col-span-3">
            <h2 className="text-lg font-semibold text-neutral-1">Gửi yêu cầu hỗ trợ</h2>
            <p className="mt-1 mb-6 text-sm text-neutral-4">
              Điền thông tin bên dưới, nhân viên chăm sóc khách hàng sẽ liên hệ lại với bạn sớm
              nhất.
            </p>
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
