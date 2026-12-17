import { Menu, Search, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";

interface AdminHeaderProps {
  onMenuClick: () => void;
}

const AdminHeader = ({ onMenuClick }: AdminHeaderProps) => {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-cream/95 text-espresso backdrop-blur">
      <div className="flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="rounded-xl p-2 text-muted transition hover:bg-winter hover:text-espresso lg:hidden"
          >
            <Menu size={22} />
          </button>

          <div className="lg:hidden">
            <h1 className="font-serif text-xl tracking-wide">
              CHIRO
            </h1>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <button
            className="
              hidden rounded-full border border-line
              p-2.5 text-muted transition
              hover:border-winter hover:bg-winter hover:text-espresso
              sm:block
            "
          >
            <Search size={18} />
          </button>

          {/* Admin */}
          <button
            className="
              flex items-center gap-2 rounded-full
              border border-line bg-white
              px-3 py-2 transition
              hover:border-winter hover:bg-winter/40
            "
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-cream">
              <UserRound size={16} />
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-xs font-medium text-espresso">
                {t("admin.header.admin")}
              </p>

              <p className="text-[10px] text-muted">
                {t("admin.header.administrator")}
              </p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;