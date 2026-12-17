import type { Metadata } from "next";
import PolicyPageLayout from "@/components/policy-page-layout";

export const metadata: Metadata = {
  title: "Chính Sách Bảo Mật Thông Tin | PetSpots",
  description:
    "Cam kết bảo vệ quyền riêng tư và dữ liệu cá nhân của khách hàng tại Pet Spots Việt Nam.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageLayout
      currentPath="/privacy-policy"
      title="Chính Sách Bảo Mật Thông Tin"
      subtitle="Cam kết bảo vệ an toàn dữ liệu cá nhân và quyền riêng tư của khách hàng khi mua sắm tại Pet Spots."
      sections={[
        {
          heading: "1. Mục đích thu thập thông tin",
          bullets: [
            "Xử lý đơn hàng, giao nhận sản phẩm và hỗ trợ đổi trả hoặc bảo hành.",
            "Cung cấp dịch vụ chăm sóc khách hàng, thông báo trạng thái đơn hàng và giải quyết khiếu nại.",
            "Cải thiện trải nghiệm mua sắm và gợi ý sản phẩm phù hợp với nhu cầu chăm sóc thú cưng.",
          ],
        },
        {
          heading: "2. Phạm vi sử dụng và chia sẻ thông tin",
          paragraphs: [
            "Pet Spots cam kết không bán, trao đổi hay tiết lộ thông tin cá nhân của khách hàng cho bên thứ ba vì mục đích thương mại.",
            "Thông tin giao nhận (tên, số điện thoại, địa chỉ) chỉ được chia sẻ với đơn vị vận chuyển hoặc cổng thanh toán đối tác trong phạm vi cần thiết để hoàn tất đơn hàng của bạn.",
          ],
        },
        {
          heading: "3. Bảo vệ dữ liệu & quyền của khách hàng",
          bullets: [
            "Dữ liệu tài khoản được bảo vệ thông qua cơ chế xác thực an toàn và phân quyền truy cập rõ ràng.",
            "Khách hàng có quyền xem, cập nhật hoặc chỉnh sửa thông tin cá nhân bất cứ lúc nào trong trang Thông tin cá nhân.",
            "Nếu có thắc mắc hoặc yêu cầu liên quan đến dữ liệu cá nhân, vui lòng gửi email tới support@petspots.vn.",
          ],
        },
      ]}
    />
  );
}
