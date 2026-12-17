import type { Metadata } from "next";
import PolicyPageLayout from "@/components/policy-page-layout";

export const metadata: Metadata = {
  title: "Chính sách Mua Hàng & Thanh Toán | PetSpots",
  description:
    "Hướng dẫn đặt hàng và các phương thức thanh toán an toàn được hỗ trợ tại Pet Spots Việt Nam.",
};

export default function PurchasePolicyPage() {
  return (
    <PolicyPageLayout
      currentPath="/purchase-policy"
      title="Chính Sách Mua Hàng & Thanh Toán"
      subtitle="Hướng dẫn đặt mua sản phẩm và các hình thức thanh toán linh hoạt tại Pet Spots Việt Nam."
      sections={[
        {
          heading: "1. Quy trình đặt hàng trực tuyến",
          bullets: [
            "Tìm kiếm hoặc chọn sản phẩm theo danh mục chó, mèo và thương hiệu yêu thích.",
            "Chọn số lượng cần mua và nhấn nút Thêm vào giỏ hàng hoặc Mua ngay.",
            "Kiểm tra giỏ hàng, nhập mã giảm giá (nếu có) và điền địa chỉ nhận hàng chính xác.",
            "Chọn phương thức thanh toán phù hợp và xác nhận đặt hàng.",
          ],
        },
        {
          heading: "2. Các phương thức thanh toán được hỗ trợ",
          bullets: [
            "Thanh toán khi nhận hàng (COD): Thanh toán tiền mặt trực tiếp cho nhân viên giao hàng.",
            "Chuyển khoản ngân hàng qua VietQR: Quét mã QR nhanh chóng, xác nhận tự động theo nội dung đơn hàng.",
            "Ví điện tử MoMo: Thanh toán tiện lợi qua ứng dụng MoMo.",
            "Cổng thanh toán VNPay: Hỗ trợ thẻ ATM nội địa, thẻ quốc tế và ứng dụng ngân hàng.",
          ],
        },
        {
          heading: "3. Xác nhận và hủy đơn hàng",
          paragraphs: [
            "Sau khi đặt hàng thành công, bạn có thể theo dõi trạng thái đơn hàng trong mục Thông tin cá nhân > Đơn hàng của tôi.",
            "Khách hàng có thể yêu cầu hủy đơn khi đơn hàng đang ở trạng thái chờ xác nhận. Đối với đơn đã bàn giao cho đơn vị vận chuyển, vui lòng liên hệ hotline 0909 090 909 để được hỗ trợ kịp thời.",
          ],
        },
      ]}
    />
  );
}
