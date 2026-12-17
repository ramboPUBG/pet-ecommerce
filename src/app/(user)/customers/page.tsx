import type { Metadata } from "next";
import PolicyPageLayout from "@/components/policy-page-layout";

export const metadata: Metadata = {
  title: "Khách Hàng Khiếu Nại | PetSpots",
  description:
    "Quy trình tiếp nhận, xác minh và giải quyết khiếu nại khách hàng tại Pet Spots Việt Nam.",
};

export default function CustomerComplaintsPage() {
  return (
    <PolicyPageLayout
      currentPath="/customers"
      title="Chính Sách Giải Quyết Khiếu Nại"
      subtitle="Pet Spots luôn lắng nghe và xử lý mọi phản ánh của khách hàng trên tinh thần minh bạch, công bằng."
      sections={[
        {
          heading: "1. Kênh tiếp nhận khiếu nại",
          bullets: [
            "Hotline chăm sóc khách hàng: 0909 090 909 (08:00 – 21:00 mỗi ngày).",
            "Email: support@petspots.vn.",
            "Kênh hỗ trợ trực tuyến: Biểu mẫu tại trang Liên hệ hoặc khung Chat trực tiếp với nhân viên trên website.",
            "Địa chỉ tiếp nhận trực tiếp: 475 Man Thiện, TP. Thủ Đức, TP. Hồ Chí Minh.",
          ],
        },
        {
          heading: "2. Thông tin cần cung cấp khi gửi khiếu nại",
          bullets: [
            "Họ tên, số điện thoại và email đặt hàng.",
            "Mã đơn hàng và thời gian nhận hàng.",
            "Mô tả chi tiết vấn đề gặp phải kèm hình ảnh hoặc video minh chứng (nếu liên quan đến sản phẩm/đóng gói).",
          ],
        },
        {
          heading: "3. Thời gian xử lý",
          paragraphs: [
            "Bộ phận chăm sóc khách hàng sẽ phản hồi xác nhận tiếp nhận trong vòng 24 giờ làm việc kể từ lúc nhận thông tin.",
            "Tùy mức độ phức tạp của vụ việc, Pet Spots cam kết đưa ra phương án xử lý thỏa đáng trong vòng 2–5 ngày làm việc.",
          ],
        },
      ]}
    />
  );
}
