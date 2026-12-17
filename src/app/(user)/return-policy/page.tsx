import type { Metadata } from "next";
import PolicyPageLayout from "@/components/policy-page-layout";

export const metadata: Metadata = {
  title: "Chính sách Đổi Trả Hàng | PetSpots",
  description:
    "Quy định điều kiện, thời hạn và quy trình đổi trả sản phẩm tại Pet Spots Việt Nam.",
};

export default function ReturnPolicyPage() {
  return (
    <PolicyPageLayout
      currentPath="/return-policy"
      title="Chính Sách Đổi Trả Hàng"
      subtitle="Cam kết bảo vệ quyền lợi khách hàng với quy trình đổi trả rõ ràng, nhanh gọn."
      sections={[
        {
          heading: "1. Thời hạn áp dụng đổi trả",
          paragraphs: [
            "Pet Spots hỗ trợ đổi hoặc trả sản phẩm trong vòng 07 ngày kể từ ngày khách hàng nhận được hàng thành công (căn cứ theo trạng thái giao hàng của đơn vị vận chuyển).",
          ],
        },
        {
          heading: "2. Điều kiện sản phẩm được đổi trả",
          bullets: [
            "Sản phẩm giao sai chủng loại, khối lượng, hương vị hoặc thiếu số lượng so với đơn đặt hàng.",
            "Sản phẩm bị hư hỏng, rách bao bì, móp hộp nặng trong quá trình vận chuyển hoặc có lỗi từ nhà sản xuất.",
            "Sản phẩm còn nguyên tem niêm phong, chưa qua sử dụng (đối với thức ăn, sữa tắm, cát vệ sinh phải còn nguyên bao bì).",
            "Có hóa đơn mua hàng hoặc thông tin mã đơn hàng trên hệ thống Pet Spots.",
          ],
        },
        {
          heading: "3. Quy trình thực hiện đổi trả",
          bullets: [
            "Bước 1: Liên hệ hotline 0909 090 909 hoặc nhắn tin trực tiếp qua khung Chat Nhân Viên và cung cấp mã đơn hàng kèm hình ảnh/video sản phẩm.",
            "Bước 2: Nhân viên CSKH xác nhận tình trạng và hướng dẫn gửi hoàn sản phẩm về kho Pet Spots.",
            "Bước 3: Sau khi nhận và kiểm tra hàng hoàn, Pet Spots tiến hành gửi sản phẩm đổi mới hoặc hoàn tiền trong vòng 3–5 ngày làm việc.",
          ],
        },
      ]}
    />
  );
}
