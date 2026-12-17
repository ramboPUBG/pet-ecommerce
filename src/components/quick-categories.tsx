import Link from "next/link";
import { Category } from "@/types/category";
import { IoFlameOutline, IoGridOutline, IoSparklesOutline, IoTrendingUpOutline } from "react-icons/io5";

interface QuickCategoriesProps {
  categories: Category[] | null;
}

const quickCollections = [
  { href: "/category?productType=new", label: "Hàng mới về", icon: IoSparklesOutline },
  { href: "/category?productType=best-selling", label: "Bán chạy nhất", icon: IoFlameOutline },
  { href: "/category?productType=popular", label: "Được ưa chuộng", icon: IoTrendingUpOutline },
];

export default function QuickCategories({ categories }: QuickCategoriesProps) {
  const activeCategories = categories?.filter((category) => category.is_active) ?? [];

  return (
    <section className="py-5 sm:py-6">
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <Link
          href="/category"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-black bg-neutral-black px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-1 sm:text-sm"
        >
          <IoGridOutline size={15} />
          <span>Tất cả</span>
        </Link>

        {activeCategories.map((category) => (
          <Link
            key={category._id}
            href={`/category/${category.slug}`}
            className="inline-flex shrink-0 items-center rounded-full border border-neutral-7 bg-white px-4 py-2 text-xs font-medium text-neutral-2 transition-colors hover:border-primary-1 hover:bg-primary-6/50 hover:text-primary-1 sm:text-sm"
          >
            {category.name}
          </Link>
        ))}

        <span className="mx-1 hidden h-5 w-px shrink-0 bg-neutral-7 sm:inline-block" aria-hidden="true" />

        {quickCollections.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-7 bg-neutral-9 px-3.5 py-2 text-xs font-medium text-neutral-2 transition-colors hover:border-neutral-4 hover:bg-white hover:text-neutral-black sm:text-sm"
            >
              <Icon size={14} className="text-primary-1" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
