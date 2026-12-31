import { useLayoutEffect, useRef } from 'react'
import { displayCategory } from './atcLayout.js'
import { expand, isLayout, readCopy } from './weeklyCopy.js'
import './WeeklyEdition.css'

export function WeeklyFields({ copy, change, disabled }) {
  return <details className="atc-shabbos-editor">
    <summary>Weekly wording &amp; layout</summary>
    <p>Save with Save Draft. Use {'{phone}'} and {'{deadline}'} for shared details. Leave a field blank to omit it. Separate program and price with | and libraries with blank lines.</p>
    {Object.entries(copy).map(([key, value]) =>
      <label key={key}>{key.replace(/[A-Z]/g, c => ' ' + c).replace(/^./, c => c.toUpperCase())}
        <textarea rows={Math.min(12, Math.max(value.split('\n').length, Math.ceil(value.length / 36)))} disabled={disabled}
          value={value} onChange={event => change(key, event.target.value)} />
      </label>)}
  </details>
}

function Times({ value }) {
  return <b>{String(value || '').split(/\s*\/\s*/).map((part, i) =>
    <span key={i}>{i > 0 && '   '}{part.endsWith('*') ? <u>{part.slice(0,-1)}</u> : part}</span>)}</b>
}

function Schedule({ c, z }) {
  const groups = [
    [c.friday, [[c.mincha,z.erev_shabbos_mincha],[c.lecht,z.candle_lighting],[c.combined,z.friday_mincha]]],
    [c.morning, [[c.sunset,z.friday_sunset],[c.maariv,z.friday_maariv],[c.morningPrayer,z.shacharis],
      [c.shema,[[c.mga,z.sof_zman_shema_mga],[c.gra,z.sof_zman_shema_gra]].filter(pair => pair[1]).map(pair => pair.join(' ')).join('   ')]]],
    [c.afternoon, [[c.mincha,z.shabbos_mincha],[c.motzai,z.motzai_maariv],[c.ends,z.shabbos_ends]]]
  ]
  return <>
    <div className="nw-bar">{c.schedule}<small>{z.parsha_en} {z.parsha_he}</small><u>{c.legend}</u></div>
    <div className="nw-times">{groups.map(([title,rows],i) =>
      <div key={i}><h5>{title}</h5><div className="nw-rows">{rows.map(([label,value],j) =>
        value ? <div key={j}><span>{label}</span><Times value={value}/></div> : null)}</div></div>)}</div>
  </>
}

function Prices({ text }) {
  return text.split('\n').filter(Boolean).map((row,i) => {
    const [name, ...price] = row.split('|')
    return <div key={i} className="nw-price"><span>{name}</span><b>{price.join('|')}</b></div>
  })
}

function Corner({ c, children }) {
  return <div className="nw-corner">
    <h3>{c.corner}</h3>
    {children}
    <b>{c.appeal}</b><p>{c.sponsorship}</p>
    <h5>{c.shabbosPrograms}</h5><Prices text={c.chaburos}/>
    <h5>{c.weeklyPrograms}</h5><Prices text={c.programs}/>
    {(c.sponsor || c.sponsorPhone) && <div className="nw-sponsor">{c.sponsor}<b>{c.sponsorPhone}</b></div>}
    <h2>{c.libraries}</h2>
    {c.libraryDetails.split(/\n\s*\n/).map((block,i) => {
      const [name,...details] = block.split('\n')
      return <p key={i}><b>{name}</b>{details.length > 0 && '\n' + details.join('\n')}</p>
    })}
  </div>
}

function groupEntries(entries) {
  const result = { mazel: [], corner: [], free: [], ads: [], info: [] }
  const visible = entries.filter(e => !isLayout(e) && !e.deleted_at && e.review_status !== 'EXCLUDE')
  visible.sort((a,b) => Number(!!b.is_important) - Number(!!a.is_important) || Number(a.sort_order) - Number(b.sort_order))
  for (const entry of visible) {
    const category = displayCategory(entry.category)
    if (category === 'Mazel Tovs') result.mazel.push(entry)
    else if (category === 'Publication Info') result.info.push(entry)
    else if (category === 'Neileich Updates') result.corner.push(entry)
    else if (/^listings?( continued)?$/i.test(entry.category)) result.free.push(entry)
    else if (['Classifieds & Services','Selling / For Rent','Looking For','Paid Classifieds'].includes(category)) result.ads.push(entry)
    else result.free.push(entry)
  }
  return result
}

function Emphasis({ text }) {
  return text.split(/(START|[\w.+-]+@[\w.-]+|\d{3}-\d{3}-\d{4})/).map((v,i) => i%2 ? <b key={i}>{v}</b> : v)
}

export default function WeeklyEdition({ issue, entries, selected, onSelect, onOverflow }) {
  const root = useRef(null)
  const c = readCopy(entries, issue.week)
  const z = issue.shabbos || {}
  const groups = groupEntries(entries)
  const render = group => groups[group].map((e,i) => {
    const label = group === 'free' && /^(found|lost|gemach|lost & found)$/i.test(e.category) ? e.category : ''
    return <p key={e.id || i} dir="auto" className={selected === e ? 'nw-picked' : ''}
      {...(onSelect ? { role: 'button', tabIndex: 0, onClick: () => onSelect(e),
        onKeyDown: ev => { if (['Enter',' '].includes(ev.key)) { ev.preventDefault(); onSelect(e) } } } : {})}>
      {label && <small className="nw-tag">{label}</small>}
      {e.title && e.title !== e.body && <b>{e.title}{e.body && ' · '}</b>}{e.body}
      {[e.event_date,e.price,e.contact].filter(Boolean).map((v,j) => <b key={j}> · {v}</b>)}
    </p>
  })
  useLayoutEffect(() => {
    const node = root.current
    let active = true
    function fit() {
      if (!active) return
      let overflow = false
      for (const page of node.querySelectorAll('.nw-sheet')) {
        const back = page.classList.contains('nw-back')
        for (let n = back ? 58 : 46; n >= 34; n--) {
          page.style.setProperty('--copy', n/4 + 'pt')
          page.style.setProperty('--space', Math.max(4,(n-32)*(back ? 1.15 : .55)) + 'px')
          if (page.scrollHeight <= page.clientHeight && page.scrollWidth <= page.clientWidth) break
          if (n === 34) overflow = true
        }
      }
      onOverflow(overflow)
    }
    fit()
    document.fonts?.ready.then(fit)
    window.addEventListener('beforeprint', fit)
    return () => { active = false; window.removeEventListener('beforeprint', fit) }
  }, [entries,issue,onOverflow])

  return <div ref={root} className="nw">
    {z.verification_status !== 'VERIFIED' && <p className="atc-overflow-warning">Shabbos times await verification.</p>}
    <div className="nw-sheet">
      <div className="nw-head"><div><small>{c.kicker}</small><h1>{c.masthead}</h1></div>
        <div>{c.dates}</div><div className="nw-key"><small>{c.lecht}</small><Times value={z.candle_lighting}/></div>
      </div>
      <Schedule c={c} z={z}/>
      <div className="nw-columns">
        <div>
          <h2>{c.contest}</h2><p>{c.invitation}</p>
          {c.entry && <p className="nw-entry"><Emphasis text={expand(c.entry,c)}/></p>}
          <p>{c.disclaimer}</p>
          <h2>{c.mazel}</h2><p>{c.greeting}</p>{render('mazel')}
          <h2>{c.free}</h2>{render('free')}
        </div>
        <Corner c={c}>{render('corner')}</Corner>
      </div>
    </div>
    <div className="nw-sheet nw-back">
      <div className="nw-head">{c.paper}<small>{c.dates} · 02</small></div>
      <div className="nw-bar">{c.classified}<span>{expand(c.rate,c)}</span></div>
      <p className="nw-instructions"><Emphasis text={expand(c.instructions,c)}/></p>
      <div className="nw-ads">{render('ads')}</div>
      <div className="nw-foot">{render('info')}
        {[[c.textAds,c.subscribeText,c.textContact],[c.paperAds,c.subscribeEmail,c.paperContact]].map((row,i) =>
          <div key={i}>{row.map((text,j) => <span key={j}><Emphasis text={expand(text,c)}/></span>)}</div>)}
      </div>
    </div>
  </div>
}
