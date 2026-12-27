import { twMerge } from 'tailwind-merge'
import githubMark from './github-mark.svg'

export function GithubLink({ compact = false }: { compact?: boolean }) {
  return (
    <a
      className={twMerge(
        'tap-control forge-press inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-control-border bg-surface px-4 text-sm font-semibold text-text-primary hover:border-primary hover:text-primary',
        compact && 'min-w-11 px-2 sm:px-4',
      )}
      href="https://github.com/julioceno/forge"
      target="_blank"
      rel="noopener noreferrer"
    >
      <span
        aria-hidden="true"
        className="size-[18px] shrink-0 bg-current mask-contain mask-center mask-no-repeat"
        style={{ maskImage: `url("${githubMark}")` }}
      />
      <span className={compact ? 'sr-only sm:not-sr-only' : undefined}>Ver no GitHub</span>
    </a>
  )
}
