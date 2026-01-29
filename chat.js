url=https://github.com/nicholaspwildestd-ship-it/calc/blob/main/chat.js
// Minimal client that sends the user's message to /api/chat
const messagesEl = document.getElementById('messages');
const promptEl = document.getElementById('prompt');
const sendBtn = document.getElementById('send');

function appendMessage(text, cls='bot') {
  const el = document.createElement('div');
  el.className = `message ${cls}`;
  el.textContent = text;
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

async function sendMessage() {
  const text = promptEl.value.trim();
  if (!text) return;
  appendMessage(text, 'user');
  promptEl.value = '';
  appendMessage('…thinking', 'bot');

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });
    const data = await res.json();
    // replace the last thinking message with the real response
    const last = messagesEl.querySelector('.message.bot:last-child');
    if (last) last.remove();
    if (data.error) {
      appendMessage('Error: ' + data.error, 'bot');
    } else {
      appendMessage(data.reply ?? 'No reply', 'bot');
    }
  } catch (err) {
    const last = messagesEl.querySelector('.message.bot:last-child');
    if (last) last.remove();
    appendMessage('Network error', 'bot');
    console.error(err);
  }
}

sendBtn.addEventListener('click', sendMessage);
promptEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(); });