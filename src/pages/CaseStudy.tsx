import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchPublishedProjectBySlug, fetchSkills } from '../lib/supabase'
import { fallbackSkills } from '../lib/skillsFallback'
import ThemeToggle from '../components/ThemeToggle'
import CaseStudyBody from '../components/CaseStudyBody'
import ProfileCard from '../components/ProfileCard'
import { safeUrl } from '../lib/safeUrl'
import { useContent } from '../context/ContentContext'
import type { PortfolioProject, PortfolioSkill, ProjectSection } from '../types/portfolio'

type LoadState = 'loading' | 'ready' | 'missing'

export default function CaseStudy() {
  const { t } = useContent()
  const { slug = '' } = useParams()
  const [state, setState] = useState<LoadState>('loading')
  const [project, setProject] = useState<PortfolioProject | null>(null)
  const [sections, setSections] = useState<ProjectSection[]>([])
  const [skills, setSkills] = useState<PortfolioSkill[]>(fallbackSkills)

  useEffect(() => {
    window.scrollTo(0, 0)
    let alive = true
    setState('loading')
    Promise.all([fetchPublishedProjectBySlug(slug), fetchSkills()]).then(([result, skillRows]) => {
      if (!alive) return
      if (skillRows.length > 0) setSkills(skillRows)
      if (!result) {
        setState('missing')
        return
      }
      setProject(result.project)
      setSections(result.sections)
      setState('ready')
    })
    return () => {
      alive = false
    }
  }, [slug])

  useEffect(() => {
    if (project) document.title = `${project.title} | Oluwaseyi`
    return () => {
      document.title = t('site.title')
    }
  }, [project])

  const backTo = project?.category === 'AI_AUTOMATION' ? '/#work' : '/#web-design'

  const topBar = (
    <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
      <Link
        to={backTo}
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-fg rounded-sm"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M12 7H2M6 3L2 7l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t('project.back')}
      </Link>
      <ThemeToggle />
    </div>
  )

  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-bg text-fg">
        {topBar}
        <div className="max-w-2xl mx-auto px-6 pt-16 animate-pulse space-y-4" aria-busy="true">
          <div className="h-8 w-2/3 mx-auto bg-surface" />
          <div className="h-4 w-1/2 mx-auto bg-surface" />
          <div className="h-64 bg-surface mt-10" />
        </div>
      </div>
    )
  }

  if (state === 'missing' || !project) {
    return (
      <div className="min-h-screen bg-bg text-fg">
        {topBar}
        <div className="max-w-2xl mx-auto px-6 pt-24 text-center">
          <h1 className="text-3xl font-black tracking-tight">{t('project.notFoundTitle')}</h1>
          <p className="mt-3 text-muted">{t('project.notFoundText')}</p>
          <Link
            to={backTo}
            className="mt-8 inline-flex px-6 py-3 bg-fg text-bg text-sm font-semibold border border-fg hover:bg-bg hover:text-fg transition-colors"
          >
            {t('project.notFoundButton')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="border-b border-line">{topBar}</header>

      <main className="max-w-5xl mx-auto px-6 pb-24">
        <CaseStudyBody project={project} sections={sections} skills={skills} />


        {/* Who made this + how to reach me */}
        <div className="mt-20 mx-auto max-w-2xl border-t border-line pt-10">
          <ProfileCard />
        </div>

        {/* Footer actions */}
        <div className="mt-10 mx-auto max-w-2xl flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
          <Link
            to={backTo}
            className="text-sm font-semibold text-fg border-b border-fg pb-0.5 hover:opacity-60 transition-opacity"
          >
            ← {t('project.allProjects')}
          </Link>
          {safeUrl(project.project_url) && (
            <a
              href={safeUrl(project.project_url)}
              data-track={`project-visit:${project.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-fg text-bg text-sm font-semibold border border-fg hover:bg-bg hover:text-fg transition-colors"
            >
              {project.category === 'AI_AUTOMATION' ? t('project.visitDemo') : t('project.visitSite')} ↗
            </a>
          )}
        </div>
      </main>
    </div>
  )
}
