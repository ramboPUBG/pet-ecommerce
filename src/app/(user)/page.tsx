import HeroSlider from "@/components/hero-slider";
import QuickCategories from "@/components/quick-categories";
import RetailBenefits from "@/components/retail-benefits";
import ProductSection from "@/features/guest/product/components/product-section";
import { getCategories } from "@/features/guest/category";
import {
  getLatestProducts,
  getPopularProducts,
  getBestSellingProducts,
  getDiscountProgramProducts,
  getRecommendedProductsForCustomer,
} from "@/features/guest/product/servers";
import { cookies } from "next/headers";

const formatTimeline = (startDate?: string, endDate?: string): string => {
  if (!startDate || !endDate) {
    return "";
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return "";
  }

  const formatter = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return `Áp dụng từ ${formatter.format(start)} đến ${formatter.format(end)}`;
};

export default async function Home() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value || "";

  const [
    categories,
    newProducts,
    popularProducts,
    bestSellingProducts,
    discountProgramData,
    recommendedProducts,
  ] = await Promise.all([
    getCategories(),
    getLatestProducts(),
    getPopularProducts(),
    getBestSellingProducts(),
    getDiscountProgramProducts(),
    getRecommendedProductsForCustomer(userId, 12, 20),
  ]);

  return (
    <div className="pb-6">
      <HeroSlider />

      <div className="container mx-auto px-4">
        <QuickCategories categories={categories} />

        {discountProgramData && discountProgramData.products?.length > 0 ? (
          <ProductSection
            variant="flash-sale"
            title={discountProgramData.name}
            subtitle={formatTimeline(
              discountProgramData.startDate,
              discountProgramData.endDate,
            )}
            countdownTo={discountProgramData.endDate}
            products={discountProgramData.products}
            viewAllHref="/category"
          />
        ) : null}

        {recommendedProducts && recommendedProducts.length > 0 ? (
          <ProductSection
            title="Gợi ý dành cho bạn"
            subtitle="Chọn lọc theo sở thích mua sắm của bạn"
            products={recommendedProducts}
            viewAllHref="/category"
          />
        ) : null}

        <ProductSection
          title="Sản phẩm mới"
          products={newProducts || []}
          viewAllHref="/category?productType=new"
        />

        <ProductSection
          title="Sản phẩm ưa chuộng"
          products={popularProducts || []}
          viewAllHref="/category?productType=popular"
        />

        <ProductSection
          title="Sản phẩm bán chạy"
          products={bestSellingProducts || []}
          viewAllHref="/category?productType=best-selling"
        />

        <RetailBenefits />
      </div>
    </div>
  );
}
