"use client";
import { useCmsContent, useCmsImage, useCmsText } from "@/components/CmsContent";


import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useScmcLocale, stripLocale, localePath } from "@/lib/locale-client";
import { ServicesNavMenu } from "@/components/ServicesNavMenu";

export function SCMCHeaderV10() {
  const cmsText = useCmsText();
  const logo = useCmsImage('siteSettings', 'logo', '/assets/smilecare-official/brand/logo.png');
  const siteSettings = useCmsContent()?.siteSettings;
  const settingText = (field: string, fallback: string) => typeof siteSettings?.[field] === "string" ? siteSettings[field] as string : fallback;
  const currentPathname = usePathname();
  const isStudio = currentPathname?.startsWith("/studio");

  const { locale, ar, pathname, href } = useScmcLocale();
  const clinicName = typeof siteSettings?.[ar ? "clinicNameAr" : "clinicNameEn"] === "string" ? siteSettings[ar ? "clinicNameAr" : "clinicNameEn"] as string : cmsText("Smile Care Medical Center", "مركز سمايل كير الطبي");
  const base = stripLocale(pathname);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("scmc-theme");
    const initial =
      saved === "dark" || saved === "light"
        ? saved
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    document.documentElement.dataset.theme = initial;
    const themeTimer = window.setTimeout(() => setTheme(initial), 0);
    return () => window.clearTimeout(themeTimer);
  }, []);

  useEffect(() => {
    const closeTimer = window.setTimeout(() => setMenuOpen(false), 0);
    return () => window.clearTimeout(closeTimer);
  }, [pathname]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("scmc-theme", next);
    document.documentElement.dataset.theme = next;
  };

  const labels = ar
    ? {
        home: cmsText("Home", "الرئيسية"),
        services: cmsText("Services", "الخدمات"),
        doctors: cmsText("Doctors", "الأطباء"),
        about: cmsText("About", "من نحن"),
        blog: cmsText("Blog", "المدونة"),
        contact: cmsText("Contact", "تواصل معنا"),
        allServices: cmsText("View all services", "عرض جميع الخدمات"),
        servicesMenu: cmsText("Toggle submenu", "فتح قائمة الخدمات"),
        book: settingText("headerCtaAr", cmsText("Book appointment", "احجز موعداً")),
        navigation: cmsText("Primary navigation", "التنقل الرئيسي"),
        theme: theme === "dark" ? cmsText("Light mode", "الوضع الفاتح") : cmsText("Dark mode", "الوضع الداكن"),
      }
    : {
        home: cmsText("Home", "الرئيسية"),
        services: cmsText("Services", "الخدمات"),
        doctors: cmsText("Doctors", "الأطباء"),
        about: cmsText("About", "من نحن"),
        blog: cmsText("Blog", "المدونة"),
        contact: cmsText("Contact", "تواصل معنا"),
        allServices: cmsText("View all services", "عرض جميع الخدمات"),
        servicesMenu: cmsText("Toggle submenu", "فتح قائمة الخدمات"),
        book: settingText("headerCtaEn", cmsText("Book appointment", "احجز موعداً")),
        navigation: cmsText("Primary navigation", "التنقل الرئيسي"),
        theme: theme === "dark" ? cmsText("Light mode", "الوضع الفاتح") : cmsText("Dark mode", "الوضع الداكن"),
      };

  const navOverrides = (ar ? siteSettings?.headerNavAr : siteSettings?.headerNavEn) as string[] | undefined;
  // Content saved before the "Journal" -> "Blog" rename may still hold the old label.
  const blogOverride = navOverrides?.[4] && navOverrides[4].trim().toLowerCase() !== "journal" ? navOverrides[4] : undefined;
  const navItems = [
    ["/", navOverrides?.[0] || labels.home],
    ["/services", navOverrides?.[1] || labels.services],
    ["/doctors", navOverrides?.[2] || labels.doctors],
    ["/about", navOverrides?.[3] || labels.about],
    ["/blog", blogOverride || labels.blog],
    ["/contact", navOverrides?.[5] || labels.contact],
  ] as const;

  return (
    <header className="scmc-header" data-menu-open={menuOpen ? "true" : "false"} style={isStudio ? { position: "relative", top: 0, left: 0, right: 0, transform: "none", margin: "12px auto" } : undefined}>
      <Link className="scmc-header__brand" href={href("/")} aria-label={cmsText("Smile Care home", "الرئيسية")}>
        <img src={logo} alt={clinicName} />
      </Link>

      <nav className="scmc-header__nav" aria-label={labels.navigation}>
        {navItems.map(([path, label]) => {
          const active = base === path || (path !== "/" && base.startsWith(path));
          if (path === "/services") {
            return (
              <ServicesNavMenu
                key={path}
                label={label}
                active={active}
                ar={ar}
                href={href}
                allLabel={labels.allServices}
                toggleLabel={labels.servicesMenu}
              />
            );
          }
          return (
            <Link key={path} className={active ? "is-active" : ""} href={href(path)}>
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="scmc-header__actions">
        <a className="scmc-header__phone scmc-ltr-value" href={`tel:${settingText("phone", "+971 7 228 2080").replace(/\D/g, "")}`} dir="ltr"><bdi>{settingText("phone", "+971 7 228 2080")}</bdi></a>
        <Link
          className="scmc-header__icon scmc-header__locale"
          href={localePath(base, locale === "ar" ? "en" : "ar")}
          aria-label={locale === "ar" ? "English" : "العربية"}
        >
          {locale === "ar" ? "EN" : "AR"}
        </Link>
        <button className="scmc-header__icon" type="button" onClick={toggleTheme} aria-label={labels.theme}>
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <Link className="scmc-header__book" href={href("/contact#appointment")}>{labels.book}</Link>
        <button
          className="scmc-header__icon scmc-header__menu"
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? (cmsText("Close menu", "إغلاق القائمة")) : (cmsText("Open menu", "فتح القائمة"))}
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </header>
  );
}
