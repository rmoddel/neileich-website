import { useRef, useState } from 'react'
import { parseAnnouncement, splitAnnouncements } from './parseAnnouncements.js'
import { sectionNames, weeklySection } from './weeklyData.js'
import { publicationText } from './weeklyPrint.js'
import './PasteAnnouncements.css'

export default function PasteAnnouncements({ categories, entries, week, disabled, addRows }) {
  const dialog = useRef(null)
  const [text,setText] = useState('')
  const [single,setSingle] = useState(false)
  const [rows,setRows] = useState([])
  const [error,setError] = useState('')
  const edit = (index,key,value) => setRows(old=>old.map((row,i)=>i===index ? {...row,[key]:value} : row))
  const capacity = 299 - entries.length
  function parse() {
    const parts=splitAnnouncements(text,single)
    if (!parts.length) return setError('Paste at least one message.')
    if (parts.length>capacity) return setError('This issue has room for '+Math.max(0,capacity)+' more announcements.')
    setRows(parts.map(part=>parseAnnouncement(part,categories)))
    setError('')
    dialog.current.scrollTop=0
  }
  function insert() {
    addRows(rows.map(row=>({...row,body:row.body.trim()})))
    setText(''); setRows([]); setError(''); setSingle(false)
    dialog.current.close()
  }
  const reviewing=rows.length>0
  return <>
    <button type="button" disabled={disabled} onClick={()=>dialog.current.showModal()}>Paste announcements</button>
    <dialog ref={dialog} className="atc-paste" aria-labelledby="paste-heading">
      <div className="paste-top">
        <div><p>NEILEICH WEEKLY · {week}</p><h2 id="paste-heading">{reviewing ? 'Review announcements' : 'Paste announcements'}</h2></div>
        <button type="button" onClick={()=>dialog.current.close()}>Close</button>
      </div>
      {!reviewing ? <>
        <p>Paste one message or a batch. Number each entry on a new line or separate messages with a blank line.</p>
        <textarea aria-label="Messages" dir="auto" rows="10" value={text} placeholder={'1. First message…\n\n2. Second message…'} onChange={e=>{setText(e.target.value);setError('')}}/>
        <label><input type="checkbox" checked={single} onChange={e=>setSingle(e.target.checked)}/> Keep as one announcement</label>
        {error && <p role="alert">{error}</p>}
      </> : rows.map((row,i)=>{
        const section=weeklySection(row)
        const warning=publicationText(row,section).warning
        const duplicate=entries.concat(rows.slice(0,i)).some(e=>e.original_text===row.original_text || e.body?.trim()===row.body.trim())
        return <fieldset key={i}>
          <legend>{i+1} · {row.category ? sectionNames[section] : 'Choose category'}</legend>
          <div className="paste-pair">
            <label>Category<select value={row.category} onChange={e=>edit(i,'category',e.target.value)}>
              <option value="">Select…</option>{categories.map(c=><option key={c}>{c}</option>)}
            </select></label>
            <label>Title<input dir="auto" value={row.title} onChange={e=>edit(i,'title',e.target.value)}/></label>
          </div>
          <label>Wording<textarea dir="auto" rows="4" value={row.body} onChange={e=>edit(i,'body',e.target.value)}/></label>
          <div className="paste-pair">
            <label>Contact<input dir="auto" value={row.contact} onChange={e=>edit(i,'contact',e.target.value)}/></label>
            <label>Price<input value={row.price} onChange={e=>edit(i,'price',e.target.value)}/></label>
          </div>
          {warning && <p role="status">{warning}</p>}
          {duplicate && <p role="status">Possible duplicate. Check before adding.</p>}
          <details><summary>Original message</summary><p dir="auto">{row.original_text}</p></details>
          <button type="button" onClick={()=>setRows(old=>old.filter((_,j)=>i!==j))}>Remove</button>
        </fieldset>
      })}
      <div className="paste-bottom">
        {reviewing ? <>
          <button type="button" onClick={()=>{if(window.confirm('Return to the original paste and discard review edits?')) setRows([])}}>Back</button>
          <button type="button" disabled={disabled || rows.length>capacity || rows.some(r=>!r.body.trim() || !r.category)} onClick={insert}>Add {rows.length} to draft</button>
        </> : <button type="button" onClick={parse} disabled={!text.trim() || disabled}>Parse messages</button>}
      </div>
    </dialog>
  </>
}
