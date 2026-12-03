import { useAspects } from '../lib/useAspects'
import { resolveToolIcons } from '../lib/toolIcons'
import AutoVideo from './AutoVideo'
import { safeMediaUrl } from '../lib/safeUrl'
import { useContent } from '../context/ContentContext'
import type { PortfolioProject, PortfolioSkill, ProjectSection, SectionImage } from '../types/portfolio'

/** Image with a subtle, smooth zoom on hover (stays inside its frame). */
function ZoomImage({ src, alt, className = '', lazy = true }: { src: string; alt: string; className?: string; lazy?: boolean }) {
  return (
    <div className={`group overflow-hidden border border-line bg-surface rounded-[5px] ${className}`}>
      <img
        src={safeMediaUrl(src)}
        alt={alt}
        loading={lazy ? 'lazy' : undefined}
        decoding="async"
        className="block w-full h-auto transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </div>
  )
}

function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} className="text-sm text-muted leading-relaxed">
            {p}
          </p>
        ))}
    </>
  )
}

function MetaItem({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`px-5 first:pl-0 last:pr-0 border-l border-line first:border-l-0 text-left ${className}`}>
      <p className="text-[11px] font-medium tracking-[0.15em] uppercase text-muted">{label}</p>
      <div className="mt-2 text-sm text-fg">{children}</div>
    </div>
  )
}

function ToolsValue({ tools, icons }: { tools: string[]; icons: string[] }) {
  const { t } = useContent()
  return (
    <span className="inline-flex items-center gap-3">
      {icons.length > 0 && (
        <span className="inline-flex -space-x-2" aria-hidden="true">
          {icons.slice(0, 4).map((url) => (
            <span
              key={url}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-white shadow-sm"
            >
              <img src={url} alt="" className="h-5 w-5 object-contain" />
            </span>
          ))}
        </span>
      )}
      <span>{tools.join(', ')}, {t('project.toolsMore')}</span>
    </span>
  )
}

/**
 * A section's images. Desktop and mobile shots are paired in one row: desktop 70% | gap 2% | mobile 28%
 * (the phone is never taller than its desktop neighbour). Images not tagged in Studio are sorted
 * automatically: tall ones count as mobile, wide ones as desktop. Tagged 'full' stay full width.
 */
function SectionImages({ images, sectionKey }: { images: SectionImage[]; sectionKey: string }) {
  const aspects = useAspects(images.filter((i) => !i.device).map((i) => i.url))
  const kindOf = (i: SectionImage): 'desktop' | 'mobile' | 'full' => {
    if (i.device) return i.device
    const a = aspects[i.url]
    if (a === undefined) return 'full'
    return a < 0.9 ? 'mobile' : 'desktop'
  }
  const desktops = images.filter((i) => kindOf(i) === 'desktop')
  const mobiles = images.filter((i) => kindOf(i) === 'mobile')
  const others = images.filter((i) => kindOf(i) === 'full')
  const rows = Math.max(desktops.length, mobiles.length)
  return (
    <div className="mt-5 space-y-4">
      {Array.from({ length: rows }, (_, r) => {
        const d = desktops[r]
        const m = mobiles[r]
        if (d && m) {
          return (
            <div
              key={`${sectionKey}-pair-${r}`}
              className="grid grid-cols-[70fr_2fr_28fr] items-stretch md:-mx-12"
            >
              <ZoomImage src={d.url} alt={d.alt} className="self-start" />
              <div aria-hidden="true" />
              <div className="relative border border-line bg-surface rounded-[5px] overflow-hidden group">
                <img
                  src={safeMediaUrl(m.url)}
                  alt={m.alt}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-contain p-2 transition-transform duration-[900ms] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </div>
            </div>
          )
        }
        const solo = d ?? m
        return <ZoomImage key={`${sectionKey}-solo-${r}`} src={solo.url} alt={solo.alt} className={m ? 'max-w-[40%] mx-auto' : ''} />
      })}
      {others.map((img, ii) => (
        <ZoomImage key={`${sectionKey}-${ii}`} src={img.url} alt={img.alt} />
      ))}
    </div>
  )
}

interface Props {
  project: PortfolioProject
  sections: ProjectSection[]
  skills: PortfolioSkill[]
}

/** The project page content (title, details, cover, case-study sections). Used by the public page and by Studio's preview. */
export default function CaseStudyBody({ project, sections, skills }: Props) {
  const { t } = useContent()
  const images = project.images ?? []
  const cover = images.find((i) => i.is_primary) ?? images[0]
  // Tools typed in Studio; older projects fall back to their technology tags
  const tools = ((project.tools && project.tools.length > 0 ? project.tools : project.technologies) ?? []).filter(Boolean)
  const toolIcons = resolveToolIcons(tools, skills)
  // AI automation projects created before case studies: show their challenge/solution as sections
  const shownSections: ProjectSection[] =
    sections.length > 0
      ? sections
      : [
          ['The challenge', 'Core challenge', project.core_challenge],
          ['The solution', 'What was built', project.solution_delivered],
        ]
          .filter(([, , body]) => !!body)
          .map(([heading, subheading, body], i) => ({
            id: `legacy-${i}`,
            project_id: project.id,
            sort_order: i,
            heading: heading as string,
            subheading: subheading as string,
            body: body as string,
            images: [],
          }))
  const extraImages = shownSections.length === 0 ? images.filter((i) => i.id !== cover?.id) : []
  const hasMeta = project.year || project.role || project.platform || tools.length > 0

  return (
    <>
        {/* Title + summary */}
        <div className="pt-14 text-center">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight">{project.title}</h1>
          {project.short_description && (
            <p className="mt-5 max-w-xl mx-auto text-muted leading-relaxed">{project.short_description}</p>
          )}
        </div>

        {/* Year / Role / Platform / Tools */}
        {hasMeta && (
          <div className="mt-10 flex flex-wrap justify-center gap-y-6">
            {project.year && <MetaItem label={t('project.year')}>{project.year}</MetaItem>}
            {project.role && <MetaItem label={t('project.role')}>{project.role}</MetaItem>}
            {project.platform && <MetaItem label={t('project.platform')}>{project.platform}</MetaItem>}
            {tools.length > 0 && (
              <MetaItem label={t('project.tools')}>
                <ToolsValue tools={tools} icons={toolIcons} />
              </MetaItem>
            )}
          </div>
        )}

        {/* Cover: a video chosen as cover plays by itself when it scrolls into view */}
        {project.video_url && project.video_is_cover && (
          <div className="mt-14 mx-auto max-w-3xl bg-black border border-line overflow-hidden">
            <AutoVideo
              src={project.video_url}
              poster={cover?.public_url}
              controls
              label={`${project.title} video`}
              className="w-full h-auto block"
            />
          </div>
        )}
        {!(project.video_url && project.video_is_cover) && cover && (
          <ZoomImage
            src={cover.public_url}
            alt={cover.alt_text || project.title}
            lazy={false}
            className="mt-14 mx-auto max-w-3xl"
          />
        )}

        {project.video_url && !project.video_is_cover && (
          <div className="mt-8 mx-auto max-w-3xl bg-black border border-line overflow-hidden">
            <AutoVideo
              src={project.video_url}
              poster={cover?.public_url}
              controls
              label={`${project.title} video`}
              className="w-full h-auto block"
            />
          </div>
        )}

        {/* Sections */}
        {shownSections.length > 0 && (
          <div className="mt-16 mx-auto max-w-2xl space-y-14">
            {shownSections.map((section, i) => (
              <section key={section.id} aria-label={section.heading || `Section ${i + 1}`}>
                <p className="text-xs text-muted">
                  {String(i + 1).padStart(2, '0')}
                  {section.heading ? `: ${section.heading}` : ''}
                </p>
                {section.subheading && (
                  <h2 className="mt-1.5 text-base font-bold text-fg leading-snug">{section.subheading}</h2>
                )}
                {section.body && (
                  <div className="mt-3 space-y-3">
                    <Paragraphs text={section.body} />
                  </div>
                )}
                {section.images.length > 0 && <SectionImages images={section.images} sectionKey={section.id} />}
              </section>
            ))}
          </div>
        )}

        {/* Fallback gallery for projects without written sections */}
        {extraImages.length > 0 && (
          <div className="mt-12 mx-auto max-w-3xl space-y-4">
            {extraImages.map((img) => (
              <figure key={img.id}>
                <ZoomImage src={img.public_url} alt={img.alt_text || project.title} />
                {img.caption && <figcaption className="mt-2 text-xs text-muted">{img.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
    </>
  )
}
