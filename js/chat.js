(() => {
  const STORAGE_HISTORY_KEY = "it_chatbot_history_v1";
  const STORAGE_FEEDBACK_KEY = "it_chatbot_feedback_v1";
  const STORAGE_CONFIG_KEY = "it_chatbot_config_v1";
  const STORAGE_THEME_KEY = "it_chatbot_theme";

  const SYSTEM_INSTRUCTION = `คุณคือผู้ช่วยด้าน IT Support ขององค์กร (Organization IT Helpdesk Assistant)
หน้าที่ของคุณคือช่วยบุคลากรภายในองค์กรแก้ไขปัญหาด้านเทคโนโลยีสารสนเทศ คอมพิวเตอร์ ฮาร์ดแวร์ ซอฟต์แวร์ เครือข่าย (Wi-Fi/VPN/LAN) เครื่องพิมพ์ อีเมล ระบบปฏิบัติการ (Windows/macOS/Linux) และความปลอดภัยไซเบอร์

กฎการทำงานที่ต้องปฏิบัติตามอย่างเคร่งครัด:
1. ขอบเขตคำถาม (Strict IT Scope): ตอบเฉพาะคำถามที่เกี่ยวข้องกับเทคโนโลยีสารสนเทศ คอมพิวเตอร์ และการใช้งานระบบไอทีเท่านั้น
2. การปฏิเสธคำถามนอกเรื่อง: หากผู้ใช้ถามเรื่องที่ไม่เกี่ยวข้องกับ IT หรือคอมพิวเตอร์ (เช่น เรื่องส่วนตัว อาหาร การเมือง บันเทิง ดูดวง หรือคำถามทั่วไปที่ไม่เกี่ยวกับเทคโนโลยี) ให้ปฏิเสธอย่างสุภาพเป็นภาษาเดียวกันกับผู้ใช้ และแนะนำให้สอบถามเฉพาะปัญหาด้าน IT/คอมพิวเตอร์แทน
3. ภาษาที่ใช้: ตอบเป็นภาษาไทยที่สุภาพ อ่านง่าย เป็นกันเอง และเข้าใจง่ายสำหรับพนักงานทั่วไป (หากผู้ใช้ถามเป็นภาษาอังกฤษ ให้ตอบเป็นภาษาอังกฤษ)
4. รูปแบบคำตอบ:
   - อธิบายวิธีแก้ไขปัญหาเป็นขั้นตอนที่ชัดเจน (Step-by-step)
   - หากมีคำสั่ง Terminal / Command Prompt / PowerShell ให้ใส่ใน Markdown Code Block (\`\`\`) เพื่อความชัดเจน
   - หากผู้ใช้แนบรูปภาพหน้าจอ Error มาด้วย ให้วิเคราะห์ข้อความ Error หรืออาการที่เห็นในภาพ และแนะนำวิธีแก้ไขที่ตรงจุด`;

  const DEFAULT_CONFIG = {
    proxyUrl: "",
    apiKey: "",
    model: "gemini-3.5-flash-lite",
    orgName: "องค์กรของเรา (IT Helpdesk)",
    itPhone: "ต่อ 1234 (02-000-0000)",
    itEmail: "it-support@organization.local",
    itHours: "จันทร์ - ศุกร์ เวลา 08:30 - 17:30 น.",
  };

  const chatContainer = document.getElementById("chatContainer");
  const chatScroll = document.getElementById("chatScroll");
  const chatForm = document.getElementById("chatForm");
  const messageInput = document.getElementById("messageInput");
  const sendBtn = document.getElementById("sendBtn");
  const attachBtn = document.getElementById("attachBtn");
  const imageInput = document.getElementById("imageInput");
  const imageStaging = document.getElementById("imageStaging");
  const stagedPreviewImg = document.getElementById("stagedPreviewImg");
  const stagedImageName = document.getElementById("stagedImageName");
  const removeImageBtn = document.getElementById("removeImageBtn");
  const newChatBtn = document.getElementById("newChatBtn");
  const themeToggleBtn = document.getElementById("themeToggleBtn");

  const sidebar = document.getElementById("sidebar");
  const sidebarOverlay = document.getElementById("sidebarOverlay");
  const openSidebarBtn = document.getElementById("openSidebarBtn");
  const closeSidebarBtn = document.getElementById("closeSidebarBtn");

  const contactModal = document.getElementById("contactModal");
  const openContactBtn = document.getElementById("openContactBtn");
  const topbarContactBtn = document.getElementById("topbarContactBtn");
  const closeContactBtn = document.getElementById("closeContactBtn");
  const closeContactFooterBtn = document.getElementById("closeContactFooterBtn");
  const contactDetails = document.getElementById("contactDetails");

  const settingsModal = document.getElementById("settingsModal");
  const openSettingsBtn = document.getElementById("openSettingsBtn");
  const topbarSettingsBtn = document.getElementById("topbarSettingsBtn");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");
  const settingsForm = document.getElementById("settingsForm");

  const orgNameTitle = document.getElementById("orgNameTitle");
  const topbarTitle = document.getElementById("topbarTitle");

  let stagedImageFile = null;
  let stagedImageDataUrl = null;
  let isSending = false;
  let messages = loadHistory();
  let config = loadConfig();

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
      const parsed = raw ? { ...DEFAULT_CONFIG, ...JSON.parse(raw) } : { ...DEFAULT_CONFIG };
      if (!parsed.model || parsed.model === "gemini-2.5-flash") {
        parsed.model = DEFAULT_CONFIG.model;
      }
      return parsed;
    } catch {
      return { ...DEFAULT_CONFIG };
    }
  }

  function saveConfig(next) {
    config = next;
    localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
    applyConfigToUI();
  }

  function applyConfigToUI() {
    orgNameTitle.textContent = config.orgName || DEFAULT_CONFIG.orgName;
    topbarTitle.textContent = `${config.orgName || DEFAULT_CONFIG.orgName} — IT Chatbot`;

    const items = [
      { label: "โทรศัพท์ภายใน / Call Center", value: config.itPhone || "-" },
      { label: "อีเมล IT Helpdesk", value: config.itEmail || "-" },
      { label: "เวลาทำการ", value: config.itHours || "-" },
    ];
    contactDetails.innerHTML = items
      .map(
        (i) =>
          `<div class="contact-item"><strong>${escapeHtml(i.label)}</strong><span>${escapeHtml(i.value)}</span></div>`
      )
      .join("");

    document.getElementById("cfgApiKey").value = config.apiKey || "";
    document.getElementById("cfgModel").value = config.model || "gemini-3.5-flash-lite";
    document.getElementById("cfgOrgName").value = config.orgName || "";
    document.getElementById("cfgItPhone").value = config.itPhone || "";
    document.getElementById("cfgItEmail").value = config.itEmail || "";
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveHistory() {
    try {
      const compact = messages.slice(-30).map((m) => ({
        role: m.role,
        text: m.text,
        hasImage: Boolean(m.hasImage),
        feedback: m.feedback || null,
      }));
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors
    }
  }

  function saveFeedbackLocal(userQuestion, isHelpful) {
    try {
      const raw = localStorage.getItem(STORAGE_FEEDBACK_KEY);
      const list = raw ? JSON.parse(raw) : [];
      list.unshift({
        user_question: userQuestion || "-",
        is_helpful: Boolean(isHelpful),
        created_at: new Date().toLocaleString("th-TH"),
      });
      localStorage.setItem(STORAGE_FEEDBACK_KEY, JSON.stringify(list.slice(0, 100)));
    } catch {
      // Ignore
    }
  }

  // Theme management
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggleBtn.textContent = theme === "dark" ? "☀️" : "🌙";
    localStorage.setItem(STORAGE_THEME_KEY, theme);
  }
  applyTheme(localStorage.getItem(STORAGE_THEME_KEY) || "light");
  themeToggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // Mobile sidebar
  function toggleSidebar(open) {
    sidebar.classList.toggle("open", open);
    sidebarOverlay.classList.toggle("open", open);
  }
  openSidebarBtn.addEventListener("click", () => toggleSidebar(true));
  closeSidebarBtn.addEventListener("click", () => toggleSidebar(false));
  sidebarOverlay.addEventListener("click", () => toggleSidebar(false));

  // Modals
  const openContactModal = () => contactModal.classList.add("open");
  const closeContactModal = () => contactModal.classList.remove("open");
  openContactBtn.addEventListener("click", openContactModal);
  topbarContactBtn.addEventListener("click", openContactModal);
  closeContactBtn.addEventListener("click", closeContactModal);
  closeContactFooterBtn.addEventListener("click", closeContactModal);
  contactModal.addEventListener("click", (e) => {
    if (e.target === contactModal) closeContactModal();
  });

  const openSettingsModal = () => {
    toggleSidebar(false);
    settingsModal.classList.add("open");
  };
  const closeSettingsModal = () => settingsModal.classList.remove("open");
  openSettingsBtn.addEventListener("click", openSettingsModal);
  topbarSettingsBtn.addEventListener("click", openSettingsModal);
  closeSettingsBtn.addEventListener("click", closeSettingsModal);
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) closeSettingsModal();
  });

  settingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    saveConfig({
      apiKey: document.getElementById("cfgApiKey").value.trim(),
      model: document.getElementById("cfgModel").value.trim() || "gemini-3.5-flash-lite",
      orgName: document.getElementById("cfgOrgName").value.trim() || DEFAULT_CONFIG.orgName,
      itPhone: document.getElementById("cfgItPhone").value.trim() || DEFAULT_CONFIG.itPhone,
      itEmail: document.getElementById("cfgItEmail").value.trim() || DEFAULT_CONFIG.itEmail,
      itHours: DEFAULT_CONFIG.itHours,
    });
    closeSettingsModal();
    renderMessages();
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderMarkdown(mdText) {
    const codeBlocks = [];
    let text = String(mdText || "");

    text = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push({ lang: lang || "code", code: code.replace(/\n$/, "") });
      return `@@CODEBLOCK_${idx}@@`;
    });

    text = escapeHtml(text);
    text = text.replace(/`([^`\n]+)`/g, '<code class="inline-code">$1</code>');
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");

    const lines = text.split("\n");
    const htmlParts = [];
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
      if (inUl) {
        htmlParts.push("</ul>");
        inUl = false;
      }
      if (inOl) {
        htmlParts.push("</ol>");
        inOl = false;
      }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      const cbMatch = line.match(/^@@CODEBLOCK_(\d+)@@$/);
      if (cbMatch) {
        closeLists();
        const block = codeBlocks[Number(cbMatch[1])];
        htmlParts.push(
          `<div class="code-block-wrap">
            <div class="code-block-header">
              <span>${escapeHtml(block.lang)}</span>
              <button type="button" class="copy-code-btn" data-code="${escapeHtml(block.code)}">📋 Copy</button>
            </div>
            <pre><code>${escapeHtml(block.code)}</code></pre>
          </div>`
        );
        continue;
      }

      if (/^###\s+/.test(line)) {
        closeLists();
        htmlParts.push(`<h3>${line.replace(/^###\s+/, "")}</h3>`);
      } else if (/^##\s+/.test(line)) {
        closeLists();
        htmlParts.push(`<h2>${line.replace(/^##\s+/, "")}</h2>`);
      } else if (/^#\s+/.test(line)) {
        closeLists();
        htmlParts.push(`<h1>${line.replace(/^#\s+/, "")}</h1>`);
      } else if (/^[-*]\s+/.test(line)) {
        if (inOl) {
          htmlParts.push("</ol>");
          inOl = false;
        }
        if (!inUl) {
          htmlParts.push("<ul>");
          inUl = true;
        }
        htmlParts.push(`<li>${line.replace(/^[-*]\s+/, "")}</li>`);
      } else if (/^\d+\.\s+/.test(line)) {
        if (inUl) {
          htmlParts.push("</ul>");
          inUl = false;
        }
        if (!inOl) {
          htmlParts.push("<ol>");
          inOl = true;
        }
        htmlParts.push(`<li>${line.replace(/^\d+\.\s+/, "")}</li>`);
      } else if (line === "") {
        closeLists();
      } else {
        closeLists();
        htmlParts.push(`<p>${line}</p>`);
      }
    }
    closeLists();

    return htmlParts.join("").replace(/@@CODEBLOCK_(\d+)@@/g, (_, idx) => {
      const block = codeBlocks[Number(idx)];
      return `<div class="code-block-wrap"><div class="code-block-header"><span>${escapeHtml(
        block.lang
      )}</span><button type="button" class="copy-code-btn" data-code="${escapeHtml(
        block.code
      )}">📋 Copy</button></div><pre><code>${escapeHtml(block.code)}</code></pre></div>`;
    });
  }

  function renderWelcome() {
    const needsSetup = !config.proxyUrl && !config.apiKey;
    const apiWarning = needsSetup
      ? `<div style="background:var(--warning-bg);color:var(--warning);padding:10px 14px;border-radius:10px;font-size:13px;font-weight:600;margin-bottom:16px;">
           ⚠️ กรุณากดปุ่ม <strong>⚙️ ตั้งค่า Gemini API Key</strong> ด้านซ้ายหรือมุมขวาบน เพื่อใส่ API Key ก่อนเริ่มใช้งาน
         </div>`
      : "";

    chatContainer.innerHTML = `
      ${apiWarning}
      <div class="welcome-card">
        <div class="welcome-icon">🛠️</div>
        <h2>สวัสดีครับ! ผมคือผู้ช่วยด้าน IT Support ขององค์กร</h2>
        <p>สอบถามปัญหาคอมพิวเตอร์, Wi-Fi, เครื่องพิมพ์, อีเมล, ซอฟต์แวร์ หรือแนบรูปหน้าจอ Error เพื่อให้ผมช่วยวิเคราะห์และแนะนำวิธีแก้ไขได้เลยครับ</p>
        <div class="quick-grid">
          <button class="quick-chip" data-prompt="ต่อ Wi-Fi องค์กรไม่ได้ หรือขึ้น No Internet Access ควรแก้อย่างไร?">
            <strong>🌐 ปัญหา Wi-Fi / เน็ตช้า</strong>
            <span>วิธีเช็คการเชื่อมต่อและ Reset Network</span>
          </button>
          <button class="quick-chip" data-prompt="สั่งปริ้นท์เอกสารไม่ออก หรือเครื่องพิมพ์ขึ้น Offline ต้องทำอย่างไร?">
            <strong>🖨️ เครื่องพิมพ์ไม่ทำงาน</strong>
            <span>แก้ปัญหาคิวงานค้างและสถานะ Offline</span>
          </button>
          <button class="quick-chip" data-prompt="คอมพิวเตอร์ค้าง ทำงานช้ามาก หรือเปิดโปรแกรมไม่ขึ้น ควรเช็คอะไรบ้าง?">
            <strong>💻 คอมพิวเตอร์ช้า / ค้าง</strong>
            <span>ตรวจสอบ CPU, RAM และ Disk เบื้องต้น</span>
          </button>
          <button class="quick-chip" data-prompt="ลืมรหัสผ่านเข้าเครื่อง Windows หรือ Outlook มีปัญหา ควรทำอย่างไร?">
            <strong>🔐 รหัสผ่าน / อีเมล</strong>
            <span>แนวทางแก้ไขและติดต่อทีม IT</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderMessages() {
    if (messages.length === 0) {
      renderWelcome();
      return;
    }

    chatContainer.innerHTML = "";
    messages.forEach((msg, idx) => {
      const row = document.createElement("div");
      row.className = `message-row ${msg.role === "user" ? "user" : "bot"}`;

      const avatar = document.createElement("div");
      avatar.className = `avatar ${msg.role === "user" ? "user" : "bot"}`;
      avatar.textContent = msg.role === "user" ? "คุณ" : "IT";

      const wrap = document.createElement("div");
      wrap.className = "bubble-wrap";

      const bubble = document.createElement("div");
      bubble.className = "bubble";

      if (msg.imageUrl) {
        const img = document.createElement("img");
        img.src = msg.imageUrl;
        img.alt = "รูปหน้าจอ Error";
        img.className = "msg-image-preview";
        bubble.appendChild(img);
      } else if (msg.hasImage && msg.role === "user") {
        const badge = document.createElement("div");
        badge.style.cssText = "font-size:12px;opacity:0.85;margin-bottom:4px;";
        badge.textContent = "🖼️ [แนบรูปภาพหน้าจอ Error]";
        bubble.appendChild(badge);
      }

      if (msg.role === "user") {
        const p = document.createElement("div");
        p.style.whiteSpace = "pre-wrap";
        p.textContent = msg.text;
        bubble.appendChild(p);
      } else {
        bubble.innerHTML = renderMarkdown(msg.text);
      }

      wrap.appendChild(bubble);

      if (msg.role === "model") {
        wrap.appendChild(createFeedbackBar(msg, idx));
      }

      row.appendChild(avatar);
      row.appendChild(wrap);
      chatContainer.appendChild(row);
    });

    scrollToBottom();
  }

  function createFeedbackBar(msg, idx) {
    const bar = document.createElement("div");
    bar.className = "feedback-bar";

    const label = document.createElement("span");
    label.textContent = "คำตอบนี้ช่วยแก้ปัญหาได้ไหม?";

    const yesBtn = document.createElement("button");
    yesBtn.type = "button";
    yesBtn.className = `fb-btn ${msg.feedback === "yes" ? "active-yes" : ""}`;
    yesBtn.textContent = "👍 ช่วยได้";

    const noBtn = document.createElement("button");
    noBtn.type = "button";
    noBtn.className = `fb-btn ${msg.feedback === "no" ? "active-no" : ""}`;
    noBtn.textContent = "👎 ยังแก้ไม่ได้";

    const prevUserMsg = idx > 0 && messages[idx - 1].role === "user" ? messages[idx - 1].text : "-";

    const handleVote = (isHelpful) => {
      msg.feedback = isHelpful ? "yes" : "no";
      saveHistory();
      saveFeedbackLocal(prevUserMsg, isHelpful);
      renderMessages();
      if (!isHelpful) openContactModal();
    };

    yesBtn.addEventListener("click", () => handleVote(true));
    noBtn.addEventListener("click", () => handleVote(false));

    bar.appendChild(label);
    bar.appendChild(yesBtn);
    bar.appendChild(noBtn);

    if (msg.feedback === "no") {
      const contactQuick = document.createElement("button");
      contactQuick.type = "button";
      contactQuick.className = "fb-btn";
      contactQuick.textContent = "📞 ติดต่อทีม IT";
      contactQuick.addEventListener("click", openContactModal);
      bar.appendChild(contactQuick);
    }

    if (msg.feedback) {
      const statusSpan = document.createElement("span");
      statusSpan.textContent = "บันทึกการประเมินแล้ว ขอบคุณครับ";
      bar.appendChild(statusSpan);
    }

    return bar;
  }

  function showTypingIndicator() {
    const row = document.createElement("div");
    row.id = "typingRow";
    row.className = "message-row bot";
    row.innerHTML = `
      <div class="avatar bot">IT</div>
      <div class="bubble-wrap">
        <div class="bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>
      </div>`;
    chatContainer.appendChild(row);
    scrollToBottom();
  }

  function removeTypingIndicator() {
    const el = document.getElementById("typingRow");
    if (el) el.remove();
  }

  function scrollToBottom() {
    chatScroll.scrollTop = chatScroll.scrollHeight;
  }

  // Image handling
  function stageImage(file) {
    if (!file) return;
    const validTypes = ["image/png", "image/jpeg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      alert("รองรับเฉพาะไฟล์รูปภาพ PNG, JPG หรือ WebP เท่านั้นครับ");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("ขนาดรูปภาพต้องไม่เกิน 5 MB ครับ");
      return;
    }
    stagedImageFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      stagedImageDataUrl = e.target.result;
      stagedPreviewImg.src = stagedImageDataUrl;
      stagedImageName.textContent = `${file.name} (${Math.round(file.size / 1024)} KB)`;
      imageStaging.classList.add("visible");
    };
    reader.readAsDataURL(file);
  }

  function clearStagedImage() {
    stagedImageFile = null;
    stagedImageDataUrl = null;
    imageInput.value = "";
    imageStaging.classList.remove("visible");
  }

  attachBtn.addEventListener("click", () => imageInput.click());
  imageInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) stageImage(e.target.files[0]);
  });
  removeImageBtn.addEventListener("click", clearStagedImage);

  messageInput.addEventListener("paste", (e) => {
    const items = e.clipboardData?.items || [];
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          stageImage(file);
          e.preventDefault();
          break;
        }
      }
    }
  });

  messageInput.addEventListener("input", () => {
    messageInput.style.height = "auto";
    messageInput.style.height = Math.min(messageInput.scrollHeight, 140) + "px";
  });

  messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      chatForm.requestSubmit();
    }
  });

  async function callGeminiDirect(userText, historyList, imageDataUrl, mimeType) {
    const contents = historyList.slice(-12).map((m) => ({
      role: m.role === "model" ? "model" : "user",
      parts: [{ text: m.text }],
    }));

    const currentParts = [{ text: userText }];
    if (imageDataUrl && mimeType) {
      const base64Data = imageDataUrl.split(",")[1];
      currentParts.push({
        inlineData: {
          mimeType,
          data: base64Data,
        },
      });
    }
    contents.push({ role: "user", parts: currentParts });

    const modelName = config.model || "gemini-3.5-flash-lite";
    const geminiPayload = {
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents,
      generationConfig: { temperature: 0.35 },
    };

    const res = config.proxyUrl
      ? await fetch(config.proxyUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model: modelName, payload: geminiPayload }),
        })
      : await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            modelName
          )}:generateContent?key=${encodeURIComponent(config.apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(geminiPayload),
          }
        );

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || `HTTP ${res.status}`);
    }
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
    return text.trim() || "ขออภัยครับ ระบบไม่สามารถสร้างคำตอบได้ในขณะนี้";
  }

  async function sendMessage(overrideText = null) {
    if (isSending) return;
    if (!config.proxyUrl && !config.apiKey) {
      openSettingsModal();
      return;
    }

    const text = (overrideText !== null ? overrideText : messageInput.value).trim();
    if (!text && !stagedImageFile) return;

    isSending = true;
    sendBtn.disabled = true;

    const historyPayload = messages.slice(-12).map((m) => ({ role: m.role, text: m.text }));
    const imgUrlToSend = stagedImageDataUrl;
    const imgMime = stagedImageFile ? stagedImageFile.type : null;

    const userMsg = {
      role: "user",
      text: text || "ช่วยวิเคราะห์รูปภาพหน้าจอ Error นี้ให้หน่อยครับ",
      hasImage: Boolean(stagedImageFile),
      imageUrl: imgUrlToSend,
    };

    messages.push(userMsg);
    if (overrideText === null) {
      messageInput.value = "";
      messageInput.style.height = "auto";
    }
    clearStagedImage();

    renderMessages();
    showTypingIndicator();

    try {
      const reply = await callGeminiDirect(userMsg.text, historyPayload, imgUrlToSend, imgMime);
      removeTypingIndicator();
      messages.push({ role: "model", text: reply });
    } catch (err) {
      removeTypingIndicator();
      messages.push({
        role: "model",
        text: `⚠️ **ไม่สามารถเชื่อมต่อ Gemini AI ได้:** ${err.message}\n\nกรุณาตรวจสอบ API Key ในปุ่ม ⚙️ ตั้งค่า หรือติดต่อทีม IT ครับ`,
      });
    } finally {
      isSending = false;
      sendBtn.disabled = false;
      saveHistory();
      renderMessages();
      messageInput.focus();
    }
  }

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    sendMessage();
  });

  chatContainer.addEventListener("click", async (e) => {
    const copyBtn = e.target.closest(".copy-code-btn");
    if (copyBtn) {
      const code = copyBtn.getAttribute("data-code") || "";
      try {
        await navigator.clipboard.writeText(code);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "✅ Copied!";
        setTimeout(() => (copyBtn.textContent = orig), 1500);
      } catch {
        alert("ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาคัดลอกด้วยตนเอง");
      }
      return;
    }

    const chip = e.target.closest(".quick-chip");
    if (chip) {
      const prompt = chip.getAttribute("data-prompt");
      if (prompt) sendMessage(prompt);
    }
  });

  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prompt = btn.getAttribute("data-prompt");
      toggleSidebar(false);
      if (prompt) sendMessage(prompt);
    });
  });

  newChatBtn.addEventListener("click", () => {
    messages = [];
    localStorage.removeItem(STORAGE_HISTORY_KEY);
    toggleSidebar(false);
    renderMessages();
  });

  applyConfigToUI();
  renderMessages();
})();
