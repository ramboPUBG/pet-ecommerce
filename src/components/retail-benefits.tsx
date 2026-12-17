export default function RetailBenefits() {
  const benefits = [
    {
      title: "Giao nhanh trong ngày",
      description: "Đóng gói cẩn thận, giao linh hoạt nội thành.",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M3 13.5V6a1 1 0 0 1 1-1h9v8.5" />
          <path d="M13 8h4.5l2.5 3.5V15h-2" />
          <circle cx="7" cy="16" r="2" />
          <circle cx="17" cy="16" r="2" />
        </svg>
      ),
    },
    {
      title: "Chính hãng 100%",
      description: "Nhập khẩu & phân phối rõ nguồn gốc, hạn dùng mới.",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      ),
    },
    {
      title: "Tư vấn dinh dưỡng",
      description: "Gợi ý đúng sản phẩm theo giống, độ tuổi và cân nặng.",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      ),
    },
    {
      title: "Đổi trả dễ dàng 7 ngày",
      description: "Hỗ trợ nhanh chóng nếu sản phẩm có lỗi từ nhà sản xuất.",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      ),
    },
  ];

  return (
    <section className="py-10 sm:py-12">
      <div className="rounded-2xl border border-neutral-7 bg-neutral-9/70 px-5 py-7 sm:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((item) => (
            <div key={item.title} className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-7 bg-white text-primary-1 shadow-2xs">
                {item.icon}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-neutral-black">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-neutral-4">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
