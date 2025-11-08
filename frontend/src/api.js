const API_BASE = import.meta.env.VITE_API_BASE || ''

export async function sendChat(message) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  })
  return res.json()
}

export async function fetchMessages(limit = 10) {
  const q = new URLSearchParams({ limit })
  const res = await fetch(`${API_BASE}/api/messages?` + q.toString())
  return res.json()
}
