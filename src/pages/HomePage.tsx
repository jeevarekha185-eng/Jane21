import { ASSETS, MODULES } from '../lib/assets';
import { Link } from '../lib/router';
import type { AppRoute } from '../lib/types';
import { MaterialIcon, PageShell, SafeImage } from '../components/Layout';
import { ModuleBadgeSvg } from '../components/ModuleIcons';

export function HomePage() {
  return (
    <PageShell>
      {/* 1. Hero Section */}
      <section className="py-gutter-xl lg:py-section-lg bg-surface/75 border-b border-border">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-md lg:gap-gutter-lg anim-fade-up">
            <div className="inline-flex items-center gap-gutter-xs self-start px-gutter-md py-gutter-xs rounded-full bg-primary-soft text-primary text-label-sm">
              <MaterialIcon name="verified_user" className="text-body-sm" />
              <span>Educational AI Healthcare Support</span>
            </div>
            <h1 className="font-headline text-headline-xl-mobile lg:text-headline-xl text-navy text-balance">
              Understand your health information more clearly
            </h1>
            <p className="text-body-md text-secondary-text max-w-prose text-pretty">
              JANE 21 brings six calm, plain-language AI tools together to help you review skin
              concerns, compare prescriptions with medicine packs, read lab reports, track values
              over time, and explore general nutrition guidance.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-gutter-sm sm:gap-gutter-md pt-gutter-xs">
              <Link
                to="/"
                sectionId="modules-grid"
                className="group inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-control text-label-lg hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 transition-colors duration-control"
              >
                <span>Explore modules</span>
                <MaterialIcon
                  name="arrow_forward"
                  className="text-headline-md transition-transform duration-control group-hover:translate-x-1"
                />
              </Link>
              <Link
                to="/"
                sectionId="how-it-works"
                className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm bg-surface text-primary border border-border rounded-control text-label-lg hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 transition-colors duration-control"
              >
                <span>How it works</span>
              </Link>
            </div>
            <p className="text-body-sm text-secondary-text flex items-center gap-gutter-xs">
              <MaterialIcon name="info" className="text-primary text-body-md shrink-0" />
              <span>Informational only — does not diagnose or replace a doctor or pharmacist.</span>
            </p>
          </div>

          <div className="lg:col-span-6 relative anim-fade-in">
            <div className="relative rounded-card overflow-hidden border border-border jane-shadow bg-surface-subtle">
              <SafeImage
                src={ASSETS.heroDoctor}
                alt="Anime doctor illustration in emerald-and-gold clinical palette"
                fallbackIcon="medical_services"
                className="w-full h-56 sm:h-72 lg:h-auto object-cover object-top lg:aspect-[4/3] scale-105 anim-float"
              />
              <div
                className="pointer-events-none absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-primary/75 to-transparent anim-scan-beam"
                aria-hidden="true"
              />
              <div className="hidden sm:flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-control jane-glass bottom-6 right-4 absolute anim-float">
                <MaterialIcon name="verified_user" className="text-primary text-headline-md" />
                <div className="flex flex-col leading-tight">
                  <span className="text-label-sm font-bold text-navy">6 Guided Tools</span>
                  <span className="text-label-sm text-secondary-text">Plain-language clarity</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Six Large Module Cards */}
      <section id="modules-grid" className="py-gutter-xl lg:py-section-lg">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg lg:gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <h2 className="font-headline text-headline-lg text-navy">
              Six focused healthcare-support modules
            </h2>
            <p className="text-body-md text-secondary-text">
              Choose the tool that matches what you want to understand today. No account or sign-in
              required.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
            {MODULES.map((mod) => (
              <article
                key={mod.id}
                className="group bg-surface/95 border border-border rounded-card p-gutter-md lg:p-gutter-lg jane-shadow jane-card-hover flex flex-col justify-between gap-gutter-md h-full"
              >
                <div className="flex flex-col gap-gutter-md">
                  <div className="rounded-control overflow-hidden border border-border bg-surface-subtle aspect-[4/3]">
                    <SafeImage
                      src={mod.image}
                      alt={mod.imageAlt}
                      fallbackIcon={mod.icon}
                      className={`w-full h-full object-cover jane-card-img ${
                        mod.id === 'assistant' ? 'object-top' : ''
                      }`}
                    />
                  </div>
                  <div className="flex items-center gap-gutter-sm">
                    <div className="w-10 h-10 rounded-control bg-primary-soft flex items-center justify-center shrink-0">
                      <ModuleBadgeSvg id={mod.id} />
                    </div>
                    <h3 className="font-headline text-headline-md text-navy">{mod.title}</h3>
                  </div>
                  <p className="text-body-sm text-secondary-text">{mod.shortDesc}</p>
                </div>
                <Link
                  to={mod.route as AppRoute}
                  className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-control text-label-md hover:bg-primary-hover transition-colors duration-control w-full sm:w-auto sm:self-start"
                >
                  <span>Open</span>
                  <MaterialIcon
                    name="arrow_forward"
                    className="text-body-md transition-transform duration-control group-hover:translate-x-1"
                  />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Three Alternating Image-and-Text Rows */}
      <section className="py-gutter-xl lg:py-section-lg bg-surface/75 border-y border-border">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl lg:gap-section-lg">
          {/* Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
            <div className="lg:col-span-6">
              <SafeImage
                src={ASSETS.medicineVerify}
                alt="Comparison between a handwritten prescription and a medicine strip"
                className="w-full rounded-card border border-border jane-shadow aspect-[4/3] object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-lg text-navy">
                Double-check medicine packs against your prescription
              </h2>
              <p className="text-body-md text-secondary-text">
                Upload photos of both the handwritten prescription and the purchased strip or box.
                JANE 21 extracts the medicine name, strength, and formulation side by side—flagging
                any unclear handwriting for a pharmacist to confirm.
              </p>
              <Link
                to="/medicine-verification"
                className="inline-flex items-center gap-gutter-xs text-label-lg text-accent hover:underline self-start min-h-[44px]"
              >
                <span>Try AI Medicine Verification</span>
                <MaterialIcon name="arrow_forward" className="text-body-md" />
              </Link>
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
            <div className="lg:col-span-6 lg:order-2">
              <SafeImage
                src={ASSETS.reportVerify}
                alt="Laboratory report inspected alongside a prescription"
                className="w-full rounded-card border border-border jane-shadow aspect-[4/3] object-cover"
              />
            </div>
            <div className="lg:col-span-6 lg:order-1 flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-lg text-navy">
                Read laboratory reports alongside follow-up notes
              </h2>
              <p className="text-body-md text-secondary-text">
                See extracted test values, units, and printed reference ranges in a clean table.
                JANE 21 highlights possible relationships and unreadable items without claiming
                whether a prescription is medically right or wrong.
              </p>
              <Link
                to="/report-verification"
                className="inline-flex items-center gap-gutter-xs text-label-lg text-primary font-bold hover:underline self-start min-h-[44px]"
              >
                <span>Try AI Medical Report Verification</span>
                <MaterialIcon name="arrow_forward" className="text-body-md" />
              </Link>
            </div>
          </div>

          {/* Row 3 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
            <div className="lg:col-span-6">
              <SafeImage
                src={ASSETS.healthMonitoring}
                alt="Health monitoring trend chart across report dates"
                className="w-full rounded-card border border-border jane-shadow aspect-[4/3] object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-lg text-navy">
                Follow changes across repeated lab reports
              </h2>
              <p className="text-body-md text-secondary-text">
                Save periodic thyroid, kidney, and diabetes reports to see whether values increased,
                decreased, or remained similar—with clear indicators when a reading sits outside the
                printed range.
              </p>
              <Link
                to="/health-monitoring"
                className="inline-flex items-center gap-gutter-xs text-label-lg text-primary font-bold hover:underline self-start min-h-[44px]"
              >
                <span>Open AI Health Monitoring</span>
                <MaterialIcon name="arrow_forward" className="text-body-md" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How it works 3-step timeline */}
      <section id="how-it-works" className="py-gutter-xl lg:py-section-lg">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg lg:gap-gutter-xl">
          <div className="text-center max-w-xl mx-auto bg-surface/95 border border-border rounded-card px-gutter-lg lg:px-gutter-xl py-gutter-lg jane-shadow flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-lg text-navy">How JANE 21 works</h2>
            <p className="text-body-md text-secondary-text">
              Three straightforward steps designed for clarity and human verification.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg">
            <div className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
              <div className="w-12 h-12 rounded-control bg-primary-soft text-primary flex items-center justify-center">
                <MaterialIcon name="upload_file" className="text-headline-lg" />
              </div>
              <h3 className="font-headline text-headline-md text-navy">1. Upload or ask</h3>
              <p className="text-body-sm text-secondary-text">
                Add a clear photo of a skin area, prescription, medicine strip, or lab report, or
                type a general health question.
              </p>
            </div>
            <div className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
              <div className="w-12 h-12 rounded-control bg-accent-soft text-accent flex items-center justify-center">
                <MaterialIcon name="document_scanner" className="text-headline-lg" />
              </div>
              <h3 className="font-headline text-headline-md text-navy">2. AI reads</h3>
              <p className="text-body-sm text-secondary-text">
                JANE 21 organizes visible text, values, and context into structured tables and
                plain-language notes—flagging anything unclear.
              </p>
            </div>
            <div className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
              <div className="w-12 h-12 rounded-control bg-success-bg text-success flex items-center justify-center">
                <MaterialIcon name="fact_check" className="text-headline-lg" />
              </div>
              <h3 className="font-headline text-headline-md text-navy">3. Review and confirm</h3>
              <p className="text-body-sm text-secondary-text">
                Read the educational summary and uncertainty notes, then confirm any medical or
                medication decision with a clinician or pharmacist.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Safety & Privacy Band */}
      <section className="py-gutter-xl lg:py-section-lg bg-navy text-on-navy">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <div className="lg:col-span-8 flex flex-col gap-gutter-md">
            <div className="inline-flex items-center gap-gutter-xs self-start px-gutter-md py-gutter-xs rounded-full bg-navy-soft text-on-navy text-label-sm">
              <MaterialIcon name="shield" className="text-body-sm" />
              <span>Safety &amp; Privacy First</span>
            </div>
            <h2 className="font-headline text-headline-lg text-on-navy">
              Built to inform clearly, never to replace clinical care
            </h2>
            <p className="text-body-md text-on-navy/85 max-w-prose">
              JANE 21 is an educational prototype. AI can misread handwriting, lighting, or units.
              Use sample or de-identified documents in this demo, and always confirm decisions with
              a qualified doctor or pharmacist.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              to="/about-safety"
              className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm bg-surface text-navy rounded-control text-label-lg hover:bg-primary-soft transition-colors duration-control w-full sm:w-auto"
            >
              <span>Read About &amp; Safety</span>
              <MaterialIcon name="arrow_forward" className="text-headline-md" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Closing CTA */}
      <section className="py-gutter-xl lg:py-section-lg bg-surface/75">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg text-center flex flex-col items-center gap-gutter-md">
          <h2 className="font-headline text-headline-lg text-navy">Ready to explore a module?</h2>
          <p className="text-body-md text-secondary-text max-w-xl">
            See what each of the six JANE 21 tools accepts and how it presents results with clear
            safety notes.
          </p>
          <Link
            to="/modules"
            className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-xl py-gutter-sm bg-primary text-on-primary rounded-control text-label-lg hover:bg-primary-hover transition-colors duration-control"
          >
            <span>View all six modules</span>
            <MaterialIcon name="arrow_forward" className="text-headline-md" />
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
