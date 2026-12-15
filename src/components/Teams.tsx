import { useState, useRef, useEffect } from 'react'
import { ArrowDown, ArrowUp, Check, ChevronLeft, GitBranch, Layers, Plus, SlidersHorizontal, Trash2, Users, X } from 'lucide-react'
import type { Member, Team, ProviderConfig, Progress } from '../types'
import { templates, makeTeam, modelFor } from '../services/team'

const colors = ['#52d9b4','#72adff','#ff806f','#f4be56','#bf97fa','#fa90bc']
const modes = [
  ['parallel', 'هم‌زمان', 'همه مستقل پاسخ می‌دهند و هویار نتیجه را ترکیب می‌کند.', Layers],
  ['chain', 'مرحله‌ای', 'هر عضو خروجی نفرات قبلی را می‌گیرد و آن را کامل می‌کند.', ChevronLeft],
  ['review', 'بازبینی', 'نفر آخر کار بقیه را یک‌جا بررسی می‌کند و به هویار تحویل می‌دهد.', GitBranch]
] as const
const states = { waiting: 'در صف', working: 'در حال کار', done: 'انجام شد', failed: 'ناموفق' }

export function Face({ color, size = 32 }: { color: number, size?: number }) {
  return <i aria-hidden className="face" style={{width:size,height:size,backgroundColor:colors[color],borderRadius:['50% 50% 38% 38%','32% 55%','34%','50%','50% 28%','40%'][color]}}/>
}
export function Stack({members}: {members: Member[]}) {
  return <span className="stack">{members.slice(0,3).map(m => <Face key={m.id} color={m.color} size={24}/>)}</span>
}

export function TeamBar({team, title, progress, edit, busy, provider}: {
  team: Team, title: string, progress: Progress, edit: () => void, busy: boolean, provider: ProviderConfig
}) {
  return <div className="roster">
    <strong>{title}</strong>
    <span>{modes.find(m => m[0] === team.mode)?.[1]}</span>
    <div className="people" aria-live="polite">
      {team.members.map((m,i) => <div key={m.id} title={m.task + ' • ' + modelFor(m, team, provider)}>
        {i > 0 && (team.mode === 'chain' || (team.mode === 'review' && i === team.members.length - 1)) && <ChevronLeft size={14}/>}
        <Face color={m.color} size={27}/>
        <div><b>{m.name}</b><small className={progress[m.id]}>{progress[m.id] ? states[progress[m.id]] : 'آماده'}</small></div>
      </div>)}
    </div>
    <button disabled={busy} onClick={edit} title="ویرایش تیم"><SlidersHorizontal size={17}/>مدیریت</button>
  </div>
}

export function TeamEditor({initial, title, provider, close, save, detach, library}: {
  library: (Member & {source:string})[], initial?: Team, title: string, provider: ProviderConfig, close: () => void,
  save: (title: string, team: Team) => void, detach?: () => void
}) {
  const [name, rename] = useState(initial ? title : 'تیم توسعه')
  const [team, set] = useState<Team>(() => initial ? { ...initial, provider: provider.id,
    members: initial.members.map(m => initial.provider === provider.id ? m : {...m, model: ''}) } : makeTeam(provider.id))
  const [index, select] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { const el = dialog.current!; el.showModal(); return () => el.close() }, [])
  const {members, mode} = team
  const member = members[index]
  function update(patch: Partial<Member>) {
    set({...team, members: members.map((m,i) => i === index ? {...m,...patch} : m)})
  }
  function move(step: number) {
    const copy = [...members]
    copy.splice(index,1)
    copy.splice(index + step,0,member)
    set({...team, members:copy})
    select(index + step)
  }
  function add(copy?: Member) {
    const color = colors.findIndex((_,i) => !members.some(m => m.color === i))
    set({...team, members:[...members,{id:crypto.randomUUID(), name:copy?.name || 'ایجنت ' + (members.length+1), task:copy?.task || '', model:copy?.model,color}]})
    select(members.length)
  }
  const names = members.map(m => m.name.trim().toLowerCase())
  const invalid = !name.trim() ? 'نام تیم را وارد کن.' : new Set(names).size !== names.length ? 'نام اعضا باید متفاوت باشد.' :
    members.some(m => !m.name.trim() || !m.task.trim()) ? 'برای هر عضو نام و وظیفه بنویس.' : ''
  return <dialog ref={dialog} onCancel={close} className="teamEditor" aria-label="مدیریت تیم">
    <div className="editorTop"><Users size={20}/><h2>{initial ? 'مدیریت تیم' : 'ساخت تیم جدید'}</h2><button title="بستن" onClick={close}><X size={18}/></button></div>
    {!initial && <div className="presets">شروع از الگو
      {templates.map((p,i) => <button key={p.title} onClick={() => {set(makeTeam(provider.id,i)); select(0); rename('تیم '+p.title)}}>{p.title}</button>)}
    </div>}
    <label>نام تیم<input maxLength={45} value={name} onChange={e => rename(e.target.value)}/></label>
    <div className="modeList">{modes.map(([id,text,,Icon]) =>
      <button key={id} disabled={members.length < 2 && id === 'review'} aria-pressed={mode === id} onClick={() => set({...team,mode:id})}><Icon size={16}/>{text}</button>)}</div>
    <p>{modes.find(m => m[0] === mode)?.[2]}</p>
    <div className="editorBody">
      <aside>
        {members.map((m,i) => <button key={m.id} aria-pressed={index===i} onClick={() => select(i)}>
          <Face color={m.color}/><span>{m.name || 'بدون نام'}<small>{mode === 'review' && i === members.length-1 ? 'بازبین نهایی' : 'عضو ' + (i+1)}</small></span>
          {index===i && <ChevronLeft size={15}/>}</button>)}
        <button className="addPerson" disabled={members.length >= colors.length} onClick={() => add()}><Plus size={16}/>افزودن ایجنت</button>
        {!!library.length && members.length < 6 && <select aria-label="کپی عضو از تیم دیگر" value="" onChange={e => add(library[Number(e.target.value)])}>
          <option value="" disabled>کپی از تیم دیگر</option>
          {library.map((m,i) => <option key={i} value={i}>{m.name} · {m.source}</option>)}
        </select>}
      </aside>
      <section>
        <div className="memberActions"><Face color={member.color} size={40}/>
          {colors.map((c,i) => <button key={c} title={'رنگ '+(i+1)} className="swatch" style={{backgroundColor:c}}
            onClick={() => set({...team,members:members.map(m => m === member ? {...m,color:i} : m.color===i ? {...m,color:member.color} : m)})}>
              {member.color===i && <Check size={12}/>}</button>)}
          <div className="grow"/>
          <button title="بالا" disabled={!index} onClick={() => move(-1)}><ArrowUp size={16}/></button>
          <button title="پایین" disabled={index===members.length-1} onClick={() => move(1)}><ArrowDown size={16}/></button>
          <button title="حذف عضو" disabled={members.length===1} onClick={() => {
            set({...team,mode:members.length===2 ? 'parallel' : mode,members:members.filter(m => m!==member)})
            select(Math.max(0,index-1))
          }}><Trash2 size={16}/></button>
        </div>
        <label>نام ایجنت<input value={member.name} maxLength={28} onChange={e => update({name:e.target.value})}/></label>
        <label>وظیفه و شیوهٔ همکاری<textarea rows={3} maxLength={3000} placeholder="خروجی همکار قبلی را بررسی کن و…" value={member.task} onChange={e => update({task:e.target.value})}/></label>
        <label>مدل از {provider.nameFa}<select dir="ltr" value={member.model || ''} onChange={e => update({model:e.target.value})}>
          <option value="">مدل فعال گفتگو</option>
          {provider.models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select></label>
      </section>
    </div>
    <footer>{detach && <button onClick={detach}>تبدیل به گفت‌وگوی عادی</button>}
      <p>{invalid || members.length + ' درخواست اضافه در هر پیام • فقط هویار ابزارها را اجرا می‌کند.'}</p>
      <button disabled={!!invalid} className="primary" onClick={() => save(name.trim(),{...team,members:members.map(m => ({...m,name:m.name.trim(),task:m.task.trim()}))})}>
        {initial ? 'ذخیره تغییرات' : 'ساخت تیم'}</button>
    </footer>
  </dialog>
}
