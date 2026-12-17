import type { Metadata } from "next";
import ForgotPasswordForm from "@/features/guest/forgot-password/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Quên mật khẩu | PetSpots",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
