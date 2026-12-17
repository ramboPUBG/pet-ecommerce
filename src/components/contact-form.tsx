"use client";

import { useState, type FormEvent } from "react";
import { useToast } from "@/hooks";

interface ContactFormState {
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}

const initialFormState: ContactFormState = {
  fullName: "",
  phone: "",
  email: "",
  subject: "Tư vấn sản phẩm",
  message: "",
};

export default function ContactForm() {
  const { showSuccess, showError } = useToast();
  const [form, setForm] = useState<ContactFormState>(initialFormState);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.fullName.trim() || !form.email.trim() || !form.message.trim()) {
      showError("Vui lòng nhập đầy đủ họ tên, email và nội dung liên hệ.");
      return;
    }

    setSubmitted(true);
    setForm(initialFormState);
    showSuccess("Đã ghi nhận thông tin liên hệ. Pet Spots sẽ phản hồi sớm nhất!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-neutral-1">
            Họ và tên <span className="text-primary-1">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
            placeholder="Nguyễn Văn A"
            className="w-full rounded-lg border border-neutral-20 bg-white px-3.5 py-2.5 text-sm text-neutral-1 outline-none transition focus:border-primary-1"
          />
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="mb-1.5 block text-sm font-medium text-neutral-1"
          >
            Số điện thoại
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder="0909 090 909"
            className="w-full rounded-lg border border-neutral-20 bg-white px-3.5 py-2.5 text-sm text-neutral-1 outline-none transition focus:border-primary-1"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-sm font-medium text-neutral-1"
          >
            Email <span className="text-primary-1">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="ban@example.com"
            className="w-full rounded-lg border border-neutral-20 bg-white px-3.5 py-2.5 text-sm text-neutral-1 outline-none transition focus:border-primary-1"
          />
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-sm font-medium text-neutral-1"
          >
            Chủ đề hỗ trợ
          </label>
          <select
            id="contact-subject"
            value={form.subject}
            onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
            className="w-full rounded-lg border border-neutral-20 bg-white px-3.5 py-2.5 text-sm text-neutral-1 outline-none transition focus:border-primary-1"
          >
            <option value="Tư vấn sản phẩm">Tư vấn sản phẩm</option>
            <option value="Hỗ trợ đơn hàng">Hỗ trợ đơn hàng</option>
            <option value="Đổi trả & Khiếu nại">Đổi trả &amp; Khiếu nại</option>
            <option value="Hợp tác kinh doanh">Hợp tác kinh doanh</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-sm font-medium text-neutral-1"
        >
          Nội dung <span className="text-primary-1">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={form.message}
          onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
          placeholder="Mô tả câu hỏi, mã đơn hàng hoặc nhu cầu tư vấn của bạn..."
          className="w-full rounded-lg border border-neutral-20 bg-white px-3.5 py-2.5 text-sm text-neutral-1 outline-none transition focus:border-primary-1"
        />
      </div>

      {submitted ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Cảm ơn bạn đã liên hệ! Đội ngũ Pet Spots đã tiếp nhận yêu cầu và sẽ phản hồi qua email
          hoặc số điện thoại trong thời gian sớm nhất.
        </div>
      ) : null}

      <button
        type="submit"
        className="rounded-lg bg-primary-1 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-2"
      >
        Gửi tin nhắn
      </button>
    </form>
  );
}
