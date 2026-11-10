import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LandingFooter, LandingNav } from '../../../components/landing-shell'
import { CommandTyper } from '../../../components/liquid/command-typer'
import { RvLine, RvWord } from '../../../components/liquid/heading'
import { USE_CASES, getUseCase, type UseCase } from '../data'
import '../../landing.css'
import '../../liquid.css'

type PageProps = { params: Promise<{ slug: string }> }

const CALL_URL = 'https://cal.com/vatsal-shah-sbzsly/amplify-demo'

const visibleUseCases = USE_CASES.filter((item) => item.slug !== 'marketplace-files')

export function generateStaticParams() {
  return visibleUseCases.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const useCase = getUseCase(slug)
  return {
    title: useCase ? `${useCase.label} | Amplify` : 'Amplify Use Case',
    description: useCase?.summary,
  }
}

const stateClass = (state: string) => `uc-state uc-state-${state.toLowerCase()}`
const delay = (index: number) => ({ '--d': index } as CSSProperties)

/** The hero visual: the workspace answering this page's own request. */
function AppWindow({ useCase }: { useCase: UseCase }) {
  return (
    <div className="uc-window" data-state="answered" aria-label={`${useCase.label} workflow preview`}>
      <div className="uc-window-chrome" aria-hidden="true">
        <span className="uc-dots"><i /><i /><i /></span>
        <span>{useCase.appLabel}</span>
        <span className="uc-live"><i /> Amplify workspace</span>
      </div>
      <div className="uc-command">
        <img src="/logo.png" alt="" />
        <CommandTyper text={useCase.command} />
        <span className="uc-send" aria-hidden="true">↑</span>
      </div>
      <div className="uc-window-body">
        <div className="uc-sources">
          <span className="uc-label">From your existing files</span>
          {useCase.sources.map((source, index) => (
            <div className="uc-file" key={source} style={delay(index)}>
              <span className="uc-file-icon" aria-hidden="true">{source.endsWith('.csv') ? '▧' : '▤'}</span>
              <span>{source}</span>
              <b aria-hidden="true">✓</b>
            </div>
          ))}
        </div>
        <div className="uc-output">
          <div className="uc-output-top">
            <strong>{useCase.tableTitle}</strong>
            <span className="uc-state uc-state-ready">Ready to review</span>
          </div>
          {useCase.tableRows.map((row, index) => (
            <div className="uc-row" key={`${row[0]}-${row[1]}`} style={delay(index)}>
              <div>
                <strong>{row[0]}</strong>
                <span>{row[1]} · {row[2]}</span>
              </div>
              <span className={stateClass(row[3])}>{row[3]}</span>
            </div>
          ))}
          <div className="uc-output-footer">
            <span>Evidence stays with every decision</span>
            <span>Review →</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/** One visual per story point: where the work starts, what it finds, what ships. */
function StoryVisual({ useCase, index }: { useCase: UseCase; index: number }) {
  if (index === 0) {
    return (
      <div className="uc-visual uc-visual-sources" aria-hidden="true">
        <div className="uc-visual-files">
          {useCase.sources.map((source, i) => (
            <span key={source} style={delay(i)}>
              <i>{source.endsWith('.csv') ? '▧' : '▤'}</i>
              {source}
            </span>
          ))}
        </div>
        <div className="uc-visual-hub">
          <img src="/logo.png" alt="" />
          <strong>Amplify</strong>
          <small>Sales, product details and images stay connected.</small>
        </div>
      </div>
    )
  }
  if (index === 1) {
    return (
      <div className="uc-visual uc-visual-table" aria-hidden="true">
        <div className="uc-visual-head">
          <strong>{useCase.tableTitle}</strong>
          <span>{useCase.label}</span>
        </div>
        {useCase.tableRows.map((row, i) => (
          <div className="uc-visual-row" key={`${row[0]}-${i}`} style={delay(i)}>
            <span>{row[0]}</span>
            <span>{row[1]}</span>
            <span>{row[2]}</span>
            <span className={stateClass(row[3])}>{row[3]}</span>
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className="uc-visual uc-visual-actions" aria-hidden="true">
      {useCase.actions.map(([title, body, state], i) => (
        <div className="uc-action" key={title} style={delay(i)}>
          <span className={`uc-action-dot uc-action-dot-${state.toLowerCase()}`} />
          <div>
            <strong>{title}</strong>
            <small>{body}</small>
          </div>
          <span className={stateClass(state)}>{state}</span>
        </div>
      ))}
    </div>
  )
}

function Story({ useCase }: { useCase: UseCase }) {
  return (
    <section className="uc-story" id="workflow">
      <div className="uc-section-heading">
        <p className="uc-eyebrow">How it works</p>
        <h2>
          <RvLine>One clear workflow.</RvLine>
          <RvLine><em>Work your team can review.</em></RvLine>
        </h2>
      </div>
      {useCase.story.map((story, index) => (
        <article className={`uc-feature${index % 2 ? ' is-flipped' : ''}`} key={story.label}>
          <div className="uc-feature-copy">
            <span className="uc-feature-number">0{index + 1}</span>
            <p className="uc-eyebrow">{story.label}</p>
            <h3>{story.title}</h3>
            <p className="uc-feature-body">{story.body}</p>
          </div>
          <StoryVisual useCase={useCase} index={index} />
        </article>
      ))}
      <ol className="uc-steps" aria-label="Workflow steps">
        {useCase.steps.map((step, index) => (
          <li key={step} style={delay(index)}>
            <span>0{index + 1}</span>
            <strong>{step}</strong>
          </li>
        ))}
      </ol>
    </section>
  )
}

function RelatedUseCases({ useCase }: { useCase: UseCase }) {
  return (
    <section className="uc-related">
      <div className="uc-related-heading">
        <div>
          <p className="uc-eyebrow">More from Amplify</p>
          <h2><RvLine>Connected work, one place.</RvLine></h2>
        </div>
        <Link className="text-link" href="/#early-access">Talk with our team <span aria-hidden="true">↗</span></Link>
      </div>
      <div className="uc-related-grid" data-lq-carousel>
        {visibleUseCases.filter((item) => item.slug !== useCase.slug).map((item) => (
          <Link key={item.slug} href={`/use-cases/${item.slug}`} className="uc-related-card">
            <span>{item.label}</span>
            <strong>{item.headline}</strong>
            <i aria-hidden="true">↗</i>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default async function UseCasePage({ params }: PageProps) {
  const { slug } = await params
  const useCase = visibleUseCases.find((item) => item.slug === slug)
  if (!useCase) notFound()
  const words = useCase.headline.split(' ')

  return (
    <main className="landing-page uc-page">
      <LandingNav />
      <section className="uc-hero">
        <p className="uc-eyebrow uc-hero-eyebrow">{useCase.eyebrow}</p>
        <h1 className="lq-hero-title">
          {words.map((word, index) => (
            <span key={`${word}-${index}`}>
              <RvWord i={index}>{word}</RvWord>{index < words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h1>
        <p className="uc-summary">{useCase.summary}</p>
        <div className="uc-actions">
          <a className="button-primary" href="#workflow">See how it works <span aria-hidden="true">↓</span></a>
          <a className="text-link" href={CALL_URL}>Book a call <span aria-hidden="true">↗</span></a>
        </div>
        <AppWindow useCase={useCase} />
      </section>

      <section className="uc-metrics" aria-label={`${useCase.label} overview`}>
        {useCase.metrics.map(([value, label]) => (
          <div className="uc-metric" key={label}>
            <strong data-count>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </section>

      <Story useCase={useCase} />

      <section className="uc-close">
        <div className="uc-close-panel">
          <p className="uc-eyebrow">A better way to get the work done</p>
          <h2><RvLine>{useCase.proof}</RvLine></h2>
          <a className="button-primary" href={CALL_URL}>Bring us your workflow <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <RelatedUseCases useCase={useCase} />
      <LandingFooter />
    </main>
  )
}
