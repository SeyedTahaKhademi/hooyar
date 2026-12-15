import { Face, Stack } from './Teams'
import type { Team } from '../types'
import React, { useState, useRef, useEffect } from 'react';
import { Message, ToolCall, ProviderConfig, ProviderId } from '../types';
import {
  ArrowUp, Users, Bug, Blocks, TestTube2, Shield,
  Bot,
  User,
  Terminal,
  FileCode,
  Folder,
  CheckCircle2,
  XCircle,
  Loader2,
  Play,
  ShieldCheck,
  Cpu,
  Copy,
  Check,
  FileJson,
  FileText,
  Hash,
  Globe
} from 'lucide-react';

interface ChatAreaProps {
  provider: ProviderConfig
  providers: Record<ProviderId, ProviderConfig>
  changeProvider: (id: ProviderId) => void
  changeModel: (id: string) => void
  settings: () => void
  team?: Team
  title: string
  toggleTeam: () => void
  messages: Message[];
  onSendMessage: (text: string) => void;
  onExecuteTool: (toolCall: ToolCall, continueLoop?: boolean) => void;
  autoApproveTools: boolean;
  onToggleAutoApprove: () => void;
  isProcessing: boolean;
  fontSize?: number;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  provider, providers, changeProvider, changeModel, settings, team, title, toggleTeam,
  messages,
  onSendMessage,
  onExecuteTool,
  autoApproveTools,
  onToggleAutoApprove,
  isProcessing,
  fontSize = 13
}) => {
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isProcessing) return;
    if (!provider.selectedModel || (provider.requiresKey && !provider.apiKey.trim())) return settings()
    onSendMessage(inputText);
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!e.nativeEvent.isComposing && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getLanguageIcon = (lang: string) => {
    lang = lang.toLowerCase();
    if (['javascript', 'js', 'typescript', 'ts', 'tsx', 'jsx'].includes(lang)) return <FileCode className="w-3.5 h-3.5 text-yellow-400" />;
    if (['json'].includes(lang)) return <FileJson className="w-3.5 h-3.5 text-orange-400" />;
    if (['css', 'scss', 'less', 'tailwind'].includes(lang)) return <Hash className="w-3.5 h-3.5 text-sky-400" />;
    if (['html', 'xml'].includes(lang)) return <Globe className="w-3.5 h-3.5 text-orange-500" />;
    if (['python', 'py'].includes(lang)) return <FileCode className="w-3.5 h-3.5 text-blue-500" />;
    return <FileText className="w-3.5 h-3.5 text-slate-400" />;
  };

  const renderInlineMarkdown = (text: string) => {
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={index} className="px-1 py-0.5 rounded bg-slate-950 text-sky-300 font-mono dir-ltr">{part.slice(1, -1)}</code>;
      }
      if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
      return part;
    });
  };

  const renderMarkdown = (content: string, messageId: string) => {
    const sections = content.split(/```([\w+-]*)\n?([\s\S]*?)```/g);
    return sections.map((section, index) => {
      if (index % 3 === 2) {
        const language = sections[index - 1] || 'text';
        const codeId = `${messageId}-code-${index}`;
        return (
          <div key={index} className="my-3 overflow-hidden rounded-lg theme-border theme-bg-code dir-ltr text-left group/code max-w-full">
            <div className="px-3 py-1.5 border-b theme-border-divider flex items-center justify-between theme-bg-card-solid/70">
              <div className="flex items-center gap-2">
                {getLanguageIcon(language)}
                <span className="text-[10px] theme-text-muted font-mono uppercase">{language}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(section, codeId)}
                className="p-1 theme-hover-bg rounded transition-colors theme-text-muted theme-hover-accent"
                title="کپی کد"
              >
                {copiedId === codeId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <pre className="p-3 overflow-x-auto text-[12px] leading-relaxed font-mono theme-text scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              <code className="block w-fit min-w-full">{section}</code>
            </pre>
          </div>
        );
      }
      if (index % 3 === 1) return null;
      return (
        <div key={index} className="whitespace-pre-wrap break-words max-w-full overflow-hidden" style={{ fontSize: `${fontSize}px` }}>
          {section.split('\n').map((line, lineIndex) => {
            if (line.startsWith('### ')) return <h3 key={lineIndex} className="mt-4 mb-2 font-bold theme-text-accent text-lg border-b theme-border-divider pb-1">{renderInlineMarkdown(line.slice(4))}</h3>;
            if (line.startsWith('## ')) return <h2 key={lineIndex} className="mt-4 mb-2 text-xl font-bold theme-text-accent border-b theme-border-divider pb-1">{renderInlineMarkdown(line.slice(3))}</h2>;
            if (line.startsWith('# ')) return <h1 key={lineIndex} className="mt-4 mb-2 text-2xl font-bold theme-text border-b theme-border-divider pb-1">{renderInlineMarkdown(line.slice(2))}</h1>;
            if (/^[-*] /.test(line)) return <div key={lineIndex} className="pr-4 py-0.5 relative"><span className="absolute right-0 top-2.5 w-1.5 h-1.5 rounded-full" style={{ background: 'var(--text-accent)' }} />{renderInlineMarkdown(line.slice(2))}</div>;
            return <React.Fragment key={lineIndex}>{renderInlineMarkdown(line)}{lineIndex < section.split('\n').length - 1 && <br />}</React.Fragment>;
          })}
        </div>
      );
    });
  };

  const renderToolCallCard = (toolCall: ToolCall) => {
    const isPending = toolCall.status === 'pending';
    const isRunning = toolCall.status === 'running';
    const isCompleted = toolCall.status === 'completed';
    const isFailed = toolCall.status === 'failed';

    return (
      <div
        key={toolCall.id}
        className="my-2 p-2.5 rounded-lg theme-bg-card-solid theme-border text-xs flex flex-col gap-2 font-mono dir-ltr text-left"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {toolCall.tool === 'execute_terminal_command' && <Terminal className="w-3.5 h-3.5 theme-text-accent" />}
            {toolCall.tool === 'write_file' && <FileCode className="w-3.5 h-3.5 theme-text-accent" />}
            {toolCall.tool === 'read_file' && <FileCode className="w-3.5 h-3.5 theme-text-accent" />}
            {toolCall.tool === 'list_directory' && <Folder className="w-3.5 h-3.5 theme-text-accent" />}
            <span className="font-semibold theme-text">{toolCall.tool}</span>
          </div>

          <div className="flex items-center gap-2">
            {isPending && (
              <span className="px-2 py-0.5 rounded text-amber-400 border text-[10px] font-sans" style={{ background: 'rgba(245,158,11,0.12)', borderColor: 'rgba(245,158,11,0.35)' }}>
                منتظر تایید
              </span>
            )}
            {isRunning && (
              <span className="flex items-center gap-1 theme-text-accent text-[10px] font-sans">
                <Loader2 className="w-3 h-3 animate-spin" /> در حال اجرا
              </span>
            )}
            {isCompleted && (
              <span className="flex items-center gap-1 text-emerald-400 text-[10px] font-sans">
                <CheckCircle2 className="w-3 h-3" /> انجام شد
              </span>
            )}
            {isFailed && (
              <span className="flex items-center gap-1 text-rose-400 text-[10px] font-sans">
                <XCircle className="w-3 h-3" /> ناموفق
              </span>
            )}
          </div>
        </div>

        {/* Tool Arguments */}
        <div className="theme-bg-inner p-2 rounded theme-border theme-text-secondary text-[11px] overflow-x-auto">
          {['mcp_call','search_workspace'].includes(toolCall.tool) && <pre className="whitespace-pre-wrap">{JSON.stringify(toolCall.args, null, 2)}</pre>}
          {toolCall.tool === 'execute_terminal_command' && (
            <div>
              <span className="theme-text-muted">$ </span>
              <span className="theme-text-accent">{toolCall.args.command}</span>
            </div>
          )}
          {toolCall.tool === 'write_file' && (
            <div>
              <div className="theme-text-accent mb-1">مسیر فایل: {toolCall.args.path}</div>
              <pre className="theme-text-secondary max-h-28 overflow-y-auto whitespace-pre-wrap">
                {toolCall.args.content}
              </pre>
            </div>
          )}
          {toolCall.tool === 'read_file' && <div>مسیر: {toolCall.args.path}</div>}
          {toolCall.tool === 'list_directory' && <div>مسیر: {toolCall.args.path || 'Root'}</div>}
        </div>

        {/* Action Button for Pending Tools */}
        {isPending && !isProcessing && (
          <div className="flex justify-end gap-2 pt-1">
            <button
              onClick={() => onExecuteTool(toolCall, false)}
              className="px-2.5 py-1 rounded theme-bg-hover theme-hover-bg-soft theme-text-secondary font-sans text-[11px] font-medium transition-all theme-border font-medium"
              title="فقط این ابزار را اجرا کن، ادامه اتوماتیک نداشته باشه"
            >
              فقط اجرا
            </button>
            <button
              onClick={() => onExecuteTool(toolCall, true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded text-white font-sans text-xs font-semibold shadow transition-all"
              style={{ backgroundColor: 'var(--text-accent)' }}
              title="اجرا کن و نتیجه را برای ادامه کار به هوش مصنوعی بده"
            >
              <Play className="w-3 h-3" />
              <span>اجرا و ادامه</span>
            </button>
          </div>
        )}

        {/* Result view */}
        {isCompleted && toolCall.result && (
          <div className="theme-bg-inner p-2 rounded theme-border theme-text-secondary text-[11px] max-h-36 overflow-y-auto">
            {typeof toolCall.result === 'string'
              ? toolCall.result
              : JSON.stringify(toolCall.result, null, 2)}
          </div>
        )}
        {isFailed && toolCall.error && (
          <div className="p-2 rounded text-rose-300 text-[11px]" style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)' }}>
            {toolCall.error}
          </div>
        )}
      </div>
    );
  };

  const empty = messages.length === 0
  const suggestions = [
    [Blocks, 'شناخت پروژه', 'ساختار پروژه را بررسی کن و مسیر اجرای برنامه را توضیح بده.'],
    [Bug, 'پیدا کردن باگ', 'این مشکل را بررسی کن و یک اصلاح کوچک پیشنهاد بده: '],
    [TestTube2, 'نوشتن تست', 'برای این بخش تست بنویس و حالت‌های مرزی را پوشش بده: ']
  ] as const
  return (
    <main className={empty ? 'studio welcome' : 'studio'}>
      {empty ? <div className="hero">
        {team ? <div className="teamHero"><Stack members={team.members}/></div> : <div className="sigil"><Blocks size={32} strokeWidth={1.6}/></div>}
        <h1>{team ? title : 'امروز چی بسازیم؟'}</h1>
        <p>{team ? team.members.map(m => m.name).join('  ·  ') : 'از یک ایده شروع کن یا پروژه‌ات را باز کن.'}</p>
      </div> : <div className="history">
          {messages.filter(m => !m.content.startsWith('خروجی ابزار') || m.sender !== 'system').map((msg) => {
            const isUser = msg.sender === 'user';
            const messageId = msg.id;
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-5xl ${isUser ? 'mr-auto flex-row-reverse' : 'ml-auto'}`}
              >
                {msg.color !== undefined ? <Face color={msg.color}/> :
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${isUser
                    ? 'theme-bg-hover theme-border-strong theme-text'
                    : 'theme-text-accent'
                    }`}
                  style={isUser ? {} : { background: 'color-mix(in srgb, var(--text-accent) 10%, transparent)', borderColor: 'color-mix(in srgb, var(--text-accent) 25%, transparent)' }}
                >
                  {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                </div>}

                {/* Message Body */}
                <div
                  className={`flex-1 rounded-xl p-3.5 text-xs leading-relaxed border shadow-sm relative group ${isUser
                    ? 'theme-bg-card-solid theme-border-divider theme-text rounded-tr-none'
                    : 'glass-panel theme-text rounded-tl-none'
                    } max-w-full overflow-hidden`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold theme-text-secondary text-[11px]">
                      {isUser ? 'کاربر' : msg.author || (msg.sender === 'system' ? 'سیستم' : 'هویار')}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] theme-text-muted">{msg.timestamp}</span>
                      <button
                        onClick={() => handleCopy(msg.content, msg.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 theme-hover-bg rounded transition-all theme-text-muted theme-hover-accent"
                        title="کپی متن پیام"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>

                  {/* Message content */}
                  <div className="font-sans theme-text space-y-2 dir-rtl overflow-hidden">
                    {renderMarkdown(msg.content, messageId)}
                  </div>

                  {/* Render Tool Calls if present */}
                  {msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t theme-border-divider">
                      <div className="text-[11px] font-semibold theme-text-accent mb-1 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5" /> فراخوانی ابزار سیستم:
                      </div>
                      {msg.toolCalls.map(renderToolCallCard)}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        }

        {isProcessing && <div className="flex items-center gap-2 text-sm theme-text-accent"><Loader2 className="animate-spin" size={16}/>{team ? 'تیم مشغول بررسی است…' : 'در حال بررسی…'}</div>}
        <div ref={messagesEndRef} />
      </div>}
      <div className="dock">
        <form className="composer" onSubmit={handleSubmit}>
          <textarea autoFocus aria-label="پیام" placeholder={team ? 'یک کار به تیم بسپار…' : 'از هویار بخواه چیزی بسازد یا تغییر دهد…'}
            value={inputText} onChange={e => setInputText(e.target.value)} onKeyDown={handleKeyDown} dir={inputText ? "auto" : "rtl"}/>
          <div className="controls">
            <button type="button" disabled={isProcessing} className={team ? 'linked' : ''} aria-pressed={!!team} onClick={toggleTeam}><Users/>{team ? 'اعضای تیم' : 'ساخت تیم'}</button>
            <button type="button" title="اجرای خودکار ابزارهای محلی" disabled={isProcessing} aria-pressed={autoApproveTools}
              onClick={() => { if (autoApproveTools || window.confirm('فرمان‌ها و ویرایش فایل‌ها بدون تأیید اجرا شوند؟')) onToggleAutoApprove() }}>
              <Shield/>{autoApproveTools ? 'خودکار' : 'با تأیید'}</button>
            <div className="grow"/>
            <select dir="ltr" aria-label="سرویس" disabled={isProcessing} value={provider.id} onChange={e => changeProvider(e.target.value as ProviderId)}>
              {Object.values(providers).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            {provider.models.length > 0 && <select dir="ltr" aria-label="مدل" disabled={isProcessing} value={provider.selectedModel} onChange={e => changeModel(e.target.value)}>
              {!provider.models.some(m => m.id === provider.selectedModel) && <option value={provider.selectedModel}>{provider.selectedModel}</option>}
              {provider.models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>}
            <button className="send" title="ارسال" disabled={isProcessing || !inputText.trim()}><ArrowUp/></button>
          </div>
        </form>
        <div className="hint">
          {(!provider.selectedModel || (provider.requiresKey && !provider.apiKey.trim())) && <button onClick={settings}>تنظیم کلید و مدل {provider.nameFa} ←</button>}
          {team && <span>{team.members.length} درخواست اضافه در هر پیام</span>}
        </div>
        {empty && !team && <div className="suggest">{suggestions.map(([Icon, title, prompt]) =>
          <button key={title} onClick={() => { setInputText(prompt); document.querySelector<HTMLTextAreaElement>('main textarea')?.focus() }}><Icon/>{title}</button>)}</div>}
      </div>
    </main>
  )
}
