import { useState } from 'react'
import { PanelRight, FolderOpen, SquareTerminal, SunMoon, Cable, Download, X, LoaderCircle, Settings2 } from 'lucide-react'

export interface Connection {
  id: string
  url: string
  tools: { name: string, description?: string, inputSchema: unknown }[]
}

export function Header({ path, folder, toggle, terminal, theme, settings, download, connection, setConnection, busy }: {
  path: string | null, folder: () => void, toggle: () => void, terminal: () => void,
  theme: () => void, settings: () => void, download?: () => void, busy: boolean,
  connection?: Connection, setConnection: (value?: Connection) => void
}) {
  const [open, show] = useState(false)
  const [url, address] = useState('')
  const [token, secret] = useState('')
  const [error, fail] = useState('')
  const [pending, wait] = useState(false)
  const native = (window as any).hooyarNative
  async function change() {
    wait(true)
    fail('')
    try {
      if (!native) throw Error('اتصال در برنامه دسکتاپ در دسترس است.')
      if (connection) {
        await native.disconnectMcp()
        setConnection()
      } else {
        setConnection(await native.connectMcp(url.trim(), token.trim()))
        secret('')
      }
    } catch (e: any) { fail(e.message) }
    finally { wait(false) }
  }
  return <header className="top">
    <button title="نوار کناری" onClick={toggle}><PanelRight/></button>
    <button disabled={busy} onClick={folder} title={path || 'باز کردن پروژه'}><FolderOpen/>
      <bdi>{path?.split(/[\\/]/).pop() || 'انتخاب پروژه'}</bdi></button>
    <div className="grow"/>
    <button className={connection ? 'linked' : ''} disabled={busy} onClick={() => show(true)}><Cable/>MCP {connection?.tools.length}</button>
    <button title="ذخیره گفت‌وگو با فرمت Markdown" disabled={!download} onClick={download}><Download/></button>
    <button title="ترمینال" onClick={terminal}><SquareTerminal/></button>
    <button title="تغییر پوسته" onClick={theme}><SunMoon/></button>
    <button title="تنظیمات" onClick={settings}><Settings2/></button>
    {open && <div className="veil" onKeyDown={e => { if (e.key === 'Escape' && !pending) { show(false); secret('') } }}>
      <section role="dialog" aria-modal="true" aria-label="اتصال MCP">
        <div className="flex items-center justify-between"><strong>ابزارهای MCP</strong>
          <button disabled={pending} title="بستن" onClick={() => { show(false); secret(''); fail('') }}><X/></button></div>
        <p>نشانی سرور Streamable HTTP را وارد کنید. مشخصات ابزارها به مدل فرستاده می‌شود. اجرای هر ابزار به تأیید شما نیاز دارد.</p>
        <input autoFocus className="entry" dir="ltr" type="url" disabled={pending || !!connection} aria-label="نشانی سرور" placeholder="https://example.com/mcp" value={url} onChange={e => address(e.target.value)}/>
        {!connection && <input className="entry" dir="ltr" type="password" autoComplete="off" disabled={pending} value={token} onChange={e => secret(e.target.value)} placeholder="Bearer token (optional)"/>}
        {connection && <div className="overflow-auto max-h-52" dir="ltr">{connection.tools.length} tools
          {connection.tools.map(t => <details key={t.name}><summary>{t.name}</summary><p>{t.description}</p></details>)}</div>}
        {error && <p role="alert" className="text-red-400">{error}</p>}
        <button className="primary" disabled={pending || !url.trim()} onClick={change}>
          {pending && <LoaderCircle className="animate-spin"/>}{connection ? 'قطع اتصال' : 'اتصال و دریافت ابزارها'}</button>
      </section>
    </div>}
  </header>
}
