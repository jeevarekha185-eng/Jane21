import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ASSETS } from '../lib/assets';
import { loadLabTrends, loadProfile, summarizeLatestTrends } from '../lib/storage';
import type { AssistantMessage } from '../lib/types';
import {
  MaterialIcon,
  ModuleBanner,
  PageShell,
  ProfileContextNote,
  SafeImage,
  SafetyNotice,
} from '../components/Layout';

const EXAMPLE_QUESTIONS = [
  'What does a slightly elevated TSH value generally mean?',
  'When should a skin rash be checked promptly by a doctor?',
  'What questions should I ask a pharmacist about a new medicine?',
  'How is HbA1c different from a fasting blood sugar test?',
];

const INITIAL_MESSAGE: AssistantMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hello — I am the JANE 21 AI Medical Assistant. Ask a general health question in plain language, or tap one of the example prompts below. I provide educational context only and clearly highlight urgent warning signs when relevant.',
  timestamp: 'Now',
};

export function MedicalAssistantPage() {
  const profile = loadProfile();
  const trendSummary = summarizeLatestTrends(loadLabTrends());
  const [messages, setMessages] = useState<AssistantMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastFailedText, setLastFailedText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const sendMessage = async (text: string, isRetry = false) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setErrorMsg('');
    setLastFailedText('');

    let nextHistory = messages;
    if (!isRetry) {
      const userMsg: AssistantMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setInput('');
    }
    setLoading(true);

    try {
      const res = await fetch('/api/medical-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.id !== 'welcome')
            .map((m) => ({ role: m.role, text: m.text })),
          profile,
          trendSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not reach the medical assistant service.');

      const reply: AssistantMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.answer || 'I could not generate a response right now.',
        isUrgent: Boolean(data.isUrgent),
        urgentWarningSigns: data.urgentWarningSigns || '',
        followUpSuggestions: Array.isArray(data.followUpSuggestions)
          ? data.followUpSuggestions
          : [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, reply]);
    } catch (err) {
      setLastFailedText(trimmed);
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach the assistant. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <PageShell>
      <div className="py-gutter-lg md:py-gutter-xl">
        <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg">
          <ModuleBanner
            title="AI Medical Assistant"
            description="Ask general health questions in a calm chat interface with clear plain-language answers and emergency guidance."
            image={ASSETS.assistantDoctor}
            imageAlt="AI medical assistant illustration"
            breadcrumbLabel="AI Medical Assistant"
          />

          <ProfileContextNote profileName={profile.name} allergies={profile.allergies} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Sidebar: Prompts & Emergency Guidance */}
            <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
              <div className="bg-surface border border-border rounded-card p-gutter-md md:p-gutter-lg jane-shadow flex flex-col gap-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <SafeImage
                    src={ASSETS.assistantDoctor}
                    alt="JANE 21 assistant avatar"
                    className="w-12 h-12 rounded-full object-cover object-top border border-accent/60 shrink-0"
                  />
                  <div>
                    <h2 className="font-headline text-headline-md text-navy">Example questions</h2>
                    <p className="text-body-sm text-secondary-text">Tap to ask right away</p>
                  </div>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  {EXAMPLE_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      disabled={loading}
                      className="text-left p-gutter-sm px-gutter-md rounded-control border border-border bg-background hover:bg-primary-soft hover:border-primary/40 text-body-sm text-navy transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-error-bg border border-error/25 rounded-card p-gutter-md flex items-start gap-gutter-sm text-error">
                <MaterialIcon name="emergency" className="shrink-0 mt-0.5" />
                <div className="text-body-sm">
                  <p className="font-bold">Urgent warning signs</p>
                  <p>
                    For chest pain, trouble breathing, stroke signs, severe bleeding, or swelling of
                    the face/throat, call emergency services immediately.
                  </p>
                </div>
              </div>
            </aside>

            {/* Chat Column */}
            <section className="lg:col-span-8 flex flex-col gap-gutter-md">
              <div className="bg-surface border border-border rounded-card jane-shadow flex flex-col h-[520px] md:h-[580px] overflow-hidden">
                <div className="px-gutter-lg py-gutter-md border-b border-border flex items-center justify-between bg-surface-subtle/50">
                  <span className="font-headline text-headline-md text-navy">Conversation</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([INITIAL_MESSAGE]);
                      setErrorMsg('');
                    }}
                    className="text-label-sm text-accent hover:underline"
                  >
                    Clear chat
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-card p-gutter-md flex flex-col gap-gutter-xs ${
                          msg.role === 'user'
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-subtle text-on-surface border border-border'
                        }`}
                      >
                        <p className="text-body-md whitespace-pre-wrap">{msg.text}</p>

                        {msg.isUrgent && (
                          <div
                            role="alert"
                            className="mt-gutter-xs p-gutter-sm rounded-control bg-error-bg border border-error/30 text-error text-body-sm flex items-start gap-gutter-xs"
                          >
                            <MaterialIcon name="emergency" className="text-body-md shrink-0 mt-0.5" />
                            <span>
                              <strong>Urgent care notice:</strong>{' '}
                              {msg.urgentWarningSigns ||
                                'These symptoms may require prompt emergency evaluation. Contact local emergency services right away.'}
                            </span>
                          </div>
                        )}

                        {msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                          <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
                            {msg.followUpSuggestions.map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => void sendMessage(s)}
                                className="px-gutter-sm py-1 rounded-control bg-surface border border-border text-label-sm text-primary hover:bg-primary-soft transition-colors text-left"
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        )}

                        <span
                          className={`text-label-sm self-end ${
                            msg.role === 'user' ? 'text-on-primary/75' : 'text-secondary-text'
                          }`}
                        >
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  ))}

                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-surface-subtle border border-border rounded-card px-gutter-md py-gutter-sm flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-primary anim-dot-1" />
                        <span className="w-2 h-2 rounded-full bg-primary anim-dot-2" />
                        <span className="w-2 h-2 rounded-full bg-primary anim-dot-3" />
                      </div>
                    </div>
                  )}

                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-gutter-md rounded-control bg-error-bg border border-error/25 text-error text-body-sm flex flex-wrap items-center justify-between gap-gutter-sm"
                    >
                      <span className="inline-flex items-start gap-gutter-xs">
                        <MaterialIcon name="error" className="shrink-0" />
                        <span>{errorMsg}</span>
                      </span>
                      {lastFailedText && (
                        <button
                          type="button"
                          onClick={() => void sendMessage(lastFailedText, true)}
                          className="min-h-[36px] px-gutter-md rounded-control bg-surface border border-error/30 text-error text-label-sm hover:bg-error-bg/50"
                        >
                          Retry
                        </button>
                      )}
                    </div>
                  )}

                  <div ref={endRef} />
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="p-gutter-md border-t border-border bg-surface flex items-center gap-gutter-sm"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a general health question..."
                    aria-label="Ask a general health question"
                    className="flex-1 min-h-[44px] px-gutter-md bg-background border border-border rounded-control text-body-md focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className={`min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-control text-label-md hover:bg-primary-hover inline-flex items-center gap-gutter-xs transition-colors shrink-0 ${
                      loading || !input.trim() ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <span>Send</span>
                    <MaterialIcon name="send" className="text-body-md" />
                  </button>
                </form>
              </div>

              <SafetyNotice text="JANE 21 AI Medical Assistant offers general educational information only and cannot diagnose or prescribe treatments." />
            </section>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
