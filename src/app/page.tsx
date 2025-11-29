'use client';
import Link from "next/link";
import Footer from "@/components/Footer";
import { useLanguage } from "@/lib/useLanguage";
import { useTranslation } from "@/lib/translations";

export default function Home() {
  const { currentLanguage } = useLanguage();
  const { t } = useTranslation(currentLanguage.code);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-[#0f172a] dark:via-[#111827] dark:to-[#1e293b]">
      {/* Hero */}
      <header aria-label="Hero" className="relative">
        <div className="container mx-auto px-4 pt-28 pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/70 dark:bg-slate-900/50 border theme-border text-sm mb-4">
            <span className="text-lg">🤟</span>
            <span className="font-medium text-slate-900 dark:text-white">Indian Sign Language</span>
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t('home.hero.title')}
          </h1>
          <p className="mt-6 text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            {t('home.hero.subtitle')}
          </p>

          {/* Hero CTAs */}
          <div className="mt-10 flex flex-wrap justify-center gap-4" role="group" aria-label="Primary calls to action">
            <Link href="/translator" className="px-6 py-3 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-lg hover:shadow-xl hover:brightness-105 transition-all font-semibold">
              {t('home.hero.cta.translator')}
            </Link>
            <Link href="/interpreter" className="px-6 py-3 rounded-xl bg-white text-slate-900 border theme-border hover:bg-slate-50 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 transition-all font-semibold">
              {t('home.hero.cta.interpreter')}
            </Link>
            <Link href="/dictionary" className="px-6 py-3 rounded-xl bg-white/70 text-slate-900 border theme-border hover:bg-white dark:bg-slate-900/60 dark:text-white dark:hover:bg-slate-800 transition-all font-semibold">
              {t('home.hero.cta.dictionary')}
            </Link>
          </div>

          {/* Stats */}
          <dl className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-4xl mx-auto" aria-label="App statistics">
            <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-900/50 border theme-border backdrop-blur-sm">
              <dt className="text-sm text-slate-500 dark:text-slate-400">{t('home.stats.signs')}</dt>
              <dd className="text-3xl font-extrabold text-slate-900 dark:text-white">250+</dd>
            </div>
            <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-900/50 border theme-border backdrop-blur-sm">
              <dt className="text-sm text-slate-500 dark:text-slate-400">{t('home.stats.accuracy')}</dt>
              <dd className="text-3xl font-extrabold text-slate-900 dark:text-white">90%+</dd>
            </div>
            <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-900/50 border theme-border backdrop-blur-sm">
              <dt className="text-sm text-slate-500 dark:text-slate-400">{t('home.stats.languages')}</dt>
              <dd className="text-3xl font-extrabold text-slate-900 dark:text-white">10</dd>
            </div>
            <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-900/50 border theme-border backdrop-blur-sm">
              <dt className="text-sm text-slate-500 dark:text-slate-400">{t('home.stats.opensource')}</dt>
              <dd className="text-3xl font-extrabold text-slate-900 dark:text-white">Yes</dd>
            </div>
          </dl>
        </div>
      </header>

      {/* Features */}
      <section aria-labelledby="features-title" className="container mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 id="features-title" className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">{t('home.features.title')}</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">{t('home.features.subtitle')}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <Link href="/translator" className="group" aria-label="Go to Translator">
            <article className="theme-card rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all">
              <div className="text-5xl mb-4">📝</div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{t('home.features.translator.title')}</h3>
              <p className="text-slate-600 dark:text-slate-300">{t('home.features.translator.desc')}</p>
              <div className="mt-4 text-[var(--primary)] font-semibold">Try now →</div>
            </article>
          </Link>
          <Link href="/interpreter" className="group" aria-label="Go to Interpreter">
            <article className="theme-card rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all">
              <div className="text-5xl mb-4">🎥</div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{t('home.features.interpreter.title')}</h3>
              <p className="text-slate-600 dark:text-slate-300">{t('home.features.interpreter.desc')}</p>
              <div className="mt-4 text-emerald-500 font-semibold">Launch →</div>
            </article>
          </Link>
          <Link href="/dictionary" className="group" aria-label="Go to Dictionary">
            <article className="theme-card rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all">
              <div className="text-5xl mb-4">📚</div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{t('home.features.dictionary.title')}</h3>
              <p className="text-slate-600 dark:text-slate-300">{t('home.features.dictionary.desc')}</p>
              <div className="mt-4 text-purple-500 font-semibold">Explore →</div>
            </article>
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section aria-labelledby="how-title" className="container mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 id="how-title" className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">{t('home.how.title')}</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">{t('home.how.subtitle')}</p>
        </div>
        <ol className="grid md:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {[
            { n: 1, t: t('home.how.step1.title'), d: t('home.how.step1.desc') },
            { n: 2, t: t('home.how.step2.title'), d: t('home.how.step2.desc') },
            { n: 3, t: t('home.how.step3.title'), d: t('home.how.step3.desc') },
            { n: 4, t: t('home.how.step4.title'), d: t('home.how.step4.desc') },
          ].map((s) => (
            <li key={s.n} className="theme-card rounded-2xl p-6">
              <div className="w-10 h-10 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center font-bold mb-4">
                {s.n}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{s.t}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* About ISL */}
      <section aria-labelledby="about-title" className="container mx-auto px-4 py-16">
        <div className="theme-card rounded-3xl p-8 md:p-12 max-w-6xl mx-auto">
          <div className="flex items-start gap-4">
            <div className="text-4xl">📖</div>
            <div>
              <h2 id="about-title" className="text-3xl font-bold text-slate-900 dark:text-white">{t('home.about.title')}</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">
                {t('home.about.desc')}
              </p>
              <ul className="mt-4 grid sm:grid-cols-2 gap-2 text-slate-700 dark:text-slate-200">
                <li>• Regionally rich and evolving vocabulary</li>
                <li>• Supports alphabets, numbers, and common words</li>
                <li>• Educational resources for self‑learning</li>
                <li>• Built with a community-first approach</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section aria-labelledby="stack-title" className="container mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 id="stack-title" className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">{t('home.tech.title')}</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">{t('home.tech.subtitle')}</p>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-6xl mx-auto">
          {["Next.js", "React", "Tailwind", "TensorFlow.js", "MediaPipe", "TypeScript"].map((name) => (
            <div key={name} className="theme-card rounded-xl p-4 text-center text-slate-700 dark:text-slate-200 font-medium">
              {name}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section aria-label="Call to action" className="container mx-auto px-4 pb-24">
        <div className="rounded-3xl p-8 md:p-12 bg-white/80 dark:bg-slate-900/60 border theme-border shadow-xl text-center max-w-6xl mx-auto backdrop-blur-sm">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white">{t('home.cta.title')}</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">{t('home.cta.subtitle')}</p>
          <div className="mt-6 flex flex-wrap gap-4 justify-center">
            <Link href="/translator" className="px-6 py-3 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-lg hover:shadow-xl hover:brightness-105 transition-all font-semibold">
              {t('home.cta.translator')}
            </Link>
            <Link href="/interpreter" className="px-6 py-3 rounded-xl bg-white text-slate-900 border theme-border hover:bg-slate-50 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 transition-all font-semibold">
              {t('home.cta.interpreter')}
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
