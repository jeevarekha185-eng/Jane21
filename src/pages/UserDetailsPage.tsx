import { useState, type FormEvent } from 'react';
import { ASSETS } from '../lib/assets';
import { Link } from '../lib/router';
import { loadProfile, saveProfile } from '../lib/storage';
import type { UserProfile } from '../lib/types';
import { MaterialIcon, PageShell, SafeImage } from '../components/Layout';

function getInitials(name: string): string {
  const cleaned = name.trim() || 'Sample Visitor';
  const parts = cleaned.split(/\s+/);
  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function UserDetailsPage() {
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [nameError, setNameError] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const update = <K extends keyof UserProfile>(field: K, value: UserProfile[K]) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    if (field === 'name' && nameError && value.trim()) {
      setNameError(false);
    }
    if (savedBanner) setSavedBanner(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim()) {
      setNameError(true);
      return;
    }
    setNameError(false);
    saveProfile(profile);
    setSavedBanner(true);
  };

  const displayName = profile.name.trim() || 'Sample Visitor';

  return (
    <PageShell>
      <div className="py-gutter-lg md:py-gutter-xl">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg">
          {/* Banner */}
          <div className="bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center overflow-hidden">
            <div className="lg:col-span-9 flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-md">
                <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs text-body-sm text-secondary-text">
                  <Link to="/" className="text-accent hover:underline">
                    Home
                  </Link>
                  <span aria-hidden="true">/</span>
                  <span>User Details</span>
                </nav>
                <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-0.5 rounded-full bg-primary-soft text-primary text-label-sm">
                  <MaterialIcon name="person" className="text-body-sm" />
                  <span>Sample Profile</span>
                </span>
              </div>
              <h1 className="font-headline text-headline-xl-mobile lg:text-headline-xl text-navy">
                User Details
              </h1>
              <p className="text-body-md text-secondary-text">
                Add basic personal details for your JANE 21 demo session. Sample data only—do not
                enter real medical records.
              </p>
            </div>
            <div className="lg:col-span-3 flex justify-center lg:justify-end">
              <SafeImage
                src={ASSETS.userDetailsDoctor}
                alt="JANE 21 clinical advisor portrait with glasses, solid emerald outfit, white coat, and clipboard"
                fallbackIcon="person"
                className="w-36 h-36 md:w-40 md:h-40 rounded-card border border-border object-cover object-top bg-primary-soft"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left: Form */}
            <section
              className="lg:col-span-8 bg-surface border border-border rounded-card p-gutter-md md:p-gutter-xl jane-shadow flex flex-col gap-gutter-lg"
              aria-labelledby="details-form-heading"
            >
              <div className="flex flex-col gap-gutter-xs">
                <h2 id="details-form-heading" className="font-headline text-headline-lg text-navy">
                  Personal &amp; basic health information
                </h2>
                <p className="text-body-sm text-secondary-text">
                  These details help tailor sample examples across the six educational modules.
                </p>
              </div>

              {savedBanner && (
                <div
                  role="status"
                  className="bg-success-bg border border-success/30 rounded-control p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm text-success text-body-sm"
                >
                  <div className="flex items-center gap-gutter-sm">
                    <MaterialIcon name="check_circle" className="shrink-0" />
                    <span>Sample details saved for this demo session.</span>
                  </div>
                  <Link to="/" className="underline font-bold hover:opacity-80">
                    Continue to Home
                  </Link>
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">Full Name</span>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => update('name', e.target.value)}
                    placeholder="Enter your full name"
                    className={`min-h-[44px] px-gutter-md py-gutter-sm bg-surface text-on-surface border rounded-control text-body-md placeholder:text-secondary-text/60 focus:border-accent focus:ring-2 focus:ring-accent focus:outline-none ${
                      nameError ? 'border-error' : 'border-border'
                    }`}
                  />
                  {nameError && (
                    <span role="alert" className="inline-flex items-center gap-gutter-xs text-body-sm text-error">
                      <MaterialIcon name="error" className="text-body-sm" />
                      <span>Please enter a name to continue.</span>
                    </span>
                  )}
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-md text-navy">Age</span>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={profile.age}
                      onChange={(e) => update('age', e.target.value)}
                      placeholder="e.g., 32"
                      className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface text-on-surface border border-border rounded-control text-body-md tabular-nums focus:border-accent focus:ring-2 focus:ring-accent focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-md text-navy">Gender</span>
                    <select
                      value={profile.gender}
                      onChange={(e) => update('gender', e.target.value)}
                      className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface text-on-surface border border-border rounded-control text-body-md focus:border-accent focus:ring-2 focus:ring-accent focus:outline-none"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-md text-navy">Phone Number</span>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => update('phone', e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface text-on-surface border border-border rounded-control text-body-md tabular-nums focus:border-accent focus:ring-2 focus:ring-accent focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-md text-navy">Blood Group</span>
                    <select
                      value={profile.bloodGroup}
                      onChange={(e) => update('bloodGroup', e.target.value)}
                      className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface text-on-surface border border-border rounded-control text-body-md focus:border-accent focus:ring-2 focus:ring-accent focus:outline-none"
                    >
                      {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'Unknown'].map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">Known Allergies</span>
                  <input
                    type="text"
                    value={profile.allergies}
                    onChange={(e) => update('allergies', e.target.value)}
                    placeholder="e.g., Penicillin, peanuts, or none"
                    className="min-h-[44px] px-gutter-md py-gutter-sm bg-surface text-on-surface border border-border rounded-control text-body-md focus:border-accent focus:ring-2 focus:ring-accent focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-md text-navy">General Health Notes (Optional)</span>
                  <textarea
                    rows={3}
                    value={profile.notes}
                    onChange={(e) => update('notes', e.target.value)}
                    placeholder="Any general context such as dietary preferences or routine checkups..."
                    className="px-gutter-md py-gutter-sm bg-surface text-on-surface border border-border rounded-control text-body-md focus:border-accent focus:ring-2 focus:ring-accent focus:outline-none"
                  />
                </label>

                <div className="pt-gutter-sm flex flex-wrap items-center gap-gutter-md">
                  <button
                    type="submit"
                    className="min-h-[44px] px-gutter-xl py-gutter-sm bg-primary text-on-primary rounded-control text-label-lg hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent inline-flex items-center justify-center gap-gutter-xs transition-colors duration-control"
                  >
                    <span>Save Details</span>
                    <MaterialIcon name="check" className="text-body-md" />
                  </button>
                  <Link
                    to="/"
                    className="min-h-[44px] px-gutter-lg py-gutter-sm rounded-control border border-border text-label-md text-navy hover:bg-surface-subtle inline-flex items-center justify-center"
                  >
                    Continue to Home
                  </Link>
                </div>
              </form>
            </section>

            {/* Right: Live Profile Summary */}
            <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
              <div className="bg-surface border border-border rounded-card p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-navy">Profile preview</h2>
                  <span className="px-gutter-sm py-0.5 rounded-full bg-primary-soft text-primary text-label-sm">
                    Sample
                  </span>
                </div>

                <div className="flex items-center gap-gutter-md">
                  <div className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-headline-md shrink-0">
                    {getInitials(displayName)}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-headline text-headline-md text-navy truncate">
                      {displayName}
                    </span>
                    <span className="text-body-sm text-secondary-text">
                      {profile.age.trim() || '—'} yrs • {profile.gender} • {profile.bloodGroup}
                    </span>
                  </div>
                </div>

                <dl className="border-t border-border pt-gutter-md flex flex-col gap-gutter-sm text-body-sm">
                  <div className="flex justify-between gap-gutter-sm">
                    <dt className="text-secondary-text">Phone</dt>
                    <dd className="text-navy font-medium tabular-nums">
                      {profile.phone.trim() || 'Not provided'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-gutter-sm">
                    <dt className="text-secondary-text">Allergies</dt>
                    <dd className="text-navy font-medium text-right">
                      {profile.allergies.trim() || 'None reported'}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-border">
                    <dt className="text-secondary-text">Notes</dt>
                    <dd className="text-navy">{profile.notes.trim() || 'No notes added'}</dd>
                  </div>
                </dl>
              </div>

              <div className="bg-primary-soft border border-primary/20 rounded-card p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm text-primary">
                  <MaterialIcon name="shield" className="shrink-0" />
                  <h2 className="font-headline text-headline-md text-navy">Demo privacy notice</h2>
                </div>
                <p className="text-body-sm text-secondary-text">
                  Details entered here stay in this local demo preview only. JANE 21 does not store
                  real patient records or provide medical diagnoses.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
