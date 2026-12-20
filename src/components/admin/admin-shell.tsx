"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useToast } from "@/hooks";
import type { IconType } from "react-icons";
import { AiFillProduct } from "react-icons/ai";
import {
  FiBell,
  FiChevronsLeft,
  FiChevronsRight,
  FiChevronDown,
  FiGrid,
  FiMenu,
  FiShoppingBag,
  FiTag,
  FiTrendingUp,
  FiUser,
  FiUsers,
  FiX,
  FiHome,
  FiLogOut,
  FiMessageCircle,
} from "react-icons/fi";
import { logout as firebaseLogout } from "@/integrations/firebase";
import { logout as serverLogout } from "@/features/guest/logout";
import { getAdminOrders } from "@/features/admin/order/servers/orders";
import { CiDiscount1 } from "react-icons/ci";

interface AdminShellProps {
  children: React.ReactNode;
}

interface NavigationItem {
  href: string;
  label: string;
  icon: IconType;
  children?: Array<{ href: string; label: string }>;
}

const navigationItems: NavigationItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: FiGrid },
  { href: "/admin/products", label: "Sản phẩm", icon: AiFillProduct },
  { href: "/admin/order", label: "Đơn hàng", icon: FiShoppingBag },
  { href: "/admin/user", label: "Người dùng", icon: FiUsers },
  { href: "/admin/coupons", label: "Mã giảm giá", icon: FiTag },
  {
    href: "/admin/reports",
    label: "Thống kê",
    icon: FiTrendingUp,
    children: [
      { href: "/admin/reports/revenue", label: "Doanh thu" },
      { href: "/admin/reports/orders", label: "Đơn hàng" },
      { href: "/admin/reports/products", label: "Sản phẩm" },
      { href: "/admin/reports/customers", label: "Khách hàng" },
    ],
  },
  { href: "/admin/discount-program", label: "Chương trình giảm giá", icon: CiDiscount1 },
  { href: "/admin/chat", label: "Chat", icon: FiMessageCircle },
];

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface AdminNotificationItem {
  orderId: string;
  customerName: string;
  createdAt: Date;
  totalAmount?: number;
  isRead: boolean;
}

interface NewOrderSocketPayload {
  orderId: string;
  arrivalName?: string;
  finalPrice?: number;
  totalPrice?: number;
  createdAt?: string | number | Date;
}

const READ_STORAGE_KEY = "admin:readOrderIds";

const getStoredReadIds = (): Set<string> => {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
};

const saveStoredReadIds = (ids: Set<string>) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(Array.from(ids).slice(-200)));
  } catch {
    // ignore storage quota errors
  }
};

export default function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const router = useRouter();
  const { showSuccess, showError } = useToast();
  const showSuccessRef = useRef(showSuccess);

  const [notifications, setNotifications] = useState<AdminNotificationItem[]>([]);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);
  const knownOrderIdsRef = useRef<Set<string>>(new Set());
  const hasHydratedOrdersRef = useRef(false);

  useEffect(() => {
    showSuccessRef.current = showSuccess;
  }, [showSuccess]);

  // Close dropdowns on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsNotificationDropdownOpen(false);
        setIsAdminMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Fetch pending orders from backend (initial load + periodic fallback sync)
  const syncPendingOrderNotifications = useCallback(async (notifyIfNew: boolean) => {
    try {
      const result = await getAdminOrders({ status: "pending", page: 1, limit: 15 });
      if (!result.success || !Array.isArray(result.data?.items)) {
        return;
      }

      const readIds = getStoredReadIds();
      const fetchedItems: AdminNotificationItem[] = result.data.items.map((order) => ({
        orderId: order._id,
        customerName: order.arrivalName || "Khách hàng",
        createdAt: order.createdAt ? new Date(order.createdAt) : new Date(),
        totalAmount:
          typeof order.finalPrice === "number"
            ? order.finalPrice
            : typeof order.totalPrice === "number"
              ? order.totalPrice
              : undefined,
        isRead: readIds.has(order._id),
      }));

      const newlyDiscovered = fetchedItems.filter(
        (item) => !knownOrderIdsRef.current.has(item.orderId),
      );

      fetchedItems.forEach((item) => knownOrderIdsRef.current.add(item.orderId));

      setNotifications((prev) => {
        const merged = new Map<string, AdminNotificationItem>();
        for (const item of fetchedItems) {
          merged.set(item.orderId, item);
        }
        for (const item of prev) {
          if (!merged.has(item.orderId)) {
            merged.set(item.orderId, {
              ...item,
              isRead: item.isRead || readIds.has(item.orderId),
            });
          }
        }
        return Array.from(merged.values())
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(0, 30);
      });

      if (notifyIfNew && hasHydratedOrdersRef.current && newlyDiscovered.length > 0) {
        const latest = newlyDiscovered[0];
        showSuccessRef.current(
          newlyDiscovered.length === 1
            ? `Có đơn hàng mới từ ${latest.customerName}!`
            : `Có ${newlyDiscovered.length} đơn hàng mới vừa được đặt!`,
        );
      }

      hasHydratedOrdersRef.current = true;
    } catch (err) {
      console.error("Failed to sync pending order notifications:", err);
    }
  }, []);

  useEffect(() => {
    void syncPendingOrderNotifications(false);

    const intervalId = window.setInterval(() => {
      void syncPendingOrderNotifications(true);
    }, 25000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [syncPendingOrderNotifications]);

  // Real-time Socket.IO listener (stable connection, never reconnects on re-render)
  useEffect(() => {
    const API_BASE = process.env.NEXT_PUBLIC_PET_ECOMMERCE_API || "http://localhost:9000";
    const socket = io(API_BASE, {
      transports: ["websocket", "polling"],
    });

    socket.on("new_order", (data: NewOrderSocketPayload) => {
      if (!data?.orderId) return;

      const isAlreadyKnown = knownOrderIdsRef.current.has(data.orderId);
      knownOrderIdsRef.current.add(data.orderId);

      const newItem: AdminNotificationItem = {
        orderId: data.orderId,
        customerName: data.arrivalName || "Khách hàng",
        createdAt: new Date(data.createdAt || Date.now()),
        totalAmount:
          typeof data.finalPrice === "number"
            ? data.finalPrice
            : typeof data.totalPrice === "number"
              ? data.totalPrice
              : undefined,
        isRead: false,
      };

      setNotifications((prev) => {
        const filtered = prev.filter((item) => item.orderId !== data.orderId);
        return [newItem, ...filtered].slice(0, 30);
      });

      if (!isAlreadyKnown) {
        const nameLabel = data.arrivalName ? ` từ ${data.arrivalName}` : "";
        showSuccessRef.current(`Có đơn hàng mới vừa được đặt${nameLabel}!`);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleNotificationClick = (item: AdminNotificationItem) => {
    const readIds = getStoredReadIds();
    readIds.add(item.orderId);
    saveStoredReadIds(readIds);

    setNotifications((prev) =>
      prev.map((n) => (n.orderId === item.orderId ? { ...n, isRead: true } : n)),
    );
    setIsNotificationDropdownOpen(false);
    router.push(`/admin/order/${item.orderId}`);
  };

  const handleMarkAllRead = () => {
    const readIds = getStoredReadIds();
    notifications.forEach((n) => readIds.add(n.orderId));
    saveStoredReadIds(readIds);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const formatNotificationTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Vừa xong";
    if (diffMins < 60) return `${diffMins} phút trước`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} giờ trước`;
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
    });
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      setIsSidebarOpen(false);
      setIsAdminMenuOpen(false);
      await Promise.allSettled([firebaseLogout(), serverLogout()]);
      showSuccess("Đăng xuất thành công");
      router.push("/login");
      router.refresh();
    } catch {
      showError("Đăng xuất thất bại. Vui lòng thử lại.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const desktopSidebarWidthClass = isSidebarCollapsed ? "lg:w-[5.5rem]" : "lg:w-80";
  const desktopContentPaddingClass = isSidebarCollapsed ? "lg:pl-[5.5rem]" : "lg:pl-80";

  return (
    <div className="min-h-screen bg-neutral-10 text-neutral-black">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-80 flex-col border-r border-neutral-20 bg-white transition-[width,transform] duration-300 lg:translate-x-0 ${desktopSidebarWidthClass} ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div
          className={`flex h-16 items-center justify-between border-b border-neutral-20 ${
            isSidebarCollapsed ? "px-2" : "px-4 lg:px-5"
          }`}
        >
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center"
            onClick={() => setIsSidebarOpen(false)}
            title="Trang chủ admin"
          >
            <Image
              src="/logo.png"
              alt="Pet Spots Admin"
              width={100}
              height={50}
              className={`h-auto transition-all ${
                isSidebarCollapsed ? "w-9 lg:w-9" : "w-24 lg:w-24"
              }`}
            />
          </Link>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className="rounded-md p-2 text-neutral-3 transition hover:bg-neutral-10 lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Đóng menu"
            >
              <FiX size={20} />
            </button>

            <button
              type="button"
              className="hidden rounded-md p-2 text-neutral-3 transition hover:bg-neutral-10 lg:inline-flex"
              onClick={() => setIsSidebarCollapsed((prev) => !prev)}
              aria-label={isSidebarCollapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
              title={isSidebarCollapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
            >
              {isSidebarCollapsed ? (
                <FiChevronsRight size={18} />
              ) : (
                <FiChevronsLeft size={18} />
              )}
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = isActivePath(pathname, item.href);
            const hasChildren = Boolean(item.children?.length);
            const isExpanded = expandedItems[item.href] ?? false;
            const showChildren = hasChildren && isExpanded && !isSidebarCollapsed;

            return (
              <div key={item.href} className="space-y-1">
                {hasChildren ? (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedItems((prev) => ({
                        ...prev,
                        [item.href]: !(prev[item.href] ?? false),
                      }))
                    }
                    title={isSidebarCollapsed ? item.label : undefined}
                    className={`flex w-full items-center rounded-xl py-4 text-[16px] font-medium transition ${
                      active
                        ? "bg-primary-1 text-white"
                        : "text-neutral-2 hover:bg-neutral-10"
                    } ${isSidebarCollapsed ? "justify-center px-2 lg:px-2" : "gap-3 px-4"}`}
                  >
                    <Icon size={18} />
                    <span className={isSidebarCollapsed ? "lg:hidden" : ""}>{item.label}</span>
                    {!isSidebarCollapsed ? (
                      <FiChevronDown
                        size={16}
                        className={`ml-auto transition ${isExpanded ? "rotate-180" : ""}`}
                      />
                    ) : null}
                  </button>
                ) : (
                  <Link
                    href={item.href}
                    onClick={() => setIsSidebarOpen(false)}
                    title={isSidebarCollapsed ? item.label : undefined}
                    className={`flex items-center rounded-xl py-4 text-[16px] font-medium transition ${
                      active
                        ? "bg-primary-1 text-white"
                        : "text-neutral-2 hover:bg-neutral-10"
                    } ${isSidebarCollapsed ? "justify-center px-2 lg:px-2" : "gap-3 px-4"}`}
                  >
                    <Icon size={18} />
                    <span className={isSidebarCollapsed ? "lg:hidden" : ""}>{item.label}</span>
                  </Link>
                )}

                {showChildren ? (
                  <div className="ml-10 space-y-1">
                    {item.children?.map((child) => {
                      const childActive = isActivePath(pathname, child.href);
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setIsSidebarOpen(false)}
                          className={`flex items-center rounded-lg px-3 py-2 text-[14px] transition ${
                            childActive
                              ? "bg-primary-6 text-primary-1"
                              : "text-neutral-4 hover:bg-neutral-10"
                          }`}
                        >
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-neutral-20 p-4">
          <Link
            href="/"
            onClick={() => setIsSidebarOpen(false)}
            title={isSidebarCollapsed ? "Trang chủ website" : undefined}
            className={`flex items-center rounded-xl py-3 text-[15px] font-medium text-neutral-2 transition hover:bg-neutral-10 ${
              isSidebarCollapsed ? "justify-center px-2 lg:px-2" : "gap-3 px-4"
            }`}
          >
            <FiHome size={18} />
            <span className={isSidebarCollapsed ? "lg:hidden" : ""}>Về trang chủ</span>
          </Link>

          <button
            type="button"
            className={`flex w-full items-center rounded-xl py-3 text-[15px] font-medium text-neutral-2 transition hover:bg-neutral-10 disabled:cursor-not-allowed disabled:opacity-60 ${
              isSidebarCollapsed ? "justify-center px-2 lg:px-2" : "gap-3 px-4"
            }`}
            aria-label="Đăng xuất"
            onClick={handleLogout}
            disabled={isLoggingOut}
            title={isSidebarCollapsed ? "Đăng xuất" : undefined}
          >
            <FiLogOut size={18} />
            <span className={isSidebarCollapsed ? "lg:hidden" : ""}>Đăng xuất</span>
          </button>
        </div>
      </aside>

      <div className={`transition-[padding] duration-300 ${desktopContentPaddingClass}`}>
        <header className="sticky top-0 z-30 border-b border-neutral-20 bg-white/95 px-4 py-2 backdrop-blur sm:px-6">
          <div className="flex min-h-12 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                className="rounded-md border border-neutral-20 p-2 text-neutral-3 transition hover:bg-neutral-10 lg:hidden"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Mở menu"
              >
                <FiMenu size={20} />
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              {/* Order Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsNotificationDropdownOpen((prev) => !prev);
                    setIsAdminMenuOpen(false);
                  }}
                  className="relative rounded-full border border-neutral-20 p-2 text-neutral-3 transition hover:bg-neutral-10"
                  aria-label="Thông báo đơn hàng"
                >
                  <FiBell size={18} />
                  {unreadCount > 0 ? (
                    <span className="price-nums absolute right-0 top-0 inline-flex min-w-4.5 translate-x-1/3 -translate-y-1/3 items-center justify-center rounded-full bg-primary-1 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  ) : null}
                </button>

                {isNotificationDropdownOpen ? (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsNotificationDropdownOpen(false)}
                    />
                    <div className="absolute right-0 z-50 mt-2 w-84 overflow-hidden rounded-2xl border border-neutral-7 bg-white shadow-xl ring-1 ring-black/5">
                      <div className="flex items-center justify-between border-b border-neutral-8 px-4 py-3">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-neutral-black">
                            Thông báo đơn hàng
                          </h3>
                          {unreadCount > 0 ? (
                            <span className="price-nums rounded-full bg-primary-6 px-2 py-0.5 text-[11px] font-semibold text-primary-1">
                              {unreadCount} mới
                            </span>
                          ) : null}
                        </div>
                        {unreadCount > 0 ? (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="text-xs font-medium text-primary-1 hover:underline"
                          >
                            Đọc tất cả
                          </button>
                        ) : null}
                      </div>

                      <div className="max-h-84 divide-y divide-neutral-8 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-8 text-center text-sm text-neutral-4">
                            Chưa có thông báo đơn hàng mới
                          </div>
                        ) : (
                          notifications.map((item) => (
                            <button
                              key={item.orderId}
                              type="button"
                              onClick={() => handleNotificationClick(item)}
                              className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-neutral-9 ${
                                !item.isRead ? "bg-primary-6/40" : "bg-white"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-1">
                                  {!item.isRead ? (
                                    <span className="h-1.5 w-1.5 rounded-full bg-primary-1" />
                                  ) : null}
                                  Đơn hàng mới
                                </span>
                                <span className="text-[11px] text-neutral-4">
                                  {formatNotificationTime(item.createdAt)}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-neutral-2">
                                Khách hàng{" "}
                                <strong className="font-semibold text-neutral-black">
                                  {item.customerName}
                                </strong>{" "}
                                vừa đặt đơn hàng mới.
                              </p>
                              <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-4">
                                <span className="truncate font-mono">
                                  #{item.orderId.slice(-8)}
                                </span>
                                {typeof item.totalAmount === "number" ? (
                                  <span className="price-nums font-semibold text-neutral-1">
                                    {item.totalAmount.toLocaleString("vi-VN")}₫
                                  </span>
                                ) : null}
                              </div>
                            </button>
                          ))
                        )}
                      </div>

                      <div className="border-t border-neutral-8 bg-neutral-9/60 px-4 py-2.5 text-center">
                        <Link
                          href="/admin/order"
                          onClick={() => setIsNotificationDropdownOpen(false)}
                          className="text-xs font-semibold text-primary-1 hover:underline"
                        >
                          Xem tất cả đơn hàng →
                        </Link>
                      </div>
                    </div>
                  </>
                ) : null}
              </div>

              {/* Admin Profile Dropdown (AD) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminMenuOpen((prev) => !prev);
                    setIsNotificationDropdownOpen(false);
                  }}
                  aria-label="Tài khoản quản trị"
                  className="flex items-center gap-2 rounded-full border border-neutral-20 bg-white px-2 py-1 transition hover:border-neutral-4 hover:bg-neutral-9"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-5 text-xs font-semibold text-primary-1">
                    AD
                  </div>
                  <span className="hidden pr-1 text-sm font-medium text-neutral-2 sm:inline">
                    Admin
                  </span>
                  <FiChevronDown
                    size={14}
                    className={`hidden pr-0.5 text-neutral-4 transition-transform sm:inline ${
                      isAdminMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isAdminMenuOpen ? (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsAdminMenuOpen(false)}
                    />
                    <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-xl border border-neutral-7 bg-white p-1.5 shadow-xl ring-1 ring-black/5">
                      <div className="border-b border-neutral-8 px-3 py-2">
                        <p className="text-xs font-bold text-neutral-black">Quản trị viên</p>
                        <p className="text-[11px] text-neutral-4">PetSpots Admin</p>
                      </div>

                      <div className="py-1">
                        <Link
                          href="/"
                          onClick={() => setIsAdminMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-neutral-2 transition hover:bg-neutral-9 hover:text-neutral-black"
                        >
                          <FiHome size={15} />
                          <span>Về trang cửa hàng</span>
                        </Link>
                        <Link
                          href="/userinfo"
                          onClick={() => setIsAdminMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-neutral-2 transition hover:bg-neutral-9 hover:text-neutral-black"
                        >
                          <FiUser size={15} />
                          <span>Thông tin cá nhân</span>
                        </Link>
                      </div>

                      <div className="border-t border-neutral-8 pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          disabled={isLoggingOut}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-primary-1 transition hover:bg-primary-6 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <FiLogOut size={15} />
                          <span>{isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}</span>
                        </button>
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </header>

        <main className="overflow-x-auto p-4 sm:p-6">{children}</main>
      </div>

      {isSidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-neutral-black/40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Đóng menu"
        />
      ) : null}
    </div>
  );
}
