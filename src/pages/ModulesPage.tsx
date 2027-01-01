import { MODULES } from '../lib/assets';
import { Link } from '../lib/router';
import type { AppRoute } from '../lib/types';
import { MaterialIcon, PageShell, SafeImage } from '../components/Layout';

export function ModulesPage() {
  return (
    <PageShell>
      <div className="py-gutter-lg md:py-section">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <div className="bg-surface/95 border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-sm">
            <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs text-body-sm text-secondary-text">
              <Link to="/" className="text-primary font-bold hover:underline">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span>Modules</span>
            </nav>
            <h1 className="font-headline text-headline-xl-mobile lg:text-headline-xl text-navy">
              All six JANE 21 modules
            </h1>
            <p className="text-body-md text-secondary-text max-w-2xl">
              Open any module directly—no login or account required. Each card lists what you need
              to provide.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
            {MODULES.map((mod) => (
              <article
                key={mod.id}
                className="group bg-surface border border-border rounded-card p-gutter-md lg:p-gutter-lg jane-shadow jane-card-hover flex flex-col justify-between gap-gutter-md h-full"
              >
                <div className="flex flex-col gap-gutter-md">
                  <div className="rounded-control overflow-hidden border border-border aspect-[4/3] bg-surface-subtle">
                    <SafeImage
                      src={mod.image}
                      alt={mod.imageAlt}
                      fallbackIcon={mod.icon}
                      className={`w-full h-full object-cover jane-card-img ${
                        mod.id === 'assistant' ? 'object-top' : ''
                      }`}
                    />
                  </div>
                  <h2 className="font-headline text-headline-md text-navy">{mod.title}</h2>
                  <p className="text-body-sm text-secondary-text">{mod.modulesDesc}</p>
                  <div className="bg-surface-subtle rounded-control p-gutter-md flex flex-col gap-gutter-xs">
                    <span className="text-label-sm font-bold text-navy">What you need to provide:</span>
                    <ul className="text-body-sm text-secondary-text flex flex-col gap-gutter-xs">
                      {mod.requirements.map((req) => (
                        <li key={req.text} className="flex items-center gap-gutter-xs">
                          <MaterialIcon name={req.icon} className="text-primary text-body-md shrink-0" />
                          <span>{req.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <Link
                  to={mod.route as AppRoute}
                  className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-control text-label-md hover:bg-primary-hover transition-colors duration-control w-full"
                >
                  <span>Open module</span>
                  <MaterialIcon name="arrow_forward" className="text-body-md" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
