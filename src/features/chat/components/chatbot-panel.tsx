"use client";

import { useEffect, useRef, useState } from "react";
import { FiMinimize2, FiX } from "react-icons/fi";
import { BsFillSendFill } from "react-icons/bs";
import { RiRobot2Fill } from "react-icons/ri";

type ChatbotMessage = {
  id: string;
  role: "user" | "bot";
  text: string;
};

type ChatbotPanelProps = {
  isOpen: boolean;
  onClose: () => void;
  containerClassName?: string;
  contentClassName?: string;
};

const API_BASE = process.env.NEXT_PUBLIC_PET_ECOMMERCE_API;

const DEFAULT_SUGGESTIONS = [
  "Chó con nên ăn loại thức ăn nào?",
  "Cách chọn cát vệ sinh cho mèo?",
  "Bao lâu nên tắm cho thú cưng một lần?",
  "Cách chăm sóc lông cho chó mèo đỡ rụng?",
];

function MarkdownText({ text, isUser }: { text: string; isUser?: boolean }) {
  if (!text) return null;
  const lines = text.split("\n");

  return (
    <div className="space-y-1.5 whitespace-pre-wrap break-words">
      {lines.map((line, lineIndex) => {
        let trimmed = line.trim();
        if (!trimmed) {
          return <div key={lineIndex} className="h-2" />;
        }

        let isBullet = false;
        if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
          isBullet = true;
          trimmed = trimmed.substring(2).trim();
        } else if (trimmed.startsWith("*") && !trimmed.startsWith("**")) {
          isBullet = true;
          trimmed = trimmed.substring(1).trim();
        } else if (trimmed.startsWith("-") && !trimmed.startsWith("--")) {
          isBullet = true;
          trimmed = trimmed.substring(1).trim();
        }

        // Parse bold tags (**text**)
        const parts = trimmed.split(/(\*\*.*?\*\*)/g);
        const renderedLine = parts.map((part, partIndex) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={partIndex} className={`font-bold ${isUser ? "text-white" : "text-neutral-1"}`}>
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        });

        if (isBullet) {
          return (
            <div key={lineIndex} className="flex items-start gap-1.5 pl-2 my-0.5">
              <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${isUser ? "bg-white/80" : "bg-neutral-4"}`} />
              <span className="flex-1 text-sm leading-relaxed">{renderedLine}</span>
            </div>
          );
        }

        return (
          <p key={lineIndex} className="text-sm leading-relaxed">
            {renderedLine}
          </p>
        );
      })}
    </div>
  );
}

export default function ChatbotPanel({
  isOpen,
  onClose,
  containerClassName,
  contentClassName,
}: ChatbotPanelProps) {
  const [messages, setMessages] = useState<ChatbotMessage[]>([]);
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (listRef.current) {
      listRef.current.scrollTo({
        top: listRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isLoading, isOpen]);

  const handleSend = async (questionArg?: string) => {
    const question = (questionArg ?? text).trim();
    if (!question || isLoading) return;

    const userMessage: ChatbotMessage = {
      id: `user_${Date.now()}`,
      role: "user",
      text: question,
    };

    setMessages((prev) => [...prev, userMessage]);
    setText("");
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/chat/bot`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      const json = await res.json();

      if (!json?.success) {
        throw new Error(json?.message || "Khong the lay phan hoi chatbot");
      }

      const data = json?.data || {};
      const botMessage: ChatbotMessage = {
        id: `bot_${Date.now()}`,
        role: "bot",
        text: data.answer || "Dạ, em chưa có câu trả lời phù hợp. Anh/chị vui lòng thử lại ạ.",
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot_${Date.now()}`,
          role: "bot",
          text: "Xin lỗi, hiện tại chatbot chưa thể trả lời. Vui lòng thử lại sau.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={`mb-2 w-full overflow-hidden rounded-lg border border-neutral-20 bg-white shadow-xl sm:w-120 ${
        containerClassName ? containerClassName : ""
      }`}
    >
      <div className="flex items-center justify-between border-b border-neutral-20 px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-1">
          <RiRobot2Fill size={16} />
          Chatbot AI
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-neutral-4 transition hover:bg-neutral-10"
            aria-label="Thu nho chatbot"
          >
            <FiMinimize2 size={14} />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-neutral-4 transition hover:bg-neutral-10"
            aria-label="Dong chatbot"
          >
            <FiX size={14} />
          </button>
        </div>
      </div>
      <div
        className={`flex h-[min(22rem,calc(100dvh-8rem))] flex-col bg-neutral-10 sm:h-100 ${
          contentClassName ? contentClassName : ""
        }`}
      >
        <div className="border-b border-neutral-20 px-4 py-2 text-xs text-neutral-4">
          Hỏi đáp nhanh về chăm sóc thú cưng cùng trợ lý AI.
        </div>
        <div className="px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {DEFAULT_SUGGESTIONS.map((sugg, i) => (
              <button
                key={`chat-sugg-${i}`}
                type="button"
                onClick={() => handleSend(sugg)}
                className="rounded-full border border-neutral-20 bg-white px-3 py-1 text-sm text-neutral-4 shadow-sm hover:bg-primary-1 hover:text-white"
              >
                {sugg}
              </button>
            ))}
          </div>
        </div>
        <div
          ref={listRef}
          className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
        >
          {messages.length === 0 ? (
            <div className="text-sm text-neutral-4">
              Hãy đặt câu hỏi về chăm sóc chó mèo, dinh dưỡng hoặc phụ kiện thú cưng nhé!
            </div>
          ) : null}

          {messages.map((item) => {
            const isUser = item.role === "user";
            return (
              <div
                key={item.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[78%] rounded-2xl px-3 py-2 text-sm shadow ${
                    isUser
                      ? "bg-primary-1 text-white"
                      : "bg-white text-neutral-1"
                  }`}
                >
                  <MarkdownText text={item.text} isUser={isUser} />
                </div>
              </div>
            );
          })}

          {isLoading ? (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-white px-3 py-2 text-sm text-neutral-4 shadow">
                Đang trả lời...
              </div>
            </div>
          ) : null}
        </div>
        <div className="border-t border-neutral-20 px-4 py-3">
          <div className="flex items-center gap-2">
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Nhập câu hỏi..."
              className="flex-1 rounded-lg border border-neutral-20 bg-white px-3 py-2 text-sm text-neutral-1 outline-none transition focus:border-primary-3"
            />
            <button
              type="button"
              onClick={() => {
                void handleSend();
              }}
              disabled={!text.trim() || isLoading}
              className="rounded-full bg-primary-1 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-2 disabled:cursor-not-allowed disabled:bg-neutral-30"
            >
              <BsFillSendFill size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
