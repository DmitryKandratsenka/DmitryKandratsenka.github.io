import Link from 'next/link';
import { ArrowRight, ArrowUpRight, DownloadSimple, GithubLogo, LinkedinLogo } from '@phosphor-icons/react/dist/ssr';
import {
  alsoBuilt,
  caseStudies,
  experience,
  heroStats,
  humanDate,
  profile,
  statsAsOf,
  workedAt,
  ventures,
  yearOf,
} from '@/content/profile';
import { Pipeline } from '@/components/Pipeline';
import { Spotlight } from '@/components/Spotlight';
import { HoverList } from '@/components/HoverList';
import { CopyEmail } from '@/components/CopyEmail';
import { Rich } from '@/components/Rich';
import { LaneChart } from '@/components/diagrams/LaneChart';
import { SpoonbillArch } from '@/components/diagrams/SpoonbillArch';
import { FederationDiagram } from '@/components/diagrams/FederationDiagram';
import { RtlDemo } from '@/components/diagrams/RtlDemo';

/* Faint network lines, the same drawing as the LinkedIn cover. */
const NET_POINTS = [
  [40, 50], [150, 140], [120, 300], [50, 450], [290, 60], [250, 230], [380, 330], [320, 520],
  [480, 160], [520, 470], [10, 250], [430, 20], [200, 600],
] as const;
const NET_EDGES = [
  [0, 1], [1, 2], [2, 3], [1, 4], [1, 5], [5, 6], [6, 7], [4, 8], [6, 8], [6, 9], [2, 5], [0, 10],
  [10, 2], [4, 11], [3, 7], [3, 12],
] as const;

function HeroNetwork() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg className="hero-net absolute left-0 top-0 h-[640px] w-[560px] opacity-60 sm:opacity-100" viewBox="0 0 560 640">
        {NET_EDGES.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={NET_POINTS[a][0]}
            y1={NET_POINTS[a][1]}
            x2={NET_POINTS[b][0]}
            y2={NET_POINTS[b][1]}
            stroke="currentColor"
            strokeOpacity="0.13"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {NET_POINTS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 ? 2.2 : 3.2} fill="currentColor" fillOpacity={i % 3 ? 0.4 : 0.7} />
        ))}
      </svg>
      <div className="hero-glow absolute inset-0" />
    </div>
  );
}

function SectionHead({ index, title, note }: { index: string; title: string; note?: string }) {
  return (
    <div data-reveal className="mb-10 flex items-end justify-between gap-6 border-b border-line pb-4">
      <h2 className="flex items-baseline gap-3 text-[15px] font-medium tracking-tight text-fg">
        <span className="font-mono text-[11px] text-fg-faint">{index}</span>
        {title}
      </h2>
      {note && <p className="hidden text-[12px] text-fg-faint sm:block">{note}</p>}
    </div>
  );
}

const visuals = {
  'agent-fleet': <LaneChart compact />,
  spoonbill: <SpoonbillArch compact />,
  'reddit-rtl': <RtlDemo compact />,
  'microsoft-micro-frontends': <FederationDiagram compact />,
} as const;

export default function Home() {
  const [lead, ...rest] = caseStudies;

  return (
    <>
      {/* ───────────── Hero ─────────────
          Same look as the LinkedIn cover and the share card: a navy panel,
          a faint network on the left, a purple diagonal in the corner. */}
      <section className="mx-auto max-w-6xl px-5 pb-8 pt-8 md:px-8 md:pb-12 md:pt-14">
        <div className="hero-panel relative -mx-2 overflow-hidden rounded-3xl border border-line px-4 py-9 sm:mx-0 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
          <HeroNetwork />
          <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <p
              className="rise flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-fg-muted sm:text-[13px]"
              style={{ ['--i' as string]: 0 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/avatar.jpg"
                alt=""
                width={32}
                height={32}
                className="size-8 rounded-full object-cover ring-1 ring-line-strong"
              />
              {profile.name}
            </p>
            <h1
              className="rise mt-5 text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-fg [text-wrap:balance] sm:text-[56px] lg:text-[60px]"
              style={{ ['--i' as string]: 1 }}
            >
              {profile.headline}
            </h1>
            <p
              className="rise mt-4 max-w-[36ch] text-[18px] leading-snug text-fg/85 [text-wrap:balance] sm:text-[21px]"
              style={{ ['--i' as string]: 2 }}
            >
              {profile.tagline}
            </p>
            <p
              className="rise mt-3 max-w-[52ch] text-[15px] leading-relaxed text-fg-muted sm:text-[16px]"
              style={{ ['--i' as string]: 2 }}
            >
              {profile.heroIntro}
            </p>
            <div className="rise" style={{ ['--i' as string]: 3 }}>
              <span className="mt-7 block h-[5px] w-14 rounded-full bg-accent" aria-hidden />
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Focus">
                {profile.focus.map((f) => (
                  <li
                    key={f}
                    className="rounded-lg border border-line-strong bg-surface/50 px-3 py-1.5 text-[13px] text-fg-muted sm:text-[14px]"
                  >
                    {f}
                  </li>
                ))}
              </ul>
              {/* Employers stay together: a phone breaks before "ex-Microsoft", never before "ex-Reddit". */}
              <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] font-semibold text-fg sm:text-[15px]">
                <span className="flex items-center gap-3 whitespace-nowrap">
                  {profile.highlights[0]}
                  <span className="text-accent" aria-hidden>
                    ·
                  </span>
                </span>
                <span className="flex items-center gap-3 whitespace-nowrap">
                  {profile.highlights.slice(1).map((h, i) => (
                    <span key={h} className="flex items-center gap-3">
                      {i > 0 && (
                        <span className="text-accent" aria-hidden>
                          ·
                        </span>
                      )}
                      {h}
                    </span>
                  ))}
                </span>
              </p>
            </div>
            <div className="rise mt-9 flex flex-wrap items-center gap-3" style={{ ['--i' as string]: 4 }}>
              <a
                href={`mailto:${profile.email}`}
                className="press nudge-on-hover inline-flex h-10 items-center gap-2 rounded-lg bg-fg px-4 text-[14px] font-medium text-bg transition-opacity duration-200 hover:opacity-90"
              >
                Get in touch
                <ArrowRight size={15} className="nudge" />
              </a>
              <a
                href={profile.cvFile}
                download
                className="press inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong bg-surface/60 px-4 text-[14px] font-medium text-fg transition-colors duration-200 hover:bg-surface-2"
              >
                <DownloadSimple size={15} />
                Download CV
              </a>
              <span className="mx-1 hidden h-5 w-px bg-line sm:block" aria-hidden />
              <a
                href={profile.links.linkedin}
                aria-label="LinkedIn"
                className="press hidden size-10 sm:grid place-items-center rounded-lg text-fg-muted transition-colors hover:text-fg"
              >
                <LinkedinLogo size={18} />
              </a>
              <a
                href={profile.links.github}
                aria-label="GitHub"
                className="press hidden size-10 sm:grid place-items-center rounded-lg text-fg-muted transition-colors hover:text-fg"
              >
                <GithubLogo size={18} />
              </a>
            </div>
            <p className="rise mt-5 flex items-center gap-2 text-[12.5px] text-fg-faint" style={{ ['--i' as string]: 5 }}>
              <span className="size-2 rounded-full bg-ok" aria-hidden />
              {profile.location} · {profile.availability}
            </p>
          </div>

          <div className="rise" style={{ ['--i' as string]: 3 }}>
            <Pipeline />
            <p className="mt-3 px-1 text-[11.5px] text-fg-faint">
              A replay of one run of my developer lane. The stages are real; the ticket is an example.
            </p>
          </div>
          </div>
        </div>

        {/* Stats strip */}
        <dl
          data-reveal
          className="mt-16 grid grid-cols-2 overflow-hidden rounded-2xl border border-line md:mt-20 md:grid-cols-4"
        >
          {heroStats.map((s, i) => (
            <div
              key={s.label}
              className={`flex flex-col bg-bg-raised/50 px-5 py-5 md:px-6 md:py-6 ${i % 2 === 1 ? 'border-l border-line' : ''} ${
                i >= 2 ? 'border-t border-line md:border-t-0' : ''
              } ${i === 2 ? 'md:border-l' : ''}`}
            >
              <dt className="order-2 mt-1.5 text-[12.5px] leading-snug text-fg-muted">{s.label}</dt>
              <dd className="font-mono text-[26px] font-medium tracking-tight text-fg tabular-nums md:text-[30px]">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 px-1 text-[11px] text-fg-faint">Numbers as of {statsAsOf}.</p>

        {/* Worked at: typeset names, no logos. Recognition without colour or trademark noise. */}
        <div data-reveal className="mt-12 flex flex-col gap-4 md:mt-14 md:flex-row md:items-center md:gap-10">
          <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-faint">Worked at</p>
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-3 md:gap-x-10">
            {workedAt.map((c) => (
              <li
                key={c}
                className="text-[18px] font-semibold tracking-[-0.02em] text-fg-faint transition-colors duration-200 hover:text-fg-muted md:text-[20px]"
              >
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────── Selected work ───────────── */}
      <section id="work" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 md:px-8 md:py-24">
        <SectionHead index="01" title="Selected work" note={`${caseStudies.length} case studies, about 5 minutes each`} />

        <Spotlight as="article" className="group rounded-2xl border border-line bg-bg-raised">
          <Link
            href={`/work/${lead.slug}/`}
            className="nudge-on-hover grid gap-8 p-6 md:p-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12"
          >
            <div className="flex flex-col">
              <p className="font-mono text-[11px] text-fg-faint">
                {lead.index} · <span className="text-accent">{lead.eyebrow}</span>
              </p>
              <h3 className="mt-3 text-[24px] font-semibold leading-tight tracking-[-0.02em] text-fg md:text-[30px]">
                {lead.title}
              </h3>
              <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed text-fg-muted">{lead.summary}</p>
              <dl className="mt-6 flex gap-8">
                {lead.metrics.map((m) => (
                  <div key={m.label}>
                    <dd className="font-mono text-[20px] font-medium text-fg tabular-nums">{m.value}</dd>
                    <dt className="mt-0.5 text-[12px] text-fg-muted">{m.label}</dt>
                  </div>
                ))}
              </dl>
              <span className="mt-8 inline-flex items-center gap-1.5 text-[13px] font-medium text-fg lg:mt-auto lg:pt-8">
                Read the case study <ArrowRight size={14} className="nudge" />
              </span>
            </div>
            <div className="self-center rounded-xl border border-line bg-surface/60 p-4 md:p-5">
              <p className="mb-3 font-mono text-[10.5px] text-fg-faint">One day of the fleet, 00:00 → 24:00</p>
              {visuals[lead.slug]}
            </div>
          </Link>
        </Spotlight>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {rest.map((cs, i) => {
            // An odd card out spans the row, laid out like the lead card.
            const wide = rest.length % 2 === 1 && i === rest.length - 1;
            const metrics = (
              <dl className="flex gap-6">
                {cs.metrics.slice(0, wide ? 3 : 2).map((m) => (
                  <div key={m.label}>
                    <dd className="font-mono text-[17px] font-medium text-fg tabular-nums">{m.value}</dd>
                    <dt className="mt-0.5 text-[11.5px] text-fg-muted">{m.label}</dt>
                  </div>
                ))}
              </dl>
            );
            return (
              <Spotlight
                key={cs.slug}
                as="article"
                className={`group min-w-0 rounded-2xl border border-line bg-bg-raised ${wide ? 'md:col-span-2' : ''}`}
              >
                <Link
                  href={`/work/${cs.slug}/`}
                  data-reveal
                  style={{ ['--i' as string]: i }}
                  className={`nudge-on-hover h-full p-6 md:p-8 ${
                    wide ? 'grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12' : 'flex flex-col'
                  }`}
                >
                  <div className="flex flex-col">
                    <p className="font-mono text-[11px] text-fg-faint">
                      {cs.index} · <span className="text-accent">{cs.eyebrow}</span>
                    </p>
                    <h3 className="mt-3 text-[20px] font-semibold leading-snug tracking-[-0.015em] text-fg [text-wrap:balance] md:text-[22px]">
                      {cs.title}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-relaxed text-fg-muted">{cs.summary}</p>
                    {wide && (
                      <div className="mt-6 flex items-end justify-between gap-4 lg:mt-auto lg:pt-8">
                        {metrics}
                        <ArrowRight size={16} className="nudge mb-1 shrink-0 text-fg-muted" aria-hidden />
                      </div>
                    )}
                  </div>
                  <div className={`rounded-xl border border-line bg-surface/60 p-4 ${wide ? 'self-center' : 'mt-6'}`}>
                    {visuals[cs.slug]}
                  </div>
                  {!wide && (
                    <div className="mt-auto flex items-end justify-between gap-4 pt-7">
                      {metrics}
                      <ArrowRight size={16} className="nudge mb-1 shrink-0 text-fg-muted" aria-hidden />
                    </div>
                  )}
                </Link>
              </Spotlight>
            );
          })}
        </div>
      </section>

      {/* ───────────── Experience ───────────── */}
      <section id="experience" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 md:px-8 md:py-24">
        <SectionHead index="02" title="Experience" note={`Since 2014 · ${experience.length} companies`} />
        <div className="grid gap-12 lg:grid-cols-[1fr_2.2fr] lg:gap-16">
          <div data-reveal className="lg:sticky lg:top-24 lg:self-start">
            <p className="max-w-[34ch] text-[15px] leading-relaxed text-fg-muted">
              Twelve years across product companies, from a junior Java developer in Minsk to a Principal at
              Microsoft. Product Owner and Tech Lead for most of them.
            </p>
            <a
              href={profile.cvFile}
              download
              className="press mt-5 inline-flex items-center gap-2 text-[13px] font-medium text-fg hover:text-accent transition-colors"
            >
              <DownloadSimple size={14} /> Full CV, PDF
            </a>
          </div>

          <div>
            <HoverList
              className="-my-1"
              items={experience.map((r) => {
                const row = (
                  <div className="grid grid-cols-[84px_1fr] gap-4 py-4 md:grid-cols-[110px_1fr] md:gap-6">
                    <p className="pt-0.5 font-mono text-[11.5px] text-fg-faint tabular-nums">
                      {yearOf(r.start)} — {yearOf(r.end)}
                    </p>
                    <div>
                      <p className="text-[15px] font-medium text-fg">
                        {r.company}
                        {r.companyNote && <span className="font-normal text-fg-faint"> · {r.companyNote}</span>}
                      </p>
                      <p className="mt-0.5 text-[13px] text-fg-muted">
                        {r.title} · {r.location}
                      </p>
                      <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-fg-muted">
                        <Rich text={r.summary} />
                      </p>
                      {r.caseStudy && (
                        <span className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent">
                          Case study <ArrowRight size={12} className="nudge" />
                        </span>
                      )}
                    </div>
                  </div>
                );
                return r.caseStudy ? (
                  <Link key={r.company} href={`/work/${r.caseStudy}/`} className="nudge-on-hover block">
                    {row}
                  </Link>
                ) : (
                  <div key={r.company}>{row}</div>
                );
              })}
            />

            <div data-reveal className="mt-12">
              <p className="mb-2 flex items-baseline gap-3 border-b border-line pb-3 text-[13px] font-medium text-fg">
                Ventures
                <span className="font-normal text-fg-faint">Alongside the day job</span>
              </p>
              <HoverList
                items={ventures.map((v) => (
                  <a
                    key={v.name}
                    href={v.url}
                    className="nudge-on-hover grid grid-cols-[84px_1fr] gap-4 py-4 md:grid-cols-[110px_1fr] md:gap-6"
                  >
                    <p className="pt-0.5 font-mono text-[11.5px] text-fg-faint tabular-nums">
                      {yearOf(v.start)} — {yearOf(v.end)}
                    </p>
                    <div>
                      <p className="flex items-center gap-1.5 text-[15px] font-medium text-fg">
                        {v.name}
                        <ArrowUpRight size={13} className="nudge text-fg-faint" />
                      </p>
                      <p className="mt-0.5 text-[13px] text-fg-muted">
                        {v.role} · {v.urlLabel}
                      </p>
                      <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-fg-muted">{v.summary}</p>
                    </div>
                  </a>
                ))}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Also built ───────────── */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <SectionHead index="03" title="Also built" note="Products and tools of my own" />
        <div className="-mt-4 divide-y divide-line border-b border-line">
          {alsoBuilt.map((p, i) => {
            const inner = (
              <div className="grid gap-3 py-6 md:grid-cols-[200px_1fr_auto] md:gap-8">
                <div>
                  <p className="flex items-center gap-1.5 text-[15px] font-medium text-fg">
                    {p.name}
                    {p.url && <ArrowUpRight size={13} className="nudge text-fg-faint" />}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-fg-faint">
                    {p.kind} · {p.year}
                  </p>
                </div>
                <div>
                  <p className="max-w-[62ch] text-[14px] leading-relaxed text-fg-muted">{p.description}</p>
                  <p className="mt-1.5 text-[13px] text-fg-faint">
                    <Rich text={p.detail} />
                  </p>
                </div>
                <ul className="flex flex-wrap content-start gap-1.5 md:max-w-[220px] md:justify-end">
                  {p.stack.map((s) => (
                    <li key={s} className="rounded-md border border-line px-2 py-0.5 font-mono text-[10.5px] text-fg-muted">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            );
            return (
              <div key={p.name} data-reveal style={{ ['--i' as string]: i }}>
                {p.url ? (
                  <a href={p.url} className="nudge-on-hover block transition-colors hover:bg-surface/40">
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ───────────── Contact ───────────── */}
      <section id="contact" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-24 pt-8 md:px-8 md:pb-32">
        <div
          data-reveal
          className="relative overflow-hidden rounded-2xl border border-line bg-bg-raised px-6 py-12 md:px-12 md:py-16"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-accent-soft blur-3xl"
          />
          <div className="relative grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-end">
            <div>
              <h2 className="text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] text-fg md:text-[40px]">
                Building something hard?
                <span className="block text-fg-muted">Let’s talk.</span>
              </h2>
              <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-fg-muted">
                Frontend craft, product ownership and AI workflows: that’s where I do my best work. Email is
                the fastest way to reach me.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <CopyEmail email={profile.email} />
              <div className="flex gap-2">
                <a
                  href={`mailto:${profile.email}`}
                  className="press nudge-on-hover inline-flex h-10 items-center gap-2 rounded-lg bg-fg px-4 text-[14px] font-medium text-bg hover:opacity-90 transition-opacity"
                >
                  Write an email <ArrowRight size={15} className="nudge" />
                </a>
                <a
                  href={profile.cvFile}
                  download
                  className="press inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong px-4 text-[14px] font-medium text-fg hover:bg-surface-2 transition-colors"
                >
                  <DownloadSimple size={15} /> CV
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
