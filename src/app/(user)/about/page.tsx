import type { Metadata } from "next";
import Link from "next/link";
import {
  FiAward,
  FiHeart,
  FiRefreshCw,
  FiShield,
  FiTruck,
} from "react-icons/fi";

export const metadata: Metadata = {
  title: "Về Pet Spots | PetSpots",
  description:
    "Tìm hiểu về Pet Spots Việt Nam - hệ thống cung cấp thức ăn, phụ kiện và sản phẩm chăm sóc thú cưng chính hãng.",
};

const coreValues = [
  {
    icon: FiShield,
    title: "100% Chính Hãng",
    description:
      "Mọi sản phẩm thức ăn, sữa tắm và phụ kiện tại Pet Spots đều có nguồn gốc rõ ràng từ các thương hiệu uy tín trong và ngoài nước.",
  },
  {
    icon: FiTruck,
    title: "Giao Hàng Nhanh Chóng",
    description:
      "Xử lý đơn hàng nhanh trong ngày tại khu vực TP. Hồ Chí Minh và hỗ trợ giao hàng toàn quốc với đối tác vận chuyển tin cậy.",
  },
  {
    icon: FiHeart,
    title: "Tư Vấn Tận Tâm",
    description:
      "Đội ngũ yêu thú cưng sẵn sàng hỗ trợ chọn sản phẩm phù hợp theo giống, độ tuổi, cân nặng và tình trạng sức khỏe của bé.",
  },
  {
    icon: FiRefreshCw,
    title: "Đổi Trả Minh Bạch",
    description:
      "Chính sách đổi trả rõ ràng trong vòng 7 ngày nếu sản phẩm có lỗi từ nhà sản xuất hoặc giao nhầm mẫu.",
  },
];

const productCategories = [
  {
    title: "Thức ăn dinh dưỡng",
    description:
      "Hạt khô, pate, súp thưởng và bánh thưởng cho chó mèo ở mọi độ tuổi.",
  },
  {
    title: "Vệ sinh & Làm đẹp",
    description:
      "Cát vệ sinh, sữa tắm dưỡng lông, xịt khử mùi và dụng cụ chải lông an toàn.",
  },
  {
    title: "Phụ kiện & Đồ chơi",
    description:
      "Vòng cổ, dây dắt, bát ăn, lồng vận chuyển và đồ chơi kích thích vận động.",
  },
  {
    title: "Chăm sóc sức khỏe",
    description:
      "Vitamin, gel dinh dưỡng và các sản phẩm hỗ trợ tiêu hóa, da lông cho thú cưng.",
  },
];

export default function AboutPage() {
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
            <span className="font-medium text-neutral-1">Về Pet Spots</span>
          </nav>
        </div>
      </div>

      <section className="bg-primary-6/60 py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-1 shadow-sm">
              <FiAward size={14} />
              Pet Spots Việt Nam
            </span>
            <h1 className="mt-4 text-3xl font-bold text-neutral-1 sm:text-4xl">
              Đồng hành chăm sóc thú cưng trọn vẹn mỗi ngày
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-neutral-3 sm:text-base">
              Công Ty TNHH MTV Pet Spots Việt Nam được xây dựng với mong muốn mang đến một không
              gian mua sắm tiện lợi, minh bạch và đáng tin cậy dành cho cộng đồng yêu thú cưng.
              Chúng tôi chọn lọc kỹ lưỡng từng sản phẩm để mỗi bữa ăn và khoảnh khắc vui chơi của
              chó mèo đều an toàn và khỏe mạnh.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/category"
                className="rounded-lg bg-primary-1 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-2"
              >
                Khám phá sản phẩm
              </Link>
              <Link
                href="/contact"
                className="rounded-lg border border-primary-1 bg-white px-6 py-3 text-sm font-semibold text-primary-1 transition-colors hover:bg-primary-6"
              >
                Liên hệ với chúng tôi
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-neutral-1 sm:text-3xl">
              Giá trị cốt lõi của Pet Spots
            </h2>
            <p className="mt-2 text-sm text-neutral-4 sm:text-base">
              Đặt sức khỏe thú cưng và trải nghiệm mua sắm của khách hàng làm trọng tâm.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {coreValues.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-neutral-7 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-6 text-primary-1">
                    <Icon size={20} />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-neutral-1">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-4">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-neutral-7 bg-neutral-10 py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold text-neutral-1 sm:text-3xl">
                Danh mục sản phẩm đa dạng cho chó và mèo
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-3 sm:text-base">
                Pet Spots cung cấp đầy đủ các dòng sản phẩm từ thương hiệu quen thuộc như Royal
                Canin, Whiskas, Pedigree, Zenith, Monge, King&apos;s Pet, CattyMan, DoggyMan... giúp
                bạn dễ dàng tìm đúng sản phẩm phù hợp chỉ trong vài phút.
              </p>
              <div className="mt-6 rounded-2xl border border-neutral-7 bg-white p-5 text-sm text-neutral-3">
                <p className="font-semibold text-neutral-1">Thông tin doanh nghiệp</p>
                <p className="mt-2">Công Ty TNHH MTV Pet Spots Việt Nam</p>
                <p className="mt-1">Địa chỉ: 475 Man Thiện, Thủ Đức, TP. Hồ Chí Minh</p>
                <p className="mt-1">Mã số doanh nghiệp: 328725</p>
                <p className="mt-1">Hotline hỗ trợ: 0909 090 909 (08:00 - 21:00 hàng ngày)</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {productCategories.map((category) => (
                <div
                  key={category.title}
                  className="rounded-2xl border border-neutral-7 bg-white p-5 shadow-sm"
                >
                  <h3 className="text-base font-semibold text-neutral-1">{category.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-4">
                    {category.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
