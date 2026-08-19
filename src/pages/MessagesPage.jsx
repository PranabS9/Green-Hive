import Icon from '../components/Icon';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';

/* ── helpers ── */
function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const diffMin = (now - d) / 60000;
  if (diffMin < 1)    return 'Just now';
  if (diffMin < 60)   return `${Math.floor(diffMin)}m ago`;
  if (diffMin < 1440) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

function formatDay(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString())     return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
}

/* ── Avatar ── */
function Avatar({ initials = '?', size = 44 }) {
  const colors = [
    '#2E7D32', '#1565C0', '#E8652A', '#F9A825', '#6A1B9A', '#00838F',
  ];
  const color = colors[(initials.charCodeAt(0) || 65) % colors.length];
  return (
    <div
      className="msg-avatar"
      style={{ width: size, height: size, background: color, fontSize: Math.round(size * 0.38) }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

/* ── THREAD LIST ─────────────────────────────────────────────────── */
function ThreadList({ threads, onSelect }) {
  if (threads.length === 0) {
    return (
      <div className="msg-empty-state">
        <div className="msg-empty-icon"><Icon name="message" /></div>
        <h3>No conversations yet</h3>
        <p>Tap <strong>"Message [poster]"</strong> on any item in the Share tab to start chatting.</p>
      </div>
    );
  }

  return (
    <div className="thread-list" role="list" aria-label="Message threads">
      {threads.map(t => {
        const lastMsg = t.messages[t.messages.length - 1];
        const hasUnread = t.unreadCount > 0;
        return (
          <button
            key={t.id}
            id={`thread-${t.id}`}
            className={`thread-row ${hasUnread ? 'thread-row--unread' : ''}`}
            onClick={() => onSelect(t)}
            role="listitem"
            aria-label={`Chat with ${t.participantName}${hasUnread ? `, ${t.unreadCount} unread` : ''}`}
          >
            {/* Left: avatar with online dot */}
            <div className="thread-avatar-wrap" aria-hidden="true">
              <Avatar initials={t.participantAvatar} size={50} />
              <span className="thread-online-dot" />
            </div>

            {/* Middle: name + preview */}
            <div className="thread-info">
              <div className="thread-top-row">
                <span className={`thread-name ${hasUnread ? 'thread-name--bold' : ''}`}>
                  {t.participantName}
                </span>
                {lastMsg && (
                  <span className={`thread-time ${hasUnread ? 'thread-time--bold' : ''}`}>
                    {formatTime(lastMsg.timestamp)}
                  </span>
                )}
              </div>

              {t.itemTitle && (
                <div className="thread-item-chip">
                  <Icon name="tag" size="0.9em" /> {t.itemTitle}
                </div>
              )}

              <div className="thread-preview-row">
                <p className={`thread-preview ${hasUnread ? 'thread-preview--unread' : ''}`}>
                  {lastMsg
                    ? <>{lastMsg.from === 'me' ? <><Icon name="check" size="0.9em" /> You: </> : ''}{lastMsg.text}</>
                    : 'Start the conversation…'}
                </p>
                {hasUnread && (
                  <span className="thread-badge" aria-label={`${t.unreadCount} unread`}>
                    {t.unreadCount > 9 ? '9+' : t.unreadCount}
                  </span>
                )}
              </div>
            </div>

            {/* Right arrow */}
            <span className="thread-chevron" aria-hidden="true">›</span>
          </button>
        );
      })}
    </div>
  );
}

/* ── CHAT VIEW ───────────────────────────────────────────────────── */
const QUICK_REPLIES = [
  'Is this still available?',
  'When can I collect?',
  'What\'s the condition like?',
  'Can you send more photos?',
];

function ChatView({ thread, onBack }) {
  const { sendMessage, receiveMessage } = useApp();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sendAnim, setSendAnim] = useState(false);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);
  const typingTimer = useRef(null);

  /* Auto-scroll to latest message */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread.messages.length]);

  /* Focus input on open */
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 150);
  }, []);

  const simulateReply = useCallback((threadId) => {
    const replies = [
      "Sure, it's still available! When can you pick it up?",
      "Yes! You can collect from the hostel gate any evening after 5pm.",
      "Thanks for your interest! It's in great condition.",
      "Sure, let me know a convenient time.",
      "Great! Just ring me when you arrive.",
    ];
    setIsTyping(true);
    typingTimer.current = setTimeout(() => {
      receiveMessage(threadId, replies[Math.floor(Math.random() * replies.length)]);
      setIsTyping(false);
    }, 1400);
  }, [receiveMessage]);

  useEffect(() => () => clearTimeout(typingTimer.current), []);

  const handleSend = (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed) return;
    sendMessage(thread.id, trimmed);
    setInput('');
    setSendAnim(true);
    setTimeout(() => setSendAnim(false), 300);
    simulateReply(thread.id);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSend();
  };

  /* Group messages by day */
  const grouped = [];
  let lastDay = null;
  thread.messages.forEach(msg => {
    const day = new Date(msg.timestamp).toDateString();
    if (day !== lastDay) {
      grouped.push({ type: 'divider', day: formatDay(msg.timestamp), key: `d-${day}` });
      lastDay = day;
    }
    grouped.push({ type: 'msg', ...msg });
  });

  return (
    <div className="chat-view-full">
      {/* ── Chat Header ── */}
      <div className="chat-header-bar">
        <button
          className="chat-back-btn"
          onClick={onBack}
          aria-label="Back to inbox"
        >
          ‹
        </button>

        <div className="chat-header-avatar" aria-hidden="true">
          <Avatar initials={thread.participantAvatar} size={40} />
          <span className="chat-online-dot" />
        </div>

        <div className="chat-header-info">
          <span className="chat-header-name">{thread.participantName}</span>
          <span className="chat-header-status">
            {isTyping ? <><Icon name="edit-2" size="0.9em" /> typing…</> : <><Icon name="circle" size="0.7em" color="var(--primary)" /> Active now</>}
          </span>
        </div>

        {thread.itemTitle && (
          <div className="chat-item-pill">
            <Icon name="tag" size="0.9em" /> <span>{thread.itemTitle}</span>
          </div>
        )}
      </div>

      {/* ── Item Reference Card ── */}
      {thread.itemTitle && (
        <div className="chat-item-ref-card" aria-label="Item being discussed">
          <div className="chat-item-ref-icon" aria-hidden="true"><Icon name="package" /></div>
          <div className="chat-item-ref-info">
            <span className="chat-item-ref-label">Discussing item</span>
            <span className="chat-item-ref-name">{thread.itemTitle}</span>
          </div>
          <button 
            className="chat-item-ref-badge"
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: thread.itemTitle, text: `Check out this item on Green Hive: ${thread.itemTitle}` }).catch(() => {});
              }
            }}
            style={{ cursor: 'pointer', border: 'none', background: 'var(--primary)', color: '#fff', padding: '0.25rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.7rem', fontWeight: 'bold' }}
          >
            SHARE
          </button>
        </div>
      )}

      {/* ── Messages ── */}
      <div
        className="chat-messages-area"
        role="log"
        aria-label="Chat messages"
        aria-live="polite"
      >
        {/* Empty state */}
        {thread.messages.length === 0 && (
          <div className="chat-empty">
            <div className="chat-empty-avatar" aria-hidden="true">
              <Avatar initials={thread.participantAvatar} size={64} />
            </div>
            <p className="chat-empty-name">{thread.participantName}</p>
            <p className="chat-empty-hint">
              This is the start of your conversation about <strong>{thread.itemTitle || 'this item'}</strong>.
            </p>
          </div>
        )}

        {/* Messages with day dividers */}
        {grouped.map(item =>
          item.type === 'divider' ? (
            <div key={item.key} className="chat-day-divider" role="separator">
              <span>{item.day}</span>
            </div>
          ) : (
            <div
              key={item.id}
              className={`chat-bubble-row ${item.from === 'me' ? 'chat-bubble-row--me' : 'chat-bubble-row--other'}`}
            >
              {item.from === 'other' && (
                <div className="chat-bubble-avatar" aria-hidden="true">
                  <Avatar initials={thread.participantAvatar} size={30} />
                </div>
              )}
              <div className="chat-bubble-group">
                <div className={`chat-bubble ${item.from === 'me' ? 'chat-bubble--me' : 'chat-bubble--other'}`}>
                  {item.text}
                </div>
                <span className={`chat-bubble-time ${item.from === 'me' ? 'chat-time--me' : 'chat-time--other'}`}>
                  {item.from === 'me' && <><Icon name="check" size="0.9em" /> </>}{formatTime(item.timestamp)}
                </span>
              </div>
            </div>
          )
        )}

        {/* Typing indicator */}
        {isTyping && (
          <div className="chat-bubble-row chat-bubble-row--other" aria-label="Typing">
            <div className="chat-bubble-avatar" aria-hidden="true">
              <Avatar initials={thread.participantAvatar} size={30} />
            </div>
            <div className="chat-typing-indicator" aria-hidden="true">
              <span /><span /><span />
            </div>
          </div>
        )}

        <div ref={bottomRef} style={{ height: 4 }} />
      </div>

      {/* ── Quick Reply Chips ── */}
      <div className="chat-quick-replies" aria-label="Quick reply options">
        {QUICK_REPLIES.map(q => (
          <button
            key={q}
            className="chat-quick-chip"
            onClick={() => handleSend(q)}
            aria-label={`Quick reply: ${q}`}
          >
            {q}
          </button>
        ))}
      </div>

      {/* ── Input Bar ── */}
      <form className="chat-input-bar" onSubmit={handleSubmit}>
        <button
          type="button"
          className="chat-attach-btn"
          aria-label="Attach photo"
          onClick={() => {}} /* stub */
        >
          <Icon name="paperclip" />
        </button>
        <input
          ref={inputRef}
          id="chat-msg-input"
          type="text"
          className="chat-input-field"
          placeholder={`Message ${thread.participantName.split(' ')[0]}…`}
          value={input}
          onChange={e => setInput(e.target.value)}
          aria-label="Type a message"
          autoComplete="off"
        />
        <button
          id="chat-send-btn"
          type="submit"
          className={`chat-send-btn ${sendAnim ? 'chat-send-btn--pulse' : ''}`}
          aria-label="Send message"
          disabled={!input.trim()}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
            <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </form>
    </div>
  );
}

/* ── MESSAGES PAGE (root) ────────────────────────────────────────── */
export default function MessagesPage() {
  const { threads, markRead, unreadTotal } = useApp();
  const [activeThread, setActiveThread] = useState(null);

  const handleSelectThread = (t) => {
    markRead(t.id);
    setActiveThread(t);
  };

  /* Keep activeThread live with incoming messages */
  const liveThread = activeThread
    ? (threads.find(t => t.id === activeThread.id) ?? activeThread)
    : null;

  if (liveThread) {
    return (
      <main id="main-content" className="messages-page messages-page--chat">
        <ChatView thread={liveThread} onBack={() => setActiveThread(null)} />
      </main>
    );
  }

  return (
    <main id="main-content" className="messages-page messages-page--inbox page-content">
      {/* Banner */}
      <div className="page-banner">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <h1 style={{ marginBottom: 0 }}><Icon name="message" /> Messages</h1>
            {unreadTotal > 0 && (
              <span className="inbox-unread-pill" aria-label={`${unreadTotal} unread`}>
                {unreadTotal} new
              </span>
            )}
          </div>
          <p>Conversations about items you're sharing or collecting.</p>
        </div>
      </div>

      <div className="section" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
        <div className="container" style={{ maxWidth: 680 }}>

          {/* Search / filter stub */}
          <div className="inbox-toolbar">
            <input
              type="search"
              className="inbox-search"
              placeholder="Search conversations…"
              aria-label="Search conversations"
              disabled
              title="Search coming soon"
            />
            <button className="inbox-filter-btn" aria-label="Filter" disabled title="Filter coming soon">
              <Icon name="settings" />
            </button>
          </div>

          <ThreadList threads={threads} onSelect={handleSelectThread} />

          {threads.length > 0 && (
            <p className="inbox-footer-hint">
              <Icon name="lightbulb" /> Tap a conversation to continue chatting • Replies are simulated for demo
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
