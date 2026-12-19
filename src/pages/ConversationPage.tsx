import { useState } from 'react';
import { Bot, ArrowUp, Sparkles, Globe2, LayoutTemplate } from 'lucide-react';

const prompts = [
  'I want to build an ecommerce website for my fashion brand.',
  'Help me plan a property listing platform.',
  'I need a modern website for my business.',
];

export default function ConversationPage() {
  const [mode, setMode] = useState<'converse' | 'build'>('converse');
  const [message, setMessage] = useState(() => new URLSearchParams(window.location.search).get('prompt') || '');

  return (
    <main className="ai-workspace">
      <header className="ai-topbar">
        <a className="wordmark" href="/">D’Safe<span>Labs</span><i>.</i></a>
        <div className="ai-mode-switch" role="tablist" aria-label="Workspace mode">
          <button className={mode === 'converse' ? 'active' : ''} onClick={() => setMode('converse')} role="tab" aria-selected={mode === 'converse'}><Sparkles size={15}/> Converse</button>
          <button className={mode === 'build' ? 'active' : ''} onClick={() => setMode('build')} role="tab" aria-selected={mode === 'build'}><LayoutTemplate size={15}/> Build a website</button>
        </div>
        <a className="ai-back-link" href="/">Back to D’SafeLabs</a>
      </header>
      <section className="ai-chat-stage">
        <div className="ai-welcome">
          <div className="ai-orb"><Bot size={38} strokeWidth={1.25}/><span/></div>
          <span className="eyebrow">DSAFELABS INTELLIGENCE</span>
          <h1>{mode === 'converse' ? <>Let's shape your <em>next idea.</em></> : <>Turn your plan into a <em>website.</em></>}</h1>
          <p>{mode === 'converse' ? 'Talk through your idea, explore possibilities and shape a clear direction before anything gets built.' : 'Bring the website plan from your conversation here and prepare it for the build process.'}</p>
        </div>
        {mode === 'converse' ? (
          <div className="ai-prompt-suggestions">
            <span className="ai-small-label">START WITH AN IDEA</span>
            {prompts.map((prompt) => <button key={prompt} onClick={() => setMessage(prompt)}>{prompt}</button>)}
          </div>
        ) : (
          <div className="ai-build-empty"><Globe2 size={25}/><h2>Your website workspace</h2><p>Your approved plan and template will appear here when the conversation-to-build workflow is connected.</p></div>
        )}
        <form className="ai-composer" onSubmit={event => event.preventDefault()}>
          <textarea value={message} onChange={event => setMessage(event.target.value)} placeholder={mode === 'converse' ? 'Describe what you have in mind...' : 'Paste your website plan or template here...'} rows={2}/>
          <div className="ai-composer-bottom"><span>{mode === 'converse' ? 'Explore your idea. No build starts here.' : 'Your plan is the starting point for the build.'}</span><button type="submit" aria-label="Send message" disabled={!message.trim()}><ArrowUp size={18}/></button></div>
        </form>
        <p className="ai-notice">AI conversations and website generation will be enabled when the Gemini integration is connected.</p>
      </section>
    </main>
  );
}
