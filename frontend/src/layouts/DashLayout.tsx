
import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

import Header from "../components/header/Header";
import { ThemeProvider } from "../context/ThemeContext";
import { useAuth } from "../context/authContext";

import {
  LayoutDashboard,
  Settings,
  ChevronDown,
  ChevronRight,
  X,
  Tractor,
  Building2,
  Syringe,
  Headset,
  Stethoscope,
  ShieldCheck,
  Cpu,
  Bell,
  MapPin,
  Map,
  Dna,
} from "lucide-react";

type MenuItem = {
  title: string;
  icon: typeof LayoutDashboard;
  link?: string;
  role?: string[];
  submenu?: {
    title: string;
    link: string;
    icon?: typeof LayoutDashboard;
    niveau_id?: number;
  }[];
};

const menuItems: MenuItem[] = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    link: "/dashboard",
    
  },
  {
    title: "Fermes",
    icon: Tractor,
    link: "/farms",
    
  },
  {
    title: "Bâtiments",
    icon: Building2,
    link: "/buildings",
   
  },
  {
    title: "Effectif",
    icon: Tractor,
    link: "/effectifs",
    role: ["fermier"],
  },
  {
    title: "Vaccinations",
    icon: Syringe,
    link: "/vaccinations",
    role: ["admin", "fermier"],
  },

  {
    title: "Rapport",
    icon: Syringe,
    link: "/rapports",
    role: ["admin", "veterinaire", "fermier"],
  },


  {
    title: "Intervention",
    icon: Stethoscope,
    link: "/interventions",
    role: ["admin", "veterinaire", "fermier"],
  },

  {
    title: "Supports",
    icon: Headset,
    link: "/supports",
    role: ["admin", "veterinaire", "fermier"],
   
  },
  {
    title: "Admin",
    icon: ShieldCheck,
    role: ["admin"],
    submenu: [
      {
        title: "Admin Page",
        icon: LayoutDashboard,
        link: "/admin/",
        
      },
      {
        title: "Device",
        icon: Cpu,
        link: "/admin/devices",
        
      },
      {
        title: "Alert",
        icon: Bell,
        link: "/admin/alerts",
        
      },
      {
        title: "Vaccin",
        icon: Syringe,
        link: "/admin/vaccins",
        
      },
      {
        title: "Pays",
        icon: Map,
        link: "/admin/pays",
        
      },
      {
        title: "Ville",
        icon: MapPin,
        link: "/admin/villes",
        
      },
      {
        title: "Souche",
        icon: Dna,
        link: "/admin/souche",
        //level: 3,
      },

      {
        title: "Utilisiateurs",
        icon: Dna,
        link: "/admin/users",
        //niveau_id: 5,
      },
    ],
  },
  {
    title: "Paramètres",
    icon: Settings,
    link: "/settings",
  },
];

type LayoutProps = {
  children: ReactNode;
};

export default function DashLayout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const { role, niveau_id,  loading } = useAuth();

console.log("Role :", role);
console.log("Niveau ID :", niveau_id);
console.log("Type :", typeof niveau_id);

  const location = useLocation();

  // Vérifier si le compte est actif
 // const isActive = actif === true;

 const isActive = true;

  // Vérifier les autorisations par rôle
  const hasRoleAccess = (item: MenuItem) => {
    if (!item.role) return true;

    if (!role) return false;

    return item.role.some(
      (allowedRole) =>
        allowedRole.toLowerCase() === role.trim().toLowerCase()
    );
  };

  const visibleMenuItems = menuItems.filter(hasRoleAccess);

  // Filtrer les sous-menus selon le niveau
 const getVisibleSubmenus = (item: MenuItem) => {
  return item.submenu?.filter((subItem) => {
    // Aucun niveau requis : visible pour tous
    if (subItem.niveau_id == null) return true;

    // Niveau requis : vérifier le niveau de l'utilisateur
    if (niveau_id == null) return false;
    
    return niveau_id >= subItem.niveau_id;
  });
};

  // Ouvrir / fermer les sous-menus
  const toggleMenu = (title: string) => {
    setOpenMenus((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  // Fermer la sidebar après navigation
  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  // Vérifier si un lien est actif
  const isLinkActive = (link?: string) => {
    if (!link) return false;

    if (link === "/admin/") {
      return location.pathname === "/admin";
    }

    return (
      location.pathname === link ||
      location.pathname.startsWith(link + "/")
    );
  };

  // Vérifier si un sous-menu contient la page actuelle
  const hasActiveSubmenu = (item: MenuItem) => {
    return item.submenu?.some((subItem) =>
      isLinkActive(subItem.link)
    ) ?? false;
  };

  return (
    <ThemeProvider>
      <div className="flex h-screen overflow-hidden bg-gray-100">

        {/* Overlay mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={closeSidebar}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed top-0 left-0 z-50 h-full w-72
            bg-gray-900 text-white
            transform transition-transform duration-300
            lg:static lg:translate-x-0
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          `}
        >

          {/* Logo */}
          <div className="flex h-16 items-center justify-between border-b border-gray-800 px-6">

            <div className="text-center text-lg font-bold">
              <Link
                to="/"
                onClick={closeSidebar}
                className="tracking-wide text-white"
              >
                Avitrack
              </Link>
            </div>

            {/* Fermer le menu mobile */}
            <button
              type="button"
              aria-label="Fermer le menu"
              className="rounded-lg p-1 transition hover:bg-gray-800 lg:hidden"
              onClick={closeSidebar}
            >
              <X size={24} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="h-[calc(100%-64px)] space-y-2 overflow-y-auto p-4">

            {loading ? (
              <p className="px-4 py-2 text-sm text-gray-400">
                Chargement des accès...
              </p>
            ) : !isActive ? (
              <p className="px-4 py-2 text-sm text-red-400">
                Votre compte est inactif.
              </p>
            ) : (
              visibleMenuItems.map((item) => {
                const Icon = item.icon;

                const isOpen =
                  !!openMenus[item.title] ||
                  hasActiveSubmenu(item);

                const visibleSubmenus = getVisibleSubmenus(item);

                const active = isLinkActive(item.link);

                return (
                  <div key={item.title}>

                    {/* Menu principal */}
                    {item.submenu ? (

                      visibleSubmenus && visibleSubmenus.length > 0 ? (

                        <button
                          type="button"
                          onClick={() => toggleMenu(item.title)}
                          aria-expanded={isOpen}
                          className={`
                            group flex w-full items-center justify-between
                            rounded-lg px-4 py-3
                            transition-all duration-200
                            ${
                              isOpen
                                ? "bg-gray-800 text-white"
                                : "text-gray-300 hover:bg-gray-800 hover:text-white"
                            }
                          `}
                        >
                          <span className="flex items-center gap-3">

                            <Icon
                              size={20}
                              className={`
                                shrink-0 transition-colors
                                ${
                                  isOpen
                                    ? "text-blue-400"
                                    : "text-gray-400 group-hover:text-blue-400"
                                }
                              `}
                            />

                            <span>{item.title}</span>
                          </span>

                          {isOpen ? (
                            <ChevronDown
                              size={18}
                              className="text-blue-400"
                            />
                          ) : (
                            <ChevronRight
                              size={18}
                              className="text-gray-400"
                            />
                          )}
                        </button>

                      ) : null

                    ) : (

                      <Link
                        to={item.link ?? "/dashboard"}
                        onClick={closeSidebar}
                        className={`
                          group flex w-full items-center gap-3
                          rounded-lg px-4 py-3
                          transition-all duration-200
                          ${
                            active
                              ? "bg-blue-600 text-white shadow-md"
                              : "text-gray-300 hover:bg-gray-800 hover:text-white"
                          }
                        `}
                      >
                        <Icon
                          size={20}
                          className={`
                            shrink-0 transition-colors
                            ${
                              active
                                ? "text-white"
                                : "text-gray-400 group-hover:text-blue-400"
                            }
                          `}
                        />

                        <span>{item.title}</span>
                      </Link>
                    )}

                    {/* Sous-menu filtré */}
                    {item.submenu &&
                      isOpen &&
                      visibleSubmenus &&
                      visibleSubmenus.length > 0 && (

                      <div className="mt-2 ml-5 space-y-1 border-l border-gray-700 pl-4">

                        {visibleSubmenus.map((subItem) => {
                          const SubIcon = subItem.icon;

                          const subActive = isLinkActive(subItem.link);

                          return (
                            <Link
                              key={subItem.link}
                              to={subItem.link}
                              onClick={closeSidebar}
                              className={`
                                group flex items-center gap-3
                                rounded-md px-3 py-2
                                text-sm transition-all duration-200
                                ${
                                  subActive
                                    ? "bg-blue-600/20 text-blue-400"
                                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                                }
                              `}
                            >
                              {SubIcon && (
                                <SubIcon
                                  size={16}
                                  className={`
                                    shrink-0 transition-colors
                                    ${
                                      subActive
                                        ? "text-blue-400"
                                        : "text-gray-500 group-hover:text-blue-400"
                                    }
                                  `}
                                />
                              )}

                              <span>{subItem.title}</span>

                            </Link>
                          );
                        })}

                      </div>
                    )}

                  </div>
                );
              })
            )}

          </nav>
        </aside>

        {/* Contenu principal */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

          <Header
            onToggle={() => {
              setSidebarOpen((prev) => !prev);
            }}
          />

          <main className="flex-1 overflow-y-auto p-4 lg:p-6">
            {children}
          </main>

          {/* Footer */}
          <footer
            className="
              flex h-14 shrink-0 items-center justify-center
              border-t bg-white text-sm text-gray-500
            "
          >
            © 2026 Avitrack Solutions
          </footer>

        </div>
      </div>
    </ThemeProvider>
  );
}
