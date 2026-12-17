import Link from "next/link";

export interface PolicySection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

interface PolicyPageLayoutProps {
  currentPath: string;
  title: string;
  subtitle: string;
  updatedAt?: string;
  sections: PolicySection[];
}

const policyNavItems = [
  { href: "/purchase-policy", label: "Mua Hàng & Thanh Toán" },
  { href: "/delivery-policy", label: "Giao Nhận Hàng" },
  { href: "/return-policy", label: "Đổi Trả Hàng" },
  { href: "/customers", label: "Khách Hàng Khiếu Nại" },
  { href: "/using-website", label: "Sử Dụng Website PetSpots" },
  { href: "/privacy-policy", label: "Chính Sách Bảo Mật" },
];

export default function PolicyPageLayout({
  currentPath,
  title,
  subtitle,
  updatedAt = "01/12/2026",
  sections,
}: PolicyPageLayoutProps) {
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
            <span className="font-medium text-neutral-1">{title}</span>
          </nav>
        </div>
      </div>

      <section className="container mx-auto px-4 py-10 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="rounded-2xl border border-neutral-7 bg-neutral-10 p-4">
              <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-neutral-5">
                Chính sách &amp; Điều khoản
              </p>
              <nav className="space-y-1">
                {policyNavItems.map((item) => {
                  const isActive = item.href === currentPath;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`block rounded-xl px-3 py-2 text-sm transition-colors ${
                        isActive
                          ? "bg-primary-1 font-semibold text-white"
                          : "text-neutral-2 hover:bg-white hover:text-primary-1"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>

          <article className="lg:col-span-9">
            <div className="rounded-2xl border border-neutral-7 bg-white p-6 shadow-sm sm:p-8">
              <header className="border-b border-neutral-7 pb-5">
                <h1 className="text-2xl font-bold text-neutral-1 sm:text-3xl">{title}</h1>
                <p className="mt-2 text-sm text-neutral-4 sm:text-base">{subtitle}</p>
                <p className="mt-2 text-xs text-neutral-5">Cập nhật lần cuối: {updatedAt}</p>
              </header>

              <div className="mt-6 space-y-6">
                {sections.map((section) => (
                  <section key={section.heading} className="space-y-2.5">
                    <h2 className="text-lg font-semibold text-neutral-1">{section.heading}</h2>
                    {section.paragraphs?.map((paragraph, index) => (
                      <p key={index} className="text-sm leading-relaxed text-neutral-3 sm:text-base">
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets && section.bullets.length > 0 ? (
                      <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-neutral-3 sm:text-base">
                        {section.bullets.map((bullet, index) => (
                          <li key={index}>{bullet}</li>
                        ))}
                      </ul>
                    ) : null}
                  </section>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary-5 bg-primary-6/50 p-4">
                <div className="text-sm text-neutral-2">
                  Cần giải đáp thêm về chính sách này? Liên hệ hotline{" "}
                  <a href="tel:0909090909" className="font-semibold text-primary-1 hover:underline">
                    0909 090 909
                  </a>{" "}
                  hoặc gửi tin nhắn cho Pet Spots.
                </div>
                <Link
                  href="/contact"
                  className="rounded-lg bg-primary-1 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-2"
                >
                  Liên hệ hỗ trợ
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
