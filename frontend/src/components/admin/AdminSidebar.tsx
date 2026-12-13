import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  ShoppingBag,
  Tags,
  Tag,
  ShoppingCart,
  Users,
  Settings,
  LogOut,
  X,
  Image,
  Megaphone,
} from "lucide-react";


import { useAuth } from "../../context/AuthContext";

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const AdminSidebar = ({
  isOpen,
  onClose,
}: AdminSidebarProps) => {
  const navigate = useNavigate();

  const { logoutAdmin } = useAuth();

  const menuItems = [
    {
      label: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      label: "Products",
      path: "/admin/products",
      icon: ShoppingBag,
    },
    {
      label: "Categories",
      path: "/admin/categories",
      icon: Tags,
    },
    {
      label: "Promotions",
      path: "/admin/promotions",
      icon: Tag,
    },
    {
      label: "Orders",
      path: "/admin/orders",
      icon: ShoppingCart,
    },
    {
      label: "Users",
      path: "/admin/users",
      icon: Users,
    },
    {
  label: "Hero Images",
  path: "/admin/hero",
  icon: Image,
},
    {
      label: "Poster",
      path: "/admin/poster",
      icon: Megaphone,
    },
  ];

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    logoutAdmin();

    onClose();

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <>
      {/* Mobile Overlay */}

      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-espresso/20 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50 h-screen w-72
          border-r border-line
          bg-cream
          transition-transform duration-300
          lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Brand */}

        <div className="flex h-20 items-center justify-between border-b border-line px-6">
          <div>
            <h1 className="font-serif text-2xl tracking-wide text-espresso">
              CHIRO
            </h1>

            <p className="mt-0.5 text-[10px] uppercase tracking-[0.25em] text-muted">
              Admin Panel
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-full p-2 text-muted transition hover:bg-winter hover:text-espresso lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}

        <div className="flex h-[calc(100vh-5rem)] flex-col px-4 py-6">
          <nav className="space-y-1">
            <p className="mb-3 px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
              Main Menu
            </p>

            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/admin"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `
                    flex items-center gap-3 rounded-xl px-4 py-3
                    text-sm transition-all duration-200
                    ${
                      isActive
                        ? "bg-winter text-espresso"
                        : "text-muted hover:bg-winter/60 hover:text-espresso"
                    }
                    `
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={18}
                        strokeWidth={
                          isActive ? 2 : 1.7
                        }
                      />

                      <span>
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Bottom */}

          <div className="mt-auto space-y-1 border-t border-line pt-4">
            <NavLink
              to="/admin/settings"
              onClick={onClose}
              className={({ isActive }) =>
                `
                flex items-center gap-3 rounded-xl px-4 py-3
                text-sm transition
                ${
                  isActive
                    ? "bg-winter text-espresso"
                    : "text-muted hover:bg-winter/60 hover:text-espresso"
                }
                `
              }
            >
              <Settings size={18} />

              <span>
                Settings
              </span>
            </NavLink>

            {/* Logout */}

            <button
              type="button"
              onClick={handleLogout}
              className="
                flex w-full items-center gap-3 rounded-xl
                px-4 py-3 text-sm text-muted
                transition hover:bg-winter/60 hover:text-espresso
              "
            >
              <LogOut size={18} />

              <span>
                Logout
              </span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
