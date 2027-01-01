import { ASSETS } from '../lib/assets';
import { Link } from '../lib/router';
import { MaterialIcon, PageShell, SafeImage } from '../components/Layout';

export function AboutSafetyPage() {
  return (
    <PageShell>
      <div className="py-gutter-lg md:py-section">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <div className="bg-surface/95 border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
            <div className="lg:col-span-9 flex flex-col gap-gutter-xs">
              <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs text-body-sm text-secondary-text">
                <Link to="/" className="text-primary font-bold hover:underline">
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <span>About and Safety</span>
              </nav>
              <h1 className="font-headline text-headline-xl-mobile lg:text-headline-xl text-navy text-balance">
                About JANE 21 and clinical safety
              </h1>
              <p className="text-body-md text-secondary-text max-w-2xl">
                Clear boundaries on what JANE 21 can help you understand, how uncertainty is
                handled, and when to seek urgent medical care.
              </p>
            </div>
            <div className="lg:col-span-3 flex justify-center lg:justify-end">
              <div className="anim-float rounded-control overflow-hidden border border-accent/40 jane-shadow bg-primary-soft">
                <SafeImage
                  src={ASSETS.aboutShield}
                  alt="Emerald and gold clinical safety shield with botanical leaf and stethoscope"
                  fallbackIcon="shield"
                  className="w-48 h-28 object-cover transition-transform duration-300 hover:scale-105"
                />
              </div>
            </div>
          </div>

          {/* Urgent Care Card */}
          <div
            role="alert"
            className="bg-error-bg border border-error/30 rounded-card p-gutter-md md:p-gutter-lg flex items-start gap-gutter-md"
          >
            <MaterialIcon name="emergency" className="text-error text-headline-lg shrink-0" />
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-error">
                In an emergency, seek urgent medical help immediately
              </h2>
              <p className="text-body-md text-error">
                Do not use JANE 21 for chest pain, severe shortness of breath, sudden weakness or
                slurred speech, heavy bleeding, severe allergic swelling, or acute confusion. Call
                your local emergency number or visit the nearest emergency department right away.
              </p>
            </div>
          </div>

          {/* Can vs Cannot Do */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md lg:gap-gutter-lg">
            <section className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
              <div className="inline-flex items-center gap-gutter-xs self-start px-gutter-md py-gutter-xs rounded-full bg-success-bg text-success text-label-sm">
                <MaterialIcon name="check_circle" className="text-body-sm" />
                <span>What JANE 21 can do</span>
              </div>
              <h2 className="font-headline text-headline-md text-navy">
                Educational support &amp; document clarity
              </h2>
              <ul className="flex flex-col gap-gutter-sm text-body-md text-secondary-text">
                <li className="flex items-start gap-gutter-sm">
                  <MaterialIcon name="check" className="text-success shrink-0 mt-0.5" />
                  <span>Describe visible skin features and list possible general explanations.</span>
                </li>
                <li className="flex items-start gap-gutter-sm">
                  <MaterialIcon name="check" className="text-success shrink-0 mt-0.5" />
                  <span>Compare readable text on a prescription against a medicine package.</span>
                </li>
                <li className="flex items-start gap-gutter-sm">
                  <MaterialIcon name="check" className="text-success shrink-0 mt-0.5" />
                  <span>
                    Organize lab report values, units, and printed reference ranges into tables and
                    trends.
                  </span>
                </li>
                <li className="flex items-start gap-gutter-sm">
                  <MaterialIcon name="check" className="text-success shrink-0 mt-0.5" />
                  <span>Provide general food guidance and plain-language answers to health questions.</span>
                </li>
              </ul>
            </section>

            <section className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
              <div className="inline-flex items-center gap-gutter-xs self-start px-gutter-md py-gutter-xs rounded-full bg-error-bg text-error text-label-sm">
                <MaterialIcon name="block" className="text-body-sm" />
                <span>What JANE 21 cannot do</span>
              </div>
              <h2 className="font-headline text-headline-md text-navy">
                Not a diagnosis or clinical decision
              </h2>
              <ul className="flex flex-col gap-gutter-sm text-body-md text-secondary-text">
                <li className="flex items-start gap-gutter-sm">
                  <MaterialIcon name="close" className="text-error shrink-0 mt-0.5" />
                  <span>Cannot diagnose a skin condition, disease, or medical emergency.</span>
                </li>
                <li className="flex items-start gap-gutter-sm">
                  <MaterialIcon name="close" className="text-error shrink-0 mt-0.5" />
                  <span>Cannot decide whether a doctor&apos;s prescription is medically correct.</span>
                </li>
                <li className="flex items-start gap-gutter-sm">
                  <MaterialIcon name="close" className="text-error shrink-0 mt-0.5" />
                  <span>
                    Cannot instruct you to start, stop, or change any prescribed medicine or dose.
                  </span>
                </li>
                <li className="flex items-start gap-gutter-sm">
                  <MaterialIcon name="close" className="text-error shrink-0 mt-0.5" />
                  <span>Cannot replace a doctor, pharmacist, laboratory professional, or dietitian.</span>
                </li>
              </ul>
            </section>
          </div>

          {/* Uncertainty & Privacy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md lg:gap-gutter-lg">
            <section className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm text-warning">
                <MaterialIcon name="warning" />
                <h2 className="font-headline text-headline-md text-navy">How we handle uncertainty</h2>
              </div>
              <p className="text-body-md text-secondary-text">
                AI vision models can misread cursive handwriting, low-contrast scans, shadows, or
                unfamiliar units. Whenever text is blurry or ambiguous, JANE 21 highlights the
                unclear items in amber and asks for a clearer photo or professional confirmation
                rather than guessing.
              </p>
            </section>

            <section className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm text-primary">
                <MaterialIcon name="lock" />
                <h2 className="font-headline text-headline-md text-navy">
                  Privacy &amp; de-identified documents
                </h2>
              </div>
              <p className="text-body-md text-secondary-text">
                JANE 21 requires no login, account, or personal profile. In this educational demo,
                please use sample or de-identified documents (with names, phone numbers, and ID
                numbers covered or removed).
              </p>
            </section>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
