import type { Metadata } from "next";
import PolicyPageLayout from "@/components/policy-page-layout";

export const metadata: Metadata = {
  title: "Điều Khoản Sử Dụng Website | PetSpots",
  description:
    "Các điều khoản và quy định chung khi truy cập và mua sắm trên website Pet Spots Việt Nam.",
};

export default function UsingWebsitePage() {
  return (
    <PolicyPageLayout
      currentPath="/using-website"
      title="Điều Khoản Sử Dụng Website PetSpots"
      subtitle="Quy định về quyền và trách nhiệm khi truy cập, đăng ký tài khoản và đặt hàng tại PetSpots."
      sections={[
        {
          heading: "1. Chấp nhận điều khoản",
          paragraphs: [
            "Khi truy cập và sử dụng dịch vụ trên website PetSpots, khách hàng đồng ý tuân thủ các điều khoản sử dụng và chính sách liên quan được công bố tại đây.",
          ],
        },
        {
          heading: "2. Tài khoản người dùng",
          bullets: [
            "Khách hàng cam kết cung cấp thông tin chính xác khi đăng ký tài khoản và đặt hàng để đảm bảo quá trình giao nhận diễn ra thuận lợi.",
            "Người dùng có trách nhiệm bảo mật thông tin đăng nhập, mật khẩu và thông báo ngay cho Pet Spots nếu phát hiện truy cập trái phép.",
          ],
        },
        {
          heading: "3. Quyền sở hữu nội dung & hành vi bị nghiêm cấm",
          bullets: [
            "Toàn bộ thiết kế giao diện, hình ảnh thương hiệu và tài liệu do Pet Spots biên soạn thuộc quyền quản lý của Công Ty TNHH MTV Pet Spots Việt Nam.",
            "Nghiêm cấm mọi hành vi can thiệp trái phép vào hệ thống, gửi đánh giá giả mạo, spam hoặc gây gián đoạn hoạt động của website.",
          ],
        },
        {
          heading: "4. Thay đổi điều khoản",
          paragraphs: [
            "Pet Spots có quyền điều chỉnh nội dung điều khoản để phù hợp với quy định pháp luật và thực tế vận hành. Các cập nhật sẽ có hiệu lực ngay khi được đăng tải trên website.",
          ],
        },
      ]}
    />
  );
}
