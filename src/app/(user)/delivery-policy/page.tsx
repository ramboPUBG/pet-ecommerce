import type { Metadata } from "next";
import PolicyPageLayout from "@/components/policy-page-layout";

export const metadata: Metadata = {
  title: "Chính sách Giao Nhận Hàng | PetSpots",
  description:
    "Thông tin về phạm vi giao hàng, thời gian vận chuyển và quy định kiểm tra hàng khi nhận tại Pet Spots.",
};

export default function DeliveryPolicyPage() {
  return (
    <PolicyPageLayout
      currentPath="/delivery-policy"
      title="Chính Sách Giao Nhận Hàng"
      subtitle="Thông tin chi tiết về thời gian giao hàng, phí vận chuyển và quyền kiểm tra hàng của khách hàng."
      sections={[
        {
          heading: "1. Phạm vi và thời gian giao hàng",
          bullets: [
            "Nội thành TP. Hồ Chí Minh: Giao nhanh trong ngày hoặc trong vòng 24 giờ kể từ khi xác nhận đơn hàng.",
            "Khu vực ngoại thành và các tỉnh thành khác: Thời gian giao hàng dự kiến từ 2 đến 5 ngày làm việc tùy theo đơn vị vận chuyển.",
            "Trong các dịp lễ, Tết hoặc sự kiện khuyến mãi lớn, thời gian giao hàng có thể kéo dài hơn 1–2 ngày và sẽ được thông báo trước cho khách hàng.",
          ],
        },
        {
          heading: "2. Phí vận chuyển",
          paragraphs: [
            "Phí vận chuyển được tính tự động dựa trên địa chỉ giao hàng và hiển thị minh bạch tại bước thanh toán trước khi khách hàng xác nhận đơn.",
            "Pet Spots thường xuyên có chương trình miễn phí hoặc trợ giá vận chuyển cho các đơn hàng đạt giá trị tối thiểu hoặc áp dụng mã khuyến mãi.",
          ],
        },
        {
          heading: "3. Kiểm tra hàng khi nhận",
          bullets: [
            "Khách hàng được quyền kiểm tra tình trạng bên ngoài của kiện hàng, số lượng và mẫu mã sản phẩm trước khi thanh toán (đối với đơn COD).",
            "Nếu phát hiện kiện hàng bị rách, móp méo nghiêm trọng, hết hạn sử dụng hoặc giao sai sản phẩm, quý khách vui lòng từ chối nhận hàng và liên hệ ngay hotline 0909 090 909.",
          ],
        },
      ]}
    />
  );
}
