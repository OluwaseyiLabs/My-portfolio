import { useEffect, useState } from 'react'
import CaseStudyBody from '../components/CaseStudyBody'
import ShowReel from '../components/ShowReel'
import AutoVideo from '../components/AutoVideo'
import ProfileCard from '../components/ProfileCard'
import { fetchSkills } from '../lib/supabase'
import { fallbackSkills } from '../lib/skillsFallback'
import type { DraftSection, PendingImage, PortfolioProject, PortfolioSkill, ProjectSection } from '../types/portfolio'

interface ProjectPreviewModalProps {
  project: Partial<PortfolioProject>
  images: PendingImage[]
  sections: DraftSection[]
  /** images for the card animation (already filtered by the Enabled switch) */
  reelUrls: string[]
  reelBackground?: string
  onClose: () => void
}

type Tab = 'card' | 'page'

/** Exactly what visitors see: first the homepage card, then the full project page behind "View Project". */
export default function ProjectPreviewModal({ project, images, sections, reelUrls, reelBackground, onClose }: ProjectPreviewModalProps) {
  const [tab, setTab] = useState<Tab>('card')
  const [skills, setSkills] = useState<PortfolioSkill[]>(fallbackSkills)

  useEffect(() => {
    let alive = true
    fetchSkills().then((rows) => alive && rows.length > 0 && setSkills(rows))
    return () => {
      alive = false
    }
  }, [])

  const projectImages = images.map((img, i) => ({
    id: img.id,
    project_id: project.id || 'preview',
    storage_path: img.storagePath || '',
    public_url: img.previewUrl,
    alt_text: img.altText,
    caption: img.caption,
    sort_order: i,
    is_primary: img.isPrimary,
  }))
  const cover = projectImages.find((i) => i.is_primary) ?? projectImages[0]

  const full = {
    technologies: [],
    status: 'DRAFT',
    featured: false,
    sort_order: 0,
    category: 'WEB_DEVELOPMENT',
    title: '',
    slug: '',
    ...project,
    images: projectImages,
  } as PortfolioProject

  const previewSections: ProjectSection[] = sections.map((s, i) => ({
    id: s.id,
    project_id: full.id,
    sort_order: i,
    heading: s.heading || null,
    subheading: s.subheading || null,
    body: s.body || null,
    images: s.images.map((im) => ({ url: im.previewUrl, storage_path: im.storagePath || '', alt: im.alt, device: im.device })),
  }))

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-3 sm:p-8" role="dialog" aria-modal="true">
      <div className="relative w-full max-w-5xl bg-bg text-fg max-h-[94dvh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-20 bg-fg text-bg px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-fg">
          <div className="flex items-center gap-3">
            <span className="bg-bg text-fg text-[10px] font-black uppercase px-2 py-0.5 tracking-wider">Preview</span>
            <div className="flex">
              {(
                [
                  ['card', 'Homepage card'],
                  ['page', 'Full project page'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`px-3 py-1 text-xs font-semibold border border-bg/40 ${
                    tab === id ? 'bg-bg text-fg' : 'text-bg/80 hover:text-bg'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-bg hover:text-bg/70 text-xs font-semibold px-2 py-1 border border-bg/30 hover:border-bg transition-colors"
          >
            Close Preview ✕
          </button>
        </div>

        {tab === 'card' ? (
          <div className="p-6 sm:p-10">
            <div className="max-w-2xl mx-auto">
              <div className={`overflow-hidden ${reelUrls.length >= 2 && !(project.video_is_cover && project.video_url) ? '' : 'border border-fg'}`} style={{ aspectRatio: '16/10' }}>
                {project.video_is_cover && project.video_url ? (
                  <AutoVideo src={project.video_url} poster={cover?.public_url} label="Cover video" className="w-full h-full object-cover" />
                ) : reelUrls.length >= 2 ? (
                  <ShowReel urls={reelUrls} alt={project.title || ''} background={reelBackground} className="w-full h-full" />
                ) : cover ? (
                  <img src={cover.public_url} alt={cover.alt_text} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-surface flex items-center justify-center text-xs text-faint">No image yet</div>
                )}
              </div>
              <h3 className="mt-6 text-2xl font-black tracking-tight">{project.title || 'Untitled project'}</h3>
              {project.short_description && <p className="mt-3 text-base text-muted leading-relaxed">{project.short_description}</p>}
              <button
                onClick={() => setTab('page')}
                className="mt-4 inline-flex items-center gap-2 text-base font-semibold border-b border-fg pb-0.5 hover:opacity-60 transition-opacity"
              >
                View Project ↗
              </button>
            </div>
          </div>
        ) : (
          <div className="px-6 pb-12">
            <CaseStudyBody project={full} sections={previewSections} skills={skills} />
            <div className="mt-20 mx-auto max-w-2xl border-t border-line pt-10">
              <ProfileCard />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
