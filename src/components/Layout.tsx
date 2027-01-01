import { useState, type ReactNode } from 'react';
import { ASSETS, MODULES } from '../lib/assets';
import { Link, useRouter } from '../lib/router';
import type { AppRoute } from '../lib/types';

export function MaterialIcon({
  name,
  className = '',
}: {
  name: string;
  className?: string;
}) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'image',
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-primary-soft to-surface-subtle text-primary ${className}`}
      >
        <MaterialIcon name={fallbackIcon} className="text-3xl opacity-70" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

const MODULE_ROUTES: AppRoute[] = [
  '/modules',
  '/skin-analysis',
  '/medicine-verification',
  '/report-verification',
  '/health-monitoring',
  '/nutrition-advisor',
  '/medical-assistant',
];

export function Header() {
  const { route } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileModulesOpen, setMobileModulesOpen] = useState(false);

  const isHome = route === '/';
  const isModules = MODULE_ROUTES.includes(route);
  const isAbout = route === '/about-safety';

  const closeMobile = () => {
    setMobileOpen(false);
    setMobileModulesOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg h-[64px] md:h-[72px] flex items-center justify-between gap-gutter-lg">
        <Link
          to="/"
          onClick={closeMobile}
          className="inline-flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-control p-gutter-xs whitespace-nowrap shrink-0"
          aria-label="JANE 21 Home"
        >
          <SafeImage
            src={ASSETS.logo}
            alt="JANE 21 logo"
            fallbackIcon="health_and_safety"
            className="w-10 h-10 md:w-11 md:h-11 rounded-full object-cover object-top bg-primary-soft border-2 border-accent/60 shrink-0"
          />
          <span className="font-headline text-headline-md text-navy tracking-tight">JANE 21</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-sm">
          <Link
            to="/"
            className={`min-h-[44px] px-gutter-md inline-flex items-center rounded-control text-label-md whitespace-nowrap shrink-0 transition-colors duration-control ease-out ${
              isHome ? 'text-primary bg-primary-soft' : 'text-on-surface hover:bg-surface-subtle'
            }`}
            aria-current={isHome ? 'page' : undefined}
          >
            Home
          </Link>

          <div className="relative group">
            <Link
              to="/modules"
              className={`min-h-[44px] px-gutter-md inline-flex items-center gap-gutter-xs rounded-control text-label-md whitespace-nowrap shrink-0 transition-colors duration-control ease-out ${
                isModules ? 'text-primary bg-primary-soft' : 'text-on-surface hover:bg-surface-subtle'
              }`}
              aria-current={route === '/modules' ? 'page' : undefined}
            >
              <span>Modules</span>
              <MaterialIcon name="expand_more" className="text-body-md" />
            </Link>
            <div className="hidden group-hover:block group-focus-within:block absolute left-0 top-full pt-gutter-xs w-72 z-50">
              <div className="bg-surface border border-border rounded-card p-gutter-sm jane-shadow flex flex-col gap-gutter-xs">
                {MODULES.map((mod) => (
                  <Link
                    key={mod.id}
                    to={mod.route as AppRoute}
                    className={`min-h-[44px] px-gutter-md py-gutter-sm rounded-control text-body-sm flex items-center gap-gutter-sm transition-colors duration-control ${
                      route === mod.route
                        ? 'bg-primary-soft text-primary font-bold'
                        : 'text-on-surface hover:bg-primary-soft hover:text-primary'
                    }`}
                  >
                    <MaterialIcon name={mod.icon} className="text-primary text-headline-md shrink-0" />
                    <span className="truncate">{mod.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <Link
            to="/about-safety"
            className={`min-h-[44px] px-gutter-md inline-flex items-center rounded-control text-label-md whitespace-nowrap shrink-0 transition-colors duration-control ease-out ${
              isAbout ? 'text-primary bg-primary-soft' : 'text-on-surface hover:bg-surface-subtle'
            }`}
            aria-current={isAbout ? 'page' : undefined}
          >
            About and Safety
          </Link>

          <Link
            to="/user-details"
            className={`min-h-[44px] px-gutter-md inline-flex items-center rounded-control text-label-md whitespace-nowrap shrink-0 transition-colors duration-control ease-out ${
              route === '/user-details'
                ? 'text-primary bg-primary-soft'
                : 'text-on-surface hover:bg-surface-subtle'
            }`}
            aria-current={route === '/user-details' ? 'page' : undefined}
          >
            Profile
          </Link>

          <Link
            to="/login"
            className="min-h-[44px] px-gutter-md inline-flex items-center rounded-control border border-border text-label-md text-primary hover:bg-primary-soft whitespace-nowrap shrink-0 transition-colors duration-control ease-out"
          >
            Demo Login
          </Link>
        </nav>

        <div className="md:hidden flex items-center gap-gutter-xs shrink-0">
          {isModules && route !== '/modules' ? (
            <Link
              to="/modules"
              onClick={closeMobile}
              className="min-h-[44px] px-gutter-md inline-flex items-center justify-center rounded-control border border-border bg-surface text-label-md text-navy hover:bg-surface-subtle whitespace-nowrap"
            >
              Modules
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-control border border-border text-navy hover:bg-surface-subtle"
            >
              <MaterialIcon name={mobileOpen ? 'close' : 'menu'} />
            </button>
          )}
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-surface border-t border-border px-gutter-md py-gutter-sm flex flex-col gap-gutter-xs"
        >
          <Link
            to="/"
            onClick={closeMobile}
            className={`min-h-[44px] px-gutter-md flex items-center rounded-control text-label-md ${
              isHome ? 'text-primary bg-primary-soft' : 'text-on-surface'
            }`}
          >
            Home
          </Link>
          <div className="flex flex-col">
            <div className="flex items-center justify-between">
              <Link
                to="/modules"
                onClick={closeMobile}
                className={`flex-1 min-h-[44px] px-gutter-md flex items-center rounded-control text-label-md ${
                  isModules ? 'text-primary bg-primary-soft' : 'text-on-surface'
                }`}
              >
                Modules
              </Link>
              <button
                type="button"
                aria-label="Toggle module links"
                aria-expanded={mobileModulesOpen}
                onClick={() => setMobileModulesOpen((v) => !v)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-navy rounded-control hover:bg-surface-subtle"
              >
                <MaterialIcon name={mobileModulesOpen ? 'expand_less' : 'expand_more'} />
              </button>
            </div>
            {mobileModulesOpen && (
              <div className="pl-gutter-md flex flex-col gap-gutter-xs py-gutter-xs">
                {MODULES.map((mod) => (
                  <Link
                    key={mod.id}
                    to={mod.route as AppRoute}
                    onClick={closeMobile}
                    className="min-h-[40px] px-gutter-sm flex items-center gap-gutter-sm rounded-control text-body-sm text-secondary-text hover:text-primary"
                  >
                    <MaterialIcon name={mod.icon} className="text-primary text-body-md" />
                    <span>{mod.title}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link
            to="/about-safety"
            onClick={closeMobile}
            className={`min-h-[44px] px-gutter-md flex items-center rounded-control text-label-md ${
              isAbout ? 'text-primary bg-primary-soft' : 'text-on-surface'
            }`}
          >
            About and Safety
          </Link>
          <Link
            to="/user-details"
            onClick={closeMobile}
            className={`min-h-[44px] px-gutter-md flex items-center rounded-control text-label-md ${
              route === '/user-details' ? 'text-primary bg-primary-soft' : 'text-on-surface'
            }`}
          >
            User Details
          </Link>
          <Link
            to="/login"
            onClick={closeMobile}
            className="min-h-[44px] px-gutter-md flex items-center rounded-control text-label-md text-accent"
          >
            Demo Login
          </Link>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-navy text-on-navy border-t border-navy-soft">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md md:gap-gutter-lg">
        <div className="flex items-center gap-gutter-sm shrink-0">
          <SafeImage
            src={ASSETS.logo}
            alt="JANE 21 logo"
            fallbackIcon="health_and_safety"
            className="w-10 h-10 rounded-full object-cover object-top bg-primary-soft border-2 border-accent/60 shrink-0"
          />
          <span className="font-headline text-headline-md text-on-navy">JANE 21</span>
        </div>
        <p className="text-body-sm text-on-navy/90 max-w-2xl">
          JANE 21 gives general information only. It is not a diagnosis or medical advice. Confirm
          with a doctor or pharmacist. In an emergency, seek urgent medical help.
        </p>
      </div>
    </footer>
  );
}

export function PageShell({
  children,
  hideHeader = false,
  centerMain = false,
}: {
  children: ReactNode;
  hideHeader?: boolean;
  centerMain?: boolean;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background font-body">
      {!hideHeader && <Header />}
      <main
        className={`flex-1 bg-cover bg-center bg-no-repeat md:bg-fixed jane-bg-botanical ${
          centerMain ? 'flex flex-col justify-center' : ''
        }`}
      >
        {children}
      </main>
      <Footer />
    </div>
  );
}

export function ModuleBanner({
  title,
  description,
  mobileDescription,
  image,
  imageAlt,
  breadcrumbLabel,
  parentLabel = 'Modules',
  parentRoute = '/modules',
  hideImageOnMobile = false,
  hideBreadcrumbOnMobile = false,
}: {
  title: string;
  description: string;
  mobileDescription?: string;
  image: string;
  imageAlt: string;
  breadcrumbLabel: string;
  parentLabel?: string;
  parentRoute?: AppRoute;
  hideImageOnMobile?: boolean;
  hideBreadcrumbOnMobile?: boolean;
}) {
  return (
    <div className="bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-center">
      <div className="lg:col-span-9 flex flex-col gap-gutter-xs">
        <nav
          aria-label="Breadcrumb"
          className={`${
            hideBreadcrumbOnMobile ? 'hidden lg:flex' : 'flex'
          } flex-wrap items-center gap-gutter-xs text-body-sm text-secondary-text`}
        >
          <Link to="/" className="text-accent hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={parentRoute} className="text-accent hover:underline">
            {parentLabel}
          </Link>
          <span aria-hidden="true">/</span>
          <span>{breadcrumbLabel}</span>
        </nav>
        <h1 className="font-headline text-headline-xl-mobile lg:text-headline-xl text-navy text-balance">
          {title}
        </h1>
        {mobileDescription ? (
          <>
            <p className="text-body-sm text-secondary-text lg:hidden">{mobileDescription}</p>
            <p className="hidden lg:block text-body-md text-secondary-text max-w-2xl">
              {description}
            </p>
          </>
        ) : (
          <p className="text-body-md text-secondary-text max-w-2xl">{description}</p>
        )}
      </div>
      <div className={`lg:col-span-3 ${hideImageOnMobile ? 'hidden lg:flex' : 'flex'} lg:justify-end`}>
        <SafeImage
          src={image}
          alt={imageAlt}
          className="w-full h-32 lg:w-48 lg:h-28 object-cover rounded-control border border-border"
        />
      </div>
    </div>
  );
}

export function SafetyNotice({
  text,
  icon = 'shield',
}: {
  text: string;
  icon?: string;
}) {
  return (
    <div
      role="note"
      className="p-gutter-md rounded-control bg-primary-soft border border-border text-navy flex items-start gap-gutter-sm"
    >
      <MaterialIcon name={icon} className="text-primary shrink-0 mt-0.5" />
      <p className="text-body-sm">{text}</p>
    </div>
  );
}

export function PreviewStateBar<T extends string>({
  options,
  active,
  onSelect,
  label = 'Preview state:',
}: {
  options: { id: T; label: string }[];
  active: T;
  onSelect: (id: T) => void;
  label?: string;
}) {
  return (
    <div
      className="bg-surface border border-border rounded-control p-gutter-sm flex flex-wrap items-center gap-gutter-xs"
      role="region"
      aria-label="Module UI state switcher"
    >
      <span className="text-label-sm text-secondary-text px-gutter-sm">{label}</span>
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onSelect(opt.id)}
          className={`min-h-[36px] px-gutter-md rounded-control text-label-sm whitespace-nowrap shrink-0 transition-colors duration-control ${
            active === opt.id
              ? 'bg-primary text-on-primary'
              : 'bg-surface-subtle text-navy hover:bg-primary-soft'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function ProfileContextNote({ profileName, allergies }: { profileName: string; allergies?: string }) {
  return (
    <div className="bg-surface/90 border border-border rounded-control px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm text-body-sm">
      <span className="inline-flex items-center gap-gutter-xs text-secondary-text">
        <MaterialIcon name="person" className="text-primary text-body-md shrink-0" />
        <span>
          Using profile context: <strong className="text-navy">{profileName || 'Sample Visitor'}</strong>
          {allergies && allergies.trim() ? ` · Allergies: ${allergies}` : ''}
        </span>
      </span>
      <Link to="/user-details" className="text-label-sm text-accent hover:underline whitespace-nowrap">
        Edit profile
      </Link>
    </div>
  );
}
