import { useState, type FormEvent } from 'react';
import { ASSETS } from '../lib/assets';
import { Link, useRouter } from '../lib/router';
import { MaterialIcon, PageShell, PreviewStateBar, SafeImage } from '../components/Layout';

type LoginPreviewState = 'default' | 'empty' | 'invalid' | 'focus' | 'loading';

export function LoginPage() {
  const { navigate } = useRouter();
  const [previewState, setPreviewState] = useState<LoginPreviewState>('default');
  const [email, setEmail] = useState('sample.visitor@jane21.demo');
  const [password, setPassword] = useState('demo-pass-21');
  const [showPw, setShowPw] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const applyPreview = (state: LoginPreviewState) => {
    setPreviewState(state);
    setEmailError('');
    setPasswordError('');
    setSubmitting(false);

    if (state === 'empty') {
      setEmail('');
      setPassword('');
      setEmailError('Please enter your email address.');
      setPasswordError('Please enter a demo password.');
    } else if (state === 'invalid') {
      setEmail('sample-user-invalid');
      setPassword('demo-pass-21');
      setEmailError('Please enter a valid email format (e.g. name@example.com).');
    } else if (state === 'loading') {
      setEmail('sample.visitor@jane21.demo');
      setPassword('demo-pass-21');
      setSubmitting(true);
    } else {
      setEmail('sample.visitor@jane21.demo');
      setPassword('demo-pass-21');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    let hasErr = false;
    setEmailError('');
    setPasswordError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError('Please enter your email address.');
      hasErr = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError('Please enter a valid email format (e.g. name@example.com).');
      hasErr = true;
    }

    if (!password.trim()) {
      setPasswordError('Please enter a demo password.');
      hasErr = true;
    }

    if (hasErr) return;

    setSubmitting(true);
    setPreviewState('loading');
    setTimeout(() => {
      setSubmitting(false);
      navigate('/user-details');
    }, 550);
  };

  return (
    <PageShell hideHeader centerMain>
      <div className="py-gutter-lg md:py-gutter-xl">
        <div className="max-w-[1200px] w-full mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg">
          {/* Demo State Switcher */}
          <div className="flex justify-end">
            <PreviewStateBar<LoginPreviewState>
              active={previewState}
              onSelect={applyPreview}
              options={[
                { id: 'default', label: 'Default' },
                { id: 'empty', label: 'Empty field' },
                { id: 'invalid', label: 'Invalid email' },
                { id: 'focus', label: 'Focus' },
                { id: 'loading', label: 'Button loading' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
            {/* Left: Clinicians Illustration */}
            <div className="lg:col-span-6 flex flex-col items-center gap-gutter-md anim-fade-in">
              <div className="w-full max-w-[260px] lg:max-w-[400px] mx-auto rounded-card overflow-hidden">
                <SafeImage
                  src={ASSETS.loginClinicians}
                  alt="Emerald green and gold healthcare clinicians silhouette illustration"
                  fallbackIcon="medical_services"
                  className="w-full h-auto object-contain scale-[1.15] mix-blend-multiply"
                />
              </div>
              <p className="bg-surface/95 border border-border rounded-full px-gutter-md py-gutter-xs text-body-sm text-navy text-center jane-shadow">
                Educational AI healthcare-support website with six focused modules.
              </p>
            </div>

            {/* Right: Login Card */}
            <div className="lg:col-span-6 flex justify-center">
              <section
                className="w-full max-w-md bg-surface/95 border border-border rounded-card p-gutter-lg md:p-gutter-xl jane-shadow flex flex-col gap-gutter-md md:gap-gutter-lg anim-fade-up"
                aria-labelledby="login-heading"
              >
                <Link to="/" className="flex items-center gap-gutter-sm self-start">
                  <SafeImage
                    src={ASSETS.logo}
                    alt="JANE 21 logo"
                    fallbackIcon="health_and_safety"
                    className="w-12 h-12 rounded-full object-cover object-top bg-primary-soft border-2 border-accent/60 shrink-0"
                  />
                  <span className="font-headline text-headline-md text-navy">JANE 21</span>
                </Link>

                <div className="flex flex-col gap-gutter-xs">
                  <h1
                    id="login-heading"
                    className="font-headline text-headline-xl-mobile lg:text-headline-lg text-navy text-balance"
                  >
                    Welcome to JANE 21
                  </h1>
                  <p className="text-body-sm text-secondary-text">
                    Sign in to explore the demo or continue directly to the modules.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-md text-navy">Email</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError('');
                      }}
                      placeholder="name@example.com"
                      className={`min-h-[44px] px-gutter-md py-gutter-sm bg-surface text-on-surface border rounded-control text-body-md placeholder:text-secondary-text/60 focus:border-accent focus:ring-2 focus:ring-accent focus:outline-none transition-colors duration-control ${
                        emailError
                          ? 'border-error'
                          : previewState === 'focus'
                          ? 'border-accent ring-2 ring-accent'
                          : 'border-border'
                      }`}
                    />
                    {emailError && (
                      <span role="alert" className="inline-flex items-center gap-gutter-xs text-body-sm text-error">
                        <MaterialIcon name="error" className="text-body-sm shrink-0" />
                        <span>{emailError}</span>
                      </span>
                    )}
                  </label>

                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="login-password" className="text-label-md text-navy">
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <input
                        id="login-password"
                        type={showPw ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (passwordError) setPasswordError('');
                        }}
                        placeholder="Enter demo password"
                        className={`w-full min-h-[44px] pl-gutter-md pr-12 py-gutter-sm bg-surface text-on-surface border rounded-control text-body-md placeholder:text-secondary-text/60 focus:border-accent focus:ring-2 focus:ring-accent focus:outline-none transition-colors duration-control ${
                          passwordError ? 'border-error' : 'border-border'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        aria-label={showPw ? 'Hide password' : 'Show password'}
                        className="absolute right-1 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-control text-secondary-text hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <MaterialIcon
                          name={showPw ? 'visibility_off' : 'visibility'}
                          className="text-headline-md"
                        />
                      </button>
                    </div>
                    {passwordError && (
                      <span role="alert" className="inline-flex items-center gap-gutter-xs text-body-sm text-error">
                        <MaterialIcon name="error" className="text-body-sm shrink-0" />
                        <span>{passwordError}</span>
                      </span>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className={`w-full min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-control text-label-lg hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 transition-colors duration-control inline-flex items-center justify-center gap-gutter-sm ${
                      submitting ? 'opacity-75 cursor-wait' : ''
                    }`}
                  >
                    {submitting && (
                      <MaterialIcon name="progress_activity" className="text-headline-md animate-spin" />
                    )}
                    <span>{submitting ? 'Logging in…' : 'Log in'}</span>
                  </button>

                  <Link
                    to="/"
                    className="w-full min-h-[44px] px-gutter-lg py-gutter-sm bg-transparent text-accent rounded-control text-label-md hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-control inline-flex items-center justify-center gap-gutter-xs"
                  >
                    <span>Continue without login</span>
                    <MaterialIcon name="arrow_forward" className="text-body-md" />
                  </Link>
                </form>

                <div className="p-gutter-sm rounded-control bg-surface-subtle border border-border flex items-center gap-gutter-xs text-body-sm text-secondary-text">
                  <MaterialIcon name="info" className="text-primary text-body-md shrink-0" />
                  <span>Demo screen only. Do not enter a real password.</span>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
