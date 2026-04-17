// Generate stars
const starsEl = document.getElementById('stars');
for (let i = 0; i < 80; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() * 2.5 + 0.5;
    s.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random() * 100}%;
      top:${Math.random() * 100}%;
      --dur:${2 + Math.random() * 4}s;
      animation-delay:${Math.random() * 4}s;
    `;
    starsEl.appendChild(s);
}

// Conversation history
const history = [];

// Prompt hệ thống
const SYSTEM_PROMPT = `Bạn là một trợ lý AI chuyên gia về khoa học. 
Chỉ trả lời các câu hỏi liên quan đến khoa học.
Nếu không phải khoa học → từ chối lịch sự.
Trả lời bằng tiếng Anh, ngắn gọn, dễ hiểu.`;

// Resize textarea
function autoResize(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

// Enter để gửi
function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
}

// Thêm tin nhắn
function addMessage(role, text) {
    const msgs = document.getElementById('messages');
    const div = document.createElement('div');
    div.className = `msg ${role}`;

    const avatar = document.createElement('div');
    avatar.className = `avatar ${role === 'ai' ? 'ai' : 'user-av'}`;
    avatar.textContent = role === 'ai' ? '🤖' : '👤';

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = formatText(text);

    div.appendChild(avatar);
    div.appendChild(bubble);
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
}

// Format text
function formatText(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>');
}

// Typing
function showTyping() {
    const msgs = document.getElementById('messages');
    const div = document.createElement('div');
    div.className = 'msg ai typing';
    div.id = 'typing';
    div.innerHTML = `
      <div class="avatar ai">🤖</div>
      <div class="bubble">
        <div class="dot"></div>
        <div class="dot"></div>
        <div class="dot"></div>
      </div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
}

function removeTyping() {
    const t = document.getElementById('typing');
    if (t) t.remove();
}

// Chip click
function askChip(q) {
    document.getElementById('input').value = q;
    sendMessage();
}

// MAIN FUNCTION
async function sendMessage() {

    const input = document.getElementById('input');
    const btn = document.getElementById('sendBtn');
    const text = input.value.trim();
    if (!text) return;

    document.getElementById('chips').style.display = 'none';

    addMessage('user', text);
    history.push({ role: 'user', content: text });

    input.value = '';
    input.style.height = 'auto';
    btn.disabled = true;

    showTyping();

    try {

        // 🔑 THAY KEY GROQ Ở ĐÂY
        const API_KEY = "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";

        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "llama-3.1-8b-instant",
                    messages: [
                        { role: "system", content: SYSTEM_PROMPT },
                        ...history
                    ]
                })
            }
        );

        const data = await response.json();
        console.log(data);

        let reply = "";

        if (data.error) {
            reply = "❌ " + data.error.message;
        } else {
            reply = data.choices[0].message.content;
        }

        removeTyping();
        addMessage('ai', reply);

        history.push({ role: 'assistant', content: reply });

    } catch (err) {
        console.error(err);
        removeTyping();
        addMessage('ai', '⚠️ Lỗi kết nối tới Groq API');
    }

    btn.disabled = false;
}