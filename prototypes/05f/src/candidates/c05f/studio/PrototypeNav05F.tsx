/** Page pills shared by the two isolated 05F prototypes (#/fusion/studio, #/fusion/plans). */
const links = [
  { href: '#/fusion', id: 'P01', label: '创作工作台' },
  { href: '#/fusion/studio', id: 'P01 · 原型', label: '创作输入' },
  { href: '#/fusion/account/plan', id: 'P05', label: '我的账户' },
  { href: '#/fusion/plans', id: 'P05 · 线框', label: '会员方案' },
  { href: '#/fusion/motion', id: 'LAB', label: '动效实验室' },
]

export default function PrototypeNav05F({ current }: { current: string }) {
  return (
    <nav aria-label="融合版页面" className="flex flex-wrap gap-2">
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          aria-current={l.href === current ? 'page' : undefined}
          className="pg-focus flex items-center gap-2 rounded-full border border-[var(--pg-line)] bg-[var(--pg-panel)] py-1.5 pl-3 pr-3.5 text-[12.5px] transition-colors hover:border-[var(--pg-ink)] aria-[current=page]:border-[var(--pg-ink)] aria-[current=page]:bg-[var(--pg-ink)] aria-[current=page]:text-[var(--pg-bg)]"
        >
          <span className="font-mono text-[11px] opacity-70">{l.id}</span>
          <span className="font-medium">{l.label}</span>
        </a>
      ))}
    </nav>
  )
}
