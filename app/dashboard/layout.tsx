"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { House, UserCog, ChevronDown, ShieldCheck, LucideIcon, LogOut, Stethoscope } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import ConfirmModal from "@/components/ConfirmModal";
import { showMessage } from "@/components/MessageModal";
import SessionTimeoutWrapper from "@/components/SessionTimeoutWrapper";
import SessionSync from "@/components/SessionSync";
import EditUserModal from "./admin/users/EditUserModal";
import ChangeUserPasswordModal from "./admin/users/ChangeUserPasswordModal";
import { getMyProfile, updateMyProfile, changeMyPassword, UserProfile } from "./actions";

interface NavItem {
  label: string;
  onClick: () => void;
  icon?: LucideIcon;
  className?: string;
}

function NavDropdown({ label, Icon, items, isOpen, onToggle }: {
  label: string;
  Icon: LucideIcon;
  items: NavItem[];
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 text-lg font-bold px-4 py-2 rounded hover:bg-white hover:text-blue-600 transition-colors"
      >
        <Icon size={20} /> {label}
        <ChevronDown className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <ul className="absolute right-0 mt-2 w-52 bg-white border rounded shadow-lg z-50 text-gray-800 py-1 overflow-hidden">
          {items.map((item, index) => (
            <li key={item.label} className={index === items.length - 1 && items.length > 2 ? "border-t border-gray-100" : ""}>
              <button
                onClick={item.onClick}
                className={`w-full text-left px-4 py-3 hover:bg-gray-100 transition-colors flex items-center gap-2 ${item.className || ""}`}
              >
                {item.icon && <item.icon size={16} />}
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [currentUserProfile, setCurrentUserProfile] = useState<UserProfile | null>(null);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  const initialUserId = useRef<string | null>(null);
  const initializationRef = useRef(false);

  useEffect(() => {
    if (!isPending && session?.user && !initializationRef.current) {
        initialUserId.current = session.user.id;
        initializationRef.current = true;
    }
  }, [session, isPending]);

  useEffect(() => {
    if (!isPending && session?.user) {
      const enforce = async () => {
        if (session.user.active === false) {
          await showMessage("Your account is inactive. Please contact the administrator.");
          await signOut();
          router.push("/");
        }
      };
      enforce();
    }
  }, [session, isPending, router]);

  const toggleMenu = (name: string) => setOpenMenu(openMenu === name ? null : name);

  const openEditProfile = async () => {
    setOpenMenu(null);
    try {
      const targetUserId = initialUserId.current;
      const profile = await getMyProfile(targetUserId || undefined);
      if (profile) {
        setCurrentUserProfile(profile);
        setIsEditProfileOpen(true);
      } else {
        await showMessage("Failed to fetch profile");
      }
    } catch (error: any) {
      if (error.message?.includes("SessionMismatch")) {
        await showMessage("Session changed in another tab. Reloading...");
        window.location.reload();
        return;
      }
      await showMessage("Error fetching profile");
    }
  };

  const openChangePassword = async () => {
    setOpenMenu(null);
    try {
      const targetUserId = initialUserId.current;
      const profile = await getMyProfile(targetUserId || undefined);
      if (profile) {
        setCurrentUserProfile(profile);
        setIsChangePasswordOpen(true);
      } else {
        await showMessage("Failed to fetch profile");
      }
    } catch (error: any) {
      if (error.message?.includes("SessionMismatch")) {
        await showMessage("Session changed in another tab. Reloading...");
        window.location.reload();
        return;
      }
      await showMessage("Error fetching profile");
    }
  };

  const handleEditProfileSubmit = async (data: any) => {
    try {
      await updateMyProfile(data);
      setIsEditProfileOpen(false);
      router.refresh();
      await showMessage("Profile updated successfully.");
    } catch (error: any) {
      if (error.message?.includes("SessionMismatch")) {
        await showMessage("Session changed. Reloading...");
        window.location.reload();
        return;
      }
      await showMessage("Failed to update profile");
    }
  };

  const handleChangePasswordSubmit = async (userId: string, newPassword: string) => {
    try {
        await changeMyPassword(userId, newPassword);
        setIsChangePasswordOpen(false);
        await showMessage("Password changed successfully.");
    } catch (error: any) {
        if (error.message?.includes("SessionMismatch")) {
            await showMessage("Session changed. Reloading...");
            window.location.reload();
            return;
        }
        await showMessage("Failed to change password");
    }
  };

  const handleLogout = async () => {
    setOpenMenu(null);
    const confirmed = await ConfirmModal("Are you sure you want to logout?", {
      okText: "Yes, Logout",
      cancelText: "Cancel",
      okColor: "bg-red-600 hover:bg-red-700",
    });

    if (confirmed) {
      await signOut();
      router.push("/");
    }
  };

  // Nav arrays moved here to fix hoisting
  const profileItems: NavItem[] = [
    { label: "Edit My Profile", onClick: openEditProfile },
    { label: "Change Password", onClick: openChangePassword },
  ];

  // --- CHANGED: Updated links to point INSIDE /dashboard ---
  const medicalItems: NavItem[] = [
    { label: "Medical Tests", onClick: () => { router.push("/dashboard/medicaltests"); setOpenMenu(null); } },
    { label: "Test Categories", onClick: () => { router.push("/dashboard/categories"); setOpenMenu(null); } },
    { label: "Units (UOM)", onClick: () => { router.push("/dashboard/uom"); setOpenMenu(null); } },
  ];
  
  const adminItems: NavItem[] = [
    { label: "User Management", onClick: () => { router.push("/dashboard/admin/users"); setOpenMenu(null); } },
    { label: "Role Management", onClick: () => { router.push("/dashboard/admin/roles"); setOpenMenu(null); } },
  ];

  return (
    <SessionTimeoutWrapper timeoutMinutes={20} countdownSeconds={60} onLogout={async () => { await signOut(); router.push("/"); }}>
      <SessionSync />
      <div className="min-h-screen flex flex-col bg-gray-50">
        <header className="bg-blue-600 shadow px-6 py-2 flex items-center justify-between text-white border-b border-blue-500">
          <button
            onClick={() => { router.push("/dashboard"); setOpenMenu(null); }}
            className="flex items-center gap-2 text-lg font-bold px-4 py-2 rounded hover:bg-white hover:text-blue-600 transition-colors"
          >
            <House size={20} /> Home
          </button>

          <div className="flex items-center gap-6">
            {/* Medical Dropdown with pulsing "New" badge */}
            <div className="relative flex items-center">
              <NavDropdown 
                label="Medical" Icon={Stethoscope} items={medicalItems} 
                isOpen={openMenu === "medical"} onToggle={() => toggleMenu("medical")} 
              />
              <span className="absolute -right-2 -top-1 bg-yellow-400 text-black text-[10px] font-black px-1.5 py-0.5 rounded-full animate-pulse uppercase shadow-sm border border-black/10">
                New
              </span>
            </div>

            <NavDropdown label="My Profile" Icon={UserCog} items={profileItems} isOpen={openMenu === "profile"} onToggle={() => toggleMenu("profile")} />
            <NavDropdown label="Admin" Icon={ShieldCheck} items={adminItems} isOpen={openMenu === "admin"} onToggle={() => toggleMenu("admin")} />
            
            <button onClick={handleLogout} className="flex items-center gap-2 text-lg font-bold px-4 py-2 rounded hover:bg-red-700 text-red-100 transition-colors ml-2">
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* Main content now inherits the header */}
        <main className="flex-1 p-6 bg-gray-900">{children}</main>

        <footer className="bg-blue-600 text-white p-3 flex justify-between text-sm border-t border-blue-500">
          <span className="font-semibold">User: {session?.user?.name?.replace(/ user$/i, "") || session?.user?.email}</span>
          <span>© {new Date().getFullYear()} My Dashboard App</span>
        </footer>
      </div>
      <EditUserModal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} onEdit={handleEditProfileSubmit} user={currentUserProfile} title="Edit My Profile" />
      <ChangeUserPasswordModal isOpen={isChangePasswordOpen} onClose={() => setIsChangePasswordOpen(false)} onChangePassword={handleChangePasswordSubmit} user={currentUserProfile} title="Change My Password" />
    </SessionTimeoutWrapper>
  );
}