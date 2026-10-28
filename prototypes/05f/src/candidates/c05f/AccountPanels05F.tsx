import { useState, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { useMotion } from '../../shared/motion'
import { faqs05F, helpCats05F, helpModules05F, manualChapters05F, videos05F, type HelpCat05F } from './account05f'
import { prefsActions05F, usePrefs05F, type Prefs05F } from './accountStore05f'
import { Glyph05F, Scene05F, Switch05F, Todo05F, type Feedback05F, type GlyphName05F } from './AccountParts05F'
import { previewCue05F, soundSupported05F, type Cue05F } from './sound05f'

type Notify = (text: string, tone?: 'ok' | 'warn') => void

const cues: { id: Cue05F; label: string; desc: string; demo: string; tone?: 'error' }[] = [
  { id: 'success', label: '成功提示音', desc: '登录、保存、开通会员等操作成功时', demo: '模拟成功：资料已保存（演示）' },
  { id: 'info', label: '普通提醒音', desc: '权限不足、额度提醒、取消操作时', demo: '模拟提醒：AI 图片生成今日仅剩 1 张（示例额度）' },
  { id: 'error', label: '严重错误警示音', desc: '登录、保存、开通等请求失败时', demo: '模拟严重错误：网络连接中断，操作未完成（演示）', tone: 'error' },
]

function Row({
  icon,
  title,
  desc,
  children,
  sub,
  off,
  tone,
}: {
  icon?: ReactNode
  title: string
  desc: ReactNode
  children: ReactNode
  sub?: boolean
  off?: boolean
  tone?: 'error' | 'mute'
}) {
  return (
    <div className="p05-row" data-sub={sub} data-off={off}>
      {icon && (
        <span className="p05-ic" data-tone={off ? 'mute' : tone}>
          {icon}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="p05-row-t text-[13.5px] font-medium">{title}</p>
        <p className="mt-0.5 text-[12px] leading-relaxed text-[var(--mute)]">{desc}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  )
}

/* ---------------- 系统偏好 ---------------- */

export function PrefsSection05F({ feedback, notify }: { feedback: Feedback05F; notify: Notify }) {
  const prefs = usePrefs05F()
  const motion = useMotion()
  const supported = soundSupported05F()
  const follow = motion.userChoice === null

  const setPref = (k: keyof Prefs05F, on: boolean, label: string) => {
    if (!prefsActions05F.set(k, on)) return
    notify(`已${on ? '开启' : '关闭'}${label} · 已保存并同步到所有页面`, on ? 'ok' : 'warn')
  }
  const preview = (c: Cue05F) => {
    if (!previewCue05F(c)) notify('当前浏览器无法播放提示音', 'warn')
  }
  const motionGlyph = (name: GlyphName05F) => <Glyph05F name={name} size={16} />

  return (
    <div className="grid grid-cols-[1fr_392px] items-start gap-4">
      <section className="p05-card px-5 pb-2 pt-4" aria-labelledby="p05-sound">
        <div className="p05-card-h">
          <h2 id="p05-sound" className="p05-card-t">
            提示音
          </h2>
          <span className="text-[11.5px] text-[var(--faint)]">浏览器本地合成，不加载音频文件</span>
        </div>
        {!supported && (
          <p className="p05-inline-err mt-3">
            <Icon name="info" size={14} className="mt-[1px] shrink-0" />
            当前浏览器不支持 Web Audio，提示音无法播放；其余反馈（提示条、错误横幅）照常显示。
          </p>
        )}
        <div className="mt-1">
          <Row
            icon={motionGlyph(prefs.sound ? 'sound' : 'mute')}
            title="提示音总开关"
            desc={prefs.sound ? '已开启 · 按下方各类型的设置播放' : '已关闭 · 不播放任何提示音（试听除外）'}
          >
            <Switch05F label="提示音总开关" on={prefs.sound} onChange={(on) => setPref('sound', on, '提示音')} />
          </Row>
          {cues.map((c) => (
            <Row key={c.id} sub title={c.label} desc={c.desc} off={!prefs.sound || !prefs[c.id]}>
              <button type="button" className="p04-act h-[28px] px-2.5" onClick={() => preview(c.id)} disabled={!supported}>
                <Icon name="play" size={12} />
                试听
              </button>
              <Switch05F label={c.label} on={prefs[c.id]} disabled={!prefs.sound} onChange={(on) => setPref(c.id, on, c.label)} />
            </Row>
          ))}
        </div>
        <div className="mt-1 border-t border-[var(--line-2)] py-3.5">
          <p className="text-[12px] font-medium text-[var(--mute)]">按当前设置触发一次反馈</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {cues.map((c) => (
              <button key={c.id} type="button" className="p04-act" data-danger={c.tone === 'error'} onClick={() => feedback(c.demo, c.id)}>
                <Icon name={c.id === 'success' ? 'check' : c.id === 'info' ? 'info' : 'x'} size={13} stroke={2.2} />
                {c.id === 'success' ? '模拟成功' : c.id === 'info' ? '模拟提醒' : '模拟严重错误'}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11.5px] text-[var(--faint)]">「试听」不受开关影响；模拟反馈会按开关决定是否发声，并显示对应的提示条或错误横幅。</p>
        </div>
      </section>

      <div className="flex flex-col gap-4">
        <section className="p05-card px-5 pb-2 pt-4" aria-labelledby="p05-motion">
          <div className="p05-card-h">
            <h2 id="p05-motion" className="p05-card-t">
              动态效果
            </h2>
            <span className="text-[11.5px] text-[var(--faint)]">P01–P05 同步生效</span>
          </div>
          <div className="mt-1">
            <Row icon={motionGlyph('motion')} title="页面动效" desc="过渡、加载与装饰动画的总开关，与顶部「动效」按钮同步">
              <Switch05F
                label="页面动效"
                on={motion.enabled}
                onChange={(on) => {
                  if (!motion.setEnabled(on)) return
                  notify(`已${on ? '开启' : '关闭'}页面动效 · P01–P05 同步生效，刷新后保持`, on ? 'ok' : 'warn')
                }}
              />
            </Row>
            <Row
              icon={motionGlyph('system')}
              title="跟随系统「减少动态效果」"
              desc={
                <>
                  系统当前<b className="font-medium text-[var(--ink)]">{motion.systemReduced ? '已开启' : '未开启'}</b>减少动态效果
                  {follow ? '，页面动效随系统自动切换' : '，正在使用你的手动选择'}
                </>
              }
            >
              <Switch05F
                label="跟随系统减少动态效果设置"
                on={follow}
                onChange={(on) => {
                  if (!(on ? motion.followSystem() : motion.setEnabled(motion.enabled))) return
                  notify(on ? '页面动效已改为跟随系统设置' : '已改为手动控制页面动效')
                }}
              />
            </Row>
            <Row
              icon={motionGlyph('wave')}
              title="动态背景"
              off={!motion.enabled || !prefs.bg}
              desc={motion.enabled ? '海浪、星光、月亮与 Logo 光效，P01–P05 通用' : '页面动效关闭时不播放'}
            >
              <Switch05F label="动态背景" on={prefs.bg} disabled={!motion.enabled} onChange={(on) => setPref('bg', on, '动态背景')} />
            </Row>
            <Row
              icon={motionGlyph('fish')}
              title="动物装饰"
              off={!motion.enabled || !prefs.fauna}
              desc={motion.enabled ? '海鸥、游鱼与气泡' : '页面动效关闭时不播放'}
            >
              <Switch05F label="动物装饰" on={prefs.fauna} disabled={!motion.enabled} onChange={(on) => setPref('fauna', on, '动物装饰')} />
            </Row>
            <Row
              icon={motionGlyph('leaf')}
              title="植物装饰"
              off={!motion.enabled || !prefs.flora}
              desc={motion.enabled ? '随水摆动的海草' : '页面动效关闭时不播放'}
            >
              <Switch05F label="植物装饰" on={prefs.flora} disabled={!motion.enabled} onChange={(on) => setPref('flora', on, '植物装饰')} />
            </Row>
          </div>
        </section>

        <section className="p05-card overflow-hidden" aria-labelledby="p05-preview">
          <div className="relative h-[120px]">
            <Scene05F className="absolute inset-0 h-full w-full" />
            <span className="absolute left-3 top-3 rounded-full bg-[rgba(6,43,47,.55)] px-2 py-0.5 text-[11px] text-[#e6f2ef]">实时预览</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-3">
            <div className="min-w-0 flex-1">
              <h2 id="p05-preview" className="text-[12.5px] font-medium">
                {motion.enabled
                  ? `背景${prefs.bg ? '开' : '关'} · 动物${prefs.fauna ? '开' : '关'} · 植物${prefs.flora ? '开' : '关'}`
                  : '页面动效已关闭 · 全部静止'}
              </h2>
              <p className="mt-0.5 text-[11.5px] text-[var(--faint)]">关闭后可前往创作工作台确认设置已保留</p>
            </div>
            <a href="#/fusion" className="p04-act shrink-0">
              前往 P01 查看
              <Icon name="arrowRight" size={13} />
            </a>
          </div>
        </section>

        <section className="flex items-center gap-3 rounded-[12px] border border-dashed border-[var(--line)] px-4 py-3" aria-label="偏好保存">
          <Icon name="database" size={15} className="shrink-0 text-[var(--tide)]" />
          <p className="flex-1 text-[11.5px] leading-relaxed text-[var(--mute)]">偏好保存在本浏览器，切换页面或刷新后保持。</p>
          <button
            type="button"
            className="c05-ghost p04-hbtn h-[28px] shrink-0 px-2 text-[12px]"
            onClick={() => {
              if (!prefsActions05F.reset()) return
              if (!motion.followSystem()) return
              notify('已恢复默认偏好：提示音全部开启，动态效果跟随系统')
            }}
          >
            <Icon name="refresh" size={13} />
            恢复默认
          </button>
        </section>
      </div>
    </div>
  )
}

/* ---------------- 使用帮助 ---------------- */

export function HelpSection05F() {
  const [cat, setCat] = useState<'all' | HelpCat05F>('all')
  const mods = cat === 'all' ? helpModules05F : helpModules05F.filter((m) => m.cat === cat)
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <section className="p05-card flex flex-col p-5" aria-labelledby="p05-manual">
          <div className="p05-card-h">
            <span className="p05-ic">
              <Glyph05F name="book" size={16} />
            </span>
            <h2 id="p05-manual" className="p05-card-t">
              使用手册
            </h2>
            <Todo05F />
          </div>
          <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--mute)]">图文使用手册正在编写，完成后会在这里提供在线阅读与下载。以下为规划章节：</p>
          <ol className="mt-3 grid grid-cols-3 gap-2">
            {manualChapters05F.map((c, i) => (
              <li key={c} className="flex items-center gap-1.5 rounded-[8px] bg-[var(--paper)] px-2.5 py-2 text-[12px] ring-1 ring-[var(--line-2)]">
                <span className="font-mono text-[10.5px] text-[var(--faint)]">{String(i + 1).padStart(2, '0')}</span>
                {c}
              </li>
            ))}
          </ol>
          <button type="button" className="p04-act mt-auto self-start" disabled aria-describedby="p05-manual-todo">
            <Glyph05F name="book" size={14} />
            在线阅读
          </button>
          <span id="p05-manual-todo" className="sr-only">
            使用手册待完善，暂不可阅读
          </span>
        </section>

        <section className="p05-card flex flex-col p-5" aria-labelledby="p05-video">
          <div className="p05-card-h">
            <span className="p05-ic">
              <Glyph05F name="video" size={16} />
            </span>
            <h2 id="p05-video" className="p05-card-t">
              教程视频
            </h2>
            <Todo05F />
          </div>
          <div className="mt-3 flex gap-3">
            <div className="p05-poster relative h-[104px] w-[176px] shrink-0">
              <Scene05F className="absolute inset-0 h-full w-full opacity-70" />
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-[#e6f2ef]">
                <span className="flex size-9 items-center justify-center rounded-full border border-[rgba(230,242,239,.5)] bg-[rgba(6,43,47,.5)]">
                  <Icon name="play" size={15} />
                </span>
                <span className="text-[11px]">视频待完善</span>
              </span>
            </div>
            <ul className="flex min-w-0 flex-1 flex-col gap-1.5">
              {videos05F.map((v) => (
                <li key={v.title} className="flex items-center gap-2 text-[12px]">
                  <Glyph05F name="video" size={13} />
                  <span className="min-w-0 flex-1 truncate" title={v.title}>
                    {v.title}
                  </span>
                  <span className="shrink-0 text-[11px] text-[var(--faint)]">{v.length}</span>
                </li>
              ))}
              <li className="mt-auto text-[11.5px] text-[var(--faint)]">视频录制中，暂不提供播放或下载。</li>
            </ul>
          </div>
          <button type="button" className="p04-act mt-3 self-start" disabled aria-describedby="p05-video-todo">
            <Icon name="play" size={13} />
            播放
          </button>
          <span id="p05-video-todo" className="sr-only">
            教程视频待完善，暂不可播放
          </span>
        </section>
      </div>

      <section className="p05-card p-5" aria-labelledby="p05-modules">
        <div className="p05-card-h">
          <h2 id="p05-modules" className="p05-card-t">
            分类帮助 · M01–M10
          </h2>
          <span className="flex items-center gap-1 text-[11.5px] text-[#7a5410]">
            <Icon name="info" size={12} />
            模块划分为原型推断，待产品确认
          </span>
          <div className="p02-seg ml-auto" role="radiogroup" aria-label="帮助分类">
            {helpCats05F.map((c) => (
              <button key={c.id} type="button" role="radio" aria-checked={cat === c.id} className="p02-seg-btn" data-on={cat === c.id} onClick={() => setCat(c.id)}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {mods.map((m) => (
            <article key={m.code} className="p05-mod" aria-labelledby={`p05-${m.code}`}>
              <div className="flex items-center gap-2">
                <span className="p05-code">{m.code}</span>
                <h3 id={`p05-${m.code}`} className="text-[13.5px] font-semibold">
                  {m.name}
                </h3>
                {m.page && <span className="c05-meta">{m.page}</span>}
                <span className="ml-auto">
                  {m.href ? (
                    <a href={m.href} className="p04-act h-[26px] px-2 text-[12px]">
                      前往
                      <Icon name="arrowRight" size={12} />
                    </a>
                  ) : (
                    <Todo05F>页面待完善</Todo05F>
                  )}
                </span>
              </div>
              <p className="text-[12px] text-[var(--mute)]">{m.desc}</p>
              <dl className="flex flex-col gap-1.5 border-t border-[var(--line-2)] pt-2.5">
                {m.tips.map(([q, a]) => (
                  <div key={q}>
                    <dt className="text-[12.5px] font-medium">{q}</dt>
                    <dd className="mt-0.5 text-[12px] leading-relaxed text-[var(--mute)]">{a}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="p05-card px-5 pb-2 pt-4" aria-labelledby="p05-faq">
        <div className="p05-card-h">
          <h2 id="p05-faq" className="p05-card-t">
            常见问题
          </h2>
          <span className="ml-auto flex items-center gap-2 text-[11.5px] text-[var(--faint)]">
            仍未解决？联系客服
            <Todo05F />
          </span>
        </div>
        <div className="mt-2">
          {faqs05F.map(([q, a], i) => (
            <details key={q} className="p05-faq" open={i === 0}>
              <summary>
                <Icon name="help" size={14} className="shrink-0 text-[var(--tide)]" />
                {q}
                <Icon name="chevronDown" size={15} className="p05-chev" />
              </summary>
              <p className="pb-3 pl-[22px] text-[12.5px] leading-relaxed text-[var(--mute)]">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
