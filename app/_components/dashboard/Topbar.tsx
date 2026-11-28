"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  CheckCheck,
  AlertCircle,
  Info,
} from "lucide-react";

import { logoutAdmin } from "@/app/src/services/admin/admin.service";
import type { Admin } from "@/app/src/types/admin";

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  type?: "INFO" | "SUCCESS" | "WARNING";
}

interface TopbarProps {
  admin: Admin;
  onMenuClick: () => void;
  notifications?: AdminNotification[];
  onMarkAsRead?: (id: string) => void;
  onMarkAllAsRead?: () => void;
}

export default function Topbar({
  admin,
  onMenuClick,
  notifications = [],
  onMarkAsRead,
  onMarkAllAsRead,
}: TopbarProps) {
  const router = useRouter();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length;

  const initials = admin.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;

      if (
        notificationRef.current &&
        !notificationRef.current.contains(target)
      ) {
        setShowNotifications(false);
      }

      if (profileRef.current && !profileRef.current.contains(target)) {
        setShowProfile(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await logoutAdmin();

      setShowProfile(false);

      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      console.error("Admin logout failed:", error);

      setLogoutError(
        error instanceof Error
          ? error.message
          : "Unable to log out. Please try again.",
      );

      setLoggingOut(false);
    }
  };

  // --------------------------------------------------
  // NOTIFICATIONS
  // --------------------------------------------------

  const handleNotificationClick = (notification: AdminNotification) => {
    if (!notification.isRead) {
      onMarkAsRead?.(notification.id);
    }
  };

  const formatNotificationDate = (date: string) => {
    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) return "";

    return notificationDate.toLocaleString("en-NG", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getNotificationIcon = (type?: AdminNotification["type"]) => {
    switch (type) {
      case "SUCCESS":
        return <CheckCheck size={18} className="text-green-600" />;

      case "WARNING":
        return <AlertCircle size={18} className="text-amber-500" />;

      default:
        return <Info size={18} className="text-blue-600" />;
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-[76px] shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4 sm:px-6 lg:px-8">
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        className="flex h-10 w-10 items-center justify-center rounded-lg text-[#40516D] transition hover:bg-gray-100 md:hidden"
      >
        <Menu size={23} />
      </button>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-4 sm:gap-5">
        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifications((previous) => !previous);
              setShowProfile(false);
            }}
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={showNotifications}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-[#40516D] transition hover:bg-gray-50"
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-14 z-50 w-[300px] overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl sm:w-[360px]">
              {/* Notification header */}
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#101D3B]">
                    Notifications
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    {unreadCount} unread notification(s)
                  </p>
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllAsRead}
                    className="text-xs font-semibold text-[#3459E6] hover:underline"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              {/* Notification content */}
              <div className="max-h-[380px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-10 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-50">
                      <Bell size={23} className="text-gray-300" />
                    </div>

                    <p className="mt-3 text-sm font-medium text-[#101D3B]">
                      No notifications yet
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      New updates will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <button
                      type="button"
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className={`flex w-full gap-3 border-b border-gray-50 px-4 py-4 text-left transition hover:bg-gray-50 ${
                        !notification.isRead ? "bg-blue-50/40" : ""
                      }`}
                    >
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">
                        {getNotificationIcon(notification.type)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-[#101D3B]">
                            {notification.title}
                          </p>

                          {!notification.isRead && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                          )}
                        </div>

                        <p className="mt-1 text-xs leading-5 text-gray-500">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-[10px] text-gray-400">
                          {formatNotificationDate(notification.createdAt)}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-9 w-px bg-gray-200" />

        {/* Admin profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setShowProfile((previous) => !previous);
              setShowNotifications(false);
              setLogoutError("");
            }}
            aria-label="Admin profile menu"
            aria-expanded={showProfile}
            className="flex items-center gap-3 rounded-lg py-1 transition hover:bg-gray-50"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#818CF8] to-[#5145CD] text-xs font-bold text-white">
              {initials}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-[140px] truncate text-sm font-semibold text-[#101D3B]">
                {admin.name}
              </p>

              <p className="text-[10px] font-medium text-gray-500">
                {admin.role.replace("_", " ")}
              </p>
            </div>

            <ChevronDown
              size={17}
              className={`hidden text-gray-500 transition sm:block ${
                showProfile ? "rotate-180" : ""
              }`}
            />
          </button>

          {showProfile && (
            <div className="absolute right-0 top-14 z-50 w-56 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl">
              {/* Profile information */}
              <div className="border-b border-gray-100 px-4 py-4">
                <p className="truncate text-sm font-semibold text-[#101D3B]">
                  {admin.name}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {admin.role.replace("_", " ")}
                </p>
              </div>

              <div className="p-2">
                {/* Settings */}
                <button
                  type="button"
                  onClick={() => {
                    setShowProfile(false);
                    router.push("/admin/settings");
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-[#082B78]"
                >
                  <Settings size={17} />
                  Settings
                </button>

                {/* Logout error */}
                {logoutError && (
                  <p className="px-3 py-2 text-xs text-red-600">
                    {logoutError}
                  </p>
                )}

                {/* Logout */}
                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loggingOut ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
                  ) : (
                    <LogOut size={17} />
                  )}

                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
