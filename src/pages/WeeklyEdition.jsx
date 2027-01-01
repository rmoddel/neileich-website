import { mevarchim } from './mevarchim.js'
import { weeklyDates } from './weeklyDates.js'
import { adColumns, markRooms, publicationText } from './weeklyPrint.js'
import { useLayoutEffect, useRef } from 'react'
import { groupEntries, listingCards, cornerCards } from './weeklyData.js'
import { expand, photoSource, photoBlocks, readCopy, zmanimLabels } from './weeklyCopy.js'
import './WeeklyEdition.css'

export function WeeklyFields({ copy, change, disabled, save, pending }) {
  const contest = { contest: 'Contest heading', invitation: 'Contest wording', entry: 'How to enter',
    disclaimer: 'Disclaimer', deadline: 'Shared deadline', phone: 'Weekly phone', masthead: 'Masthead', kicker: 'Masthead note' }
  const monthly = { mevarchimTitle: 'שבת מברכים', roshChodesh: 'ראש חודש', molad: 'המולד' }
  const field = key => {
    const value = copy[key]
    const label = key === 'hebrewDate' ? 'Hebrew date override (blank for automatic)' : monthly[key] || zmanimLabels[key] || contest[key] || key.replace(/[A-Z]/g, c => ' ' + c).replace(/^./, c => c.toUpperCase())
    return <label key={key}>{label}
      <textarea dir="auto" aria-label={label} rows={Math.min(12, Math.max(2, value.split('\n').length, Math.ceil(value.length / 36)))}
        disabled={disabled} value={value} onChange={event => change(key, event.target.value)} />
    </label>
  }
  return <>
    <details className="atc-shabbos-editor" id="weekly-contest">
      <summary>Weekly Contest</summary>
      <p>Edit this week’s contest and masthead. Use {'{phone}'} and {'{deadline}'} to share details with the ads. Click Save Draft to keep changes.</p>
      {Object.keys(contest).map(field)}
    </details>
    <details className="atc-shabbos-editor">
      <summary>Zmanim labels · זמני שבת</summary>
      <p>Labels appear on the right. Edit the times below in Shabbos details. Save Draft stores both.</p>
      {Object.keys(zmanimLabels).map(field)}
      <details>
        <summary>שבת מברכים · Automatic</summary>
        <p>Leave blank for automatic Hebrew wording. Overrides apply only to this issue on Shabbos Mevarchim.</p>
        {Object.keys(monthly).map(field)}
      </details>
      <button type="button" className="atc-save-shabbos" onClick={save} disabled={disabled || !pending}>Save Draft including zmanim</button>
    </details>
    <details className="atc-shabbos-editor">
      <summary>Weekly wording &amp; layout</summary>
      <p>Leave fields blank to omit them. Separate program and price with | and libraries with blank lines.</p>
      {Object.keys(copy).filter(key => !(key in contest) && !(key in zmanimLabels) && !(key in monthly) && key !== 'photos').map(field)}
    </details>
  </>
}

function Times({ value, compact=false }) {
  return <b dir="ltr">{String(value || '').trim().split(/\s*\/\s*/).map((part, i) =>
    <span key={i}>{part.endsWith('*') ? <u>{timeLabel(part,compact)}</u> : timeLabel(part,compact)}</span>)}</b>
}

function timeLabel(part, compact) {
  const clean = part.replace(/[*~]$/,'')
  return compact ? clean.replace(/\s*[AP]M\b/gi,'') : clean
}

function MonthlyRow({ data, c, preview }) {
  if (!data) return null
  return <div lang="he" dir="rtl" className={'nw-mevarchim'+(preview ? ' nw-screen-only' : '')}>
    <div>{c.roshChodesh?.trim() || data.rosh}</div>
    <div>המולד: {c.molad?.trim() || data.molad}</div>
  </div>
}

function Schedule({ c, z, monthly, preview }) {
  const groups = [
    [c.friday, [[c.mincha,z.erev_shabbos_mincha],[c.lecht,z.candle_lighting],[c.combined,z.friday_mincha]]],
    [c.morning, [[c.sunset,z.friday_sunset],[c.maariv,z.friday_maariv],[c.morningPrayer,z.shacharis],
      [[c.shema,c.mga].filter(Boolean).join(' '),z.sof_zman_shema_mga],
      [[c.shema,c.gra].filter(Boolean).join(' '),z.sof_zman_shema_gra]]],
    [c.afternoon, [[c.mincha,z.shabbos_mincha],[c.motzai,z.motzai_maariv],[c.ends,z.shabbos_ends]]]
  ]
  return <>
    <div className="nw-bar" dir="rtl" lang="he"><span>{c.schedule}</span><small>{z.parsha_he || z.parsha_en}{monthly && <span className={preview ? 'nw-screen-only' : undefined}> · {c.mevarchimTitle?.trim() || monthly.title}</span>}</small>{groups.some(([,rows])=>rows.some(([,value])=>String(value).includes('*'))) && <u>{c.legend}</u>}</div>
    <div className="nw-times" dir="rtl" lang="he">{groups.map(([title,rows],i) =>
      <div key={i}><h5>{title}</h5><div className="nw-rows">{rows.map(([label,value],j) =>
        value ? <div key={j}><span>{label}</span><Times value={value} compact/></div> : null)}</div></div>)}</div>
    <MonthlyRow c={c} data={monthly} preview={preview}/>
  </>
}

function Prices({ text }) {
  return text.split('\n').filter(Boolean).map((row,i) => {
    const [name, ...price] = row.split('|')
    return <div key={i} className="nw-price"><span>{name}</span><b>{price.join('|')}</b></div>
  })
}

function Corner({ c, pictures, rows, renderRows }) {
  const {updates,libraries}=cornerCards(rows)
  return <div className="nw-stack nw-side">
    {pictures('blockRightTop')}
    <div className="nw-frame nw-corner nw-group">
      <h3>{c.corner}</h3>
      {pictures('corner')}
      {updates.length>0 && <div className="nw-card">
        <h4>{c.cornerUpdates}</h4>
        {renderRows('corner',updates)}
      </div>}
      <div className="nw-card nw-programs">
        <h4>{c.appeal}</h4>
        <p>{c.sponsorship}</p>
        <h5>{c.shabbosPrograms}</h5><Prices text={c.chaburos}/>
        <h5>{c.weeklyPrograms}</h5><Prices text={c.programs}/>
        {(c.sponsor || c.sponsorPhone) && <div className="nw-sponsor">{c.sponsor}<b>{c.sponsorPhone}</b></div>}
      </div>
      {pictures('blockCorner')}
      <div className="nw-card nw-libraries">
        <h4>{c.libraries}</h4>
        {pictures('libraries')}
        {renderRows('corner',libraries,updates.length)}
        {c.libraryDetails.split(/\n\s*\n/).filter(Boolean).map((block,i) => {
          const [name,...details] = block.split('\n')
          return <p key={i}><b>{name}</b>{details.length > 0 && '\n' + details.join('\n')}</p>
        })}
      </div>
    </div>
    {pictures('blockLibraries')}
  </div>
}

function Emphasis({ text }) {
  return text.split(/(START|[\w.+-]+@[\w.-]+|\d{3}-\d{3}-\d{4})/).map((v,i) => i%2 ? <b key={i}>{v}</b> : v)
}

function balanceAds(page) {
  const container=page.querySelector('.nw-ads')
  if (!container) return
  const cards=Array.from(container.children)
  const balance=cards.length>1 && !container.querySelector('figure')
  container.classList.toggle('nw-balanced', balance)
  container.style.gridAutoRows = 'auto'
  if (!balance) return
  for (const card of cards) { card.style.gridRow='auto'; card.style.gridColumn='auto' }
  const heights=cards.map(card=>card.offsetHeight+1)
  container.style.gridAutoRows='1px'
  const columns=adColumns(heights)
  const starts=[1,1]
  cards.forEach((card,i)=>{
    const column=columns[i]
    card.style.gridColumn=String(column+1)
    card.style.gridRow=starts[column]+' / span '+Math.max(1,heights[i])
    starts[column]+=heights[i]
  })
}

export default function WeeklyEdition({ issue, entries, selected, onSelect, onOverflow }) {
  const root = useRef(null)
  const c = readCopy(entries, issue.week, issue.issue?.status === 'APPROVED' || !!issue.publishedMeta)
  const { english, hebrew } = weeklyDates(issue.week,c)
  const monthly = mevarchim(issue.week)
  const preview = c.mevarchimTitle === undefined
  const z = markRooms(issue.shabbos || {},issue.week)
  const groups = groupEntries(entries)
  const pictures = (place, index = 0) => c.photos.map((p,i) => {
    if (p.place !== place || Math.min(p.after, groups[place]?.length || 0) !== index) return null
    const block=Object.hasOwn(photoBlocks,place)
    return <figure key={'photo-' + i} className={block ? 'nw-frame nw-photo-block' : undefined} style={{ width: block ? 'calc(' + p.width + '% - 3px)' : p.width + '%', marginLeft: p.align === 'left' ? 0 : 'auto', marginRight: p.align === 'right' ? 0 : 'auto' }}>
      <img src={photoSource(p.id)} alt={p.alt}/>
      {p.caption && <figcaption>{p.caption}</figcaption>}
    </figure>
  })
  const renderRows = (group,rows,offset=0) => rows.map((e,i) => {
    const {title,body,date,contact}=publicationText(e,group)
    return [<p key={e.id || i} dir="auto" className={selected === e ? 'nw-picked' : ''}
      {...(onSelect ? { role: 'button', tabIndex: 0, onClick: () => onSelect(e),
        onKeyDown: ev => { if (['Enter',' '].includes(ev.key)) { ev.preventDefault(); onSelect(e) } } } : {})}>
      {group==='free' && /^(lost|found)$/i.test(e.category) && !/^(lost|found)\b/i.test(title || body) && <b>{e.category} · </b>}
      {title && <b className="nw-lead">{title}</b>}{title && body && !/^[!.,?]/.test(body) && ' '}{body}
      {[date,e.price,contact].filter(Boolean).map((v,j) => <span className="nw-detail" key={j}>{' · '}<b>{v}</b></span>)}
    </p>, pictures(group,offset+i+1)]
  })
  const render = group => [pictures(group), ...renderRows(group,groups[group])]
  const listings = listingCards(groups.free)
  const hasListings = listings.length || c.photos.some(p=>p.place==='free')
  useLayoutEffect(() => {
    const node = root.current
    let active = true
    function fit() {
      if (!active) return
      let overflow = false
      for (const page of node.querySelectorAll('.nw-sheet')) {
        const back = page.classList.contains('nw-back')
        for (let n = 46; n >= 34; n--) {
          page.style.setProperty('--copy', n/4 + 'pt')
          page.style.setProperty('--space', Math.max(4,(n-32)*(back ? .8 : .55)) + 'px')
          if (back) balanceAds(page)
          if (page.scrollHeight <= page.clientHeight && page.scrollWidth <= page.clientWidth) break
          if (n === 34) overflow = true
        }
      }
      const missing = [...node.querySelectorAll('figure img')].some(img => !img.complete || !img.naturalWidth)
      onOverflow(overflow || missing)
    }
    node.addEventListener('load', fit, true)
    node.addEventListener('error', fit, true)
    fit()
    document.fonts?.ready.then(fit)
    window.addEventListener('beforeprint', fit)
    return () => { active = false; node.removeEventListener("load", fit, true); node.removeEventListener("error", fit, true); window.removeEventListener('beforeprint', fit) }
  }, [entries,issue,onOverflow])

  return <div ref={root} className="nw">
    {z.verification_status !== 'VERIFIED' && <p className="atc-overflow-warning">Shabbos times await verification.</p>}
    <div className="nw-sheet">
      <div className="nw-head"><div><small>{c.kicker}</small><h1>{c.masthead}</h1></div>
        <div className="nw-dates">
          {hebrew && <div lang="he" dir="rtl">{hebrew}</div>}
          {english && <div dir="ltr">{english}</div>}
        </div><div className="nw-key"><small dir="rtl" lang="he">{c.lecht}</small><Times value={z.candle_lighting}/></div>
      </div>
      {pictures('top')}{pictures('blockHeader')}<div className="nw-frame nw-schedule"><Schedule c={c} z={z} monthly={monthly} preview={preview}/></div>
      {pictures('blockSchedule')}
      <div className="nw-columns">
        <div className="nw-stack">
          {pictures('blockLeftTop')}
          <div className="nw-frame">
          <h2>{c.contest}</h2><p>{c.invitation}</p>
          {c.entry && <p className="nw-entry"><Emphasis text={expand(c.entry,c)}/></p>}
          {c.disclaimer && <p><small><i>{c.disclaimer}</i></small></p>}{pictures('contest')}
          </div>
          {pictures('blockContest')}
          <div className="nw-frame"><h2>{c.mazel}</h2><p className="nw-mazel-greeting">{c.greeting}</p>{render('mazel')}</div>
          {pictures('blockMazel')}
          {Boolean(hasListings) && <div className="nw-frame nw-group nw-listings">
            <h2>{c.free}</h2>
            {pictures('free')}
            {listings.map(([key,items],index) => <div className="nw-card" key={key}>
              <h4>{c[key]}</h4>
              {renderRows('free',items,listings.slice(0,index).reduce((sum,[,rows])=>sum+rows.length,0))}
            </div>)}
          </div>}
          {pictures('blockFree')}
        </div>
        <Corner c={c} pictures={pictures} rows={groups.corner} renderRows={renderRows}/>
      </div>
      {pictures('blockFrontEnd')}
    </div>
    <div className="nw-sheet nw-back">
      <div className="nw-head">{c.paper}<div className="nw-dates">
        {hebrew && <div lang="he" dir="rtl">{hebrew}</div>}
        <small dir="ltr">{english && english+' · '}02</small>
      </div></div>
      {pictures('blockBack')}
      <div className="nw-frame nw-classifieds">
      <div className="nw-bar">{c.classified}<span>{expand(c.rate,c)}</span></div>
      <p className="nw-instructions"><Emphasis text={expand(c.instructions,c)}/></p>
      {pictures('back')}<div className="nw-ads">{render('ads')}</div>
      {pictures('bottom')}
      </div>
      {pictures('blockFooter')}
      <div className="nw-foot">
        {render('info')}
        <div className="nw-foot-pair">
          {[[c.textAds,c.subscribeText,c.textContact],[c.paperAds,c.subscribeEmail,c.paperContact]].map(([label,subscribe,contact],i) =>
            <div className="nw-frame nw-ad-box" key={i}>
              <h4>{label}</h4>
              <div className="nw-subscribe"><Emphasis text={expand(subscribe,c)}/></div>
              <div className="nw-ad-contact"><Emphasis text={expand(contact,c)}/></div>
            </div>)}
        </div>
      </div>
    </div>
  </div>
}
