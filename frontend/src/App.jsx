import { useState, useEffect } from 'react'
import { sendChat, fetchMessages } from './api'

export default function App() {
  const [input, setInput] = useState('')
  const [log, setLog] = useState([])
  const [loading, setLoading] = useState(false)

  const onSend = async () => {
    if (!input.trim() || loading) return
    const userText = input
    setLog((prev) => [...prev, { role: 'user', text: userText }])
    setInput('')
    setLoading(true)

    const resp = await sendChat(userText)
    const t = resp?.tool_result
    const txt = t?.result || 'No response.'
    const dataStr = t?.data ? JSON.stringify(t.data, null, 2) : ''
    setLog((prev) => [...prev, { role: 'bot', text: txt + (dataStr ? `\n\n${dataStr}` : '') }])
    setLoading(false)
  }

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    header: {
      background: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
    },
    headerInner: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '16px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    logoContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    logoIcon: {
      width: '40px',
      height: '40px',
      background: 'linear-gradient(135deg, #3b82f6 0%, #9333ea 100%)',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#ffffff',
      fontWeight: 'bold',
      fontSize: '18px',
      boxShadow: '0 4px 6px rgba(59, 130, 246, 0.3)'
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      background: 'linear-gradient(135deg, #3b82f6 0%, #9333ea 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text'
    },
    subtitle: {
      fontSize: '14px',
      color: '#64748b'
    },
    main: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '32px 24px'
    },
    quickActions: {
      background: '#ffffff',
      borderRadius: '16px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      border: '1px solid #e2e8f0',
      padding: '24px',
      marginBottom: '24px'
    },
    quickActionsTitle: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#475569',
      marginBottom: '12px'
    },
    quickActionsButtons: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px'
    },
    quickButton: {
      padding: '8px 16px',
      background: '#f1f5f9',
      color: '#475569',
      fontSize: '14px',
      borderRadius: '8px',
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.2s',
      fontFamily: 'inherit'
    },
    chatContainer: {
      background: '#ffffff',
      borderRadius: '16px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      border: '1px solid #e2e8f0',
      overflow: 'hidden'
    },
    chatArea: {
      height: '500px',
      overflowY: 'auto',
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    emptyState: {
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#94a3b8',
      flexDirection: 'column',
      gap: '8px'
    },
    messageRow: (role) => ({
      display: 'flex',
      justifyContent: role === 'user' ? 'flex-end' : 'flex-start'
    }),
    messageBubble: (role) => ({
      maxWidth: '80%',
      borderRadius: '16px',
      padding: '12px 16px',
      boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
      ...(role === 'user' ? {
        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
        color: '#ffffff'
      } : role === 'bot' ? {
        background: '#f1f5f9',
        color: '#1e293b'
      } : {
        background: '#fef3c7',
        color: '#78350f',
        border: '1px solid #fde68a'
      })
    }),
    messageRole: {
      fontSize: '12px',
      fontWeight: '600',
      marginBottom: '4px',
      opacity: 0.7
    },
    messageText: {
      whiteSpace: 'pre-wrap',
      fontSize: '14px',
      fontFamily: 'inherit',
      margin: 0
    },
    loadingDots: {
      display: 'flex',
      gap: '4px'
    },
    dot: (delay) => ({
      width: '8px',
      height: '8px',
      background: '#94a3b8',
      borderRadius: '50%',
      animation: `bounce 1.4s infinite ease-in-out both`,
      animationDelay: delay
    }),
    inputArea: {
      borderTop: '1px solid #e2e8f0',
      padding: '16px',
      background: '#f8fafc'
    },
    inputContainer: {
      display: 'flex',
      gap: '12px'
    },
    input: {
      flex: 1,
      padding: '12px 16px',
      background: '#ffffff',
      border: '1px solid #cbd5e1',
      borderRadius: '12px',
      fontSize: '15px',
      fontFamily: 'inherit',
      outline: 'none',
      transition: 'all 0.2s'
    },
    sendButton: {
      padding: '12px 24px',
      background: 'linear-gradient(135deg, #3b82f6 0%, #9333ea 100%)',
      color: '#ffffff',
      fontWeight: '500',
      borderRadius: '12px',
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.2s',
      boxShadow: '0 4px 6px rgba(59, 130, 246, 0.3)',
      fontFamily: 'inherit',
      fontSize: '15px'
    }
  }

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
        button:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }
        button:active {
          transform: translateY(0);
        }
        input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
      `}</style>

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logoContainer}>
            <div style={styles.logoIcon}>T</div>
            <h1 style={styles.title}>ToolBot</h1>
          </div>
          <div style={styles.subtitle}>AI Assistant</div>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.main}>
        {/* Quick Actions */}
        <div style={styles.quickActions}>
          <h2 style={styles.quickActionsTitle}>Quick Actions</h2>
          <div style={styles.quickActionsButtons}>
            <button
              style={styles.quickButton}
              onClick={() => setInput('send message to Alice: Hey, meeting at 5?')}
            >
              💬 Send Message
            </button>
            <button
              style={styles.quickButton}
              onClick={() => setInput('show me data')}
            >
              📊 Show Data
            </button>
            <button
              style={styles.quickButton}
              onClick={() => setInput('show me data limit 3')}
            >
              📋 Show Data (3)
            </button>
          </div>
        </div>

        {/* Chat Area */}
        <div style={styles.chatContainer}>
          <div style={styles.chatArea}>
            {log.length === 0 && (
              <div style={styles.emptyState}>
                <div style={{ fontSize: '48px' }}>💬</div>
                <p>No messages yet. Start a conversation!</p>
              </div>
            )}
            {log.map((m, i) => (
              <div key={i} style={styles.messageRow(m.role)}>
                <div style={styles.messageBubble(m.role)}>
                  <div style={styles.messageRole}>
                    {m.role === 'user' ? 'You' : m.role === 'bot' ? 'ToolBot' : 'System'}
                  </div>
                  <pre style={styles.messageText}>{m.text}</pre>
                </div>
              </div>
            ))}
            {loading && (
              <div style={styles.messageRow('bot')}>
                <div style={styles.messageBubble('bot')}>
                  <div style={styles.loadingDots}>
                    <div style={styles.dot('0s')}></div>
                    <div style={styles.dot('0.2s')}></div>
                    <div style={styles.dot('0.4s')}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div style={styles.inputArea}>
            <div style={styles.inputContainer}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                style={styles.input}
                onKeyDown={(e) => { if (e.key === 'Enter' && !loading) onSend() }}
                disabled={loading}
              />
              <button
                onClick={onSend}
                disabled={loading || !input.trim()}
                style={{
                  ...styles.sendButton,
                  opacity: (loading || !input.trim()) ? 0.5 : 1,
                  cursor: (loading || !input.trim()) ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? '...' : 'Send'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}