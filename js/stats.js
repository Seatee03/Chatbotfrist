(() => {
  const STORAGE_FEEDBACK_KEY = "it_chatbot_feedback_v1";
  const STORAGE_THEME_KEY = "it_chatbot_theme";
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const clearStatsBtn = document.getElementById("clearStatsBtn");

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

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadStats() {
    let list = [];
    try {
      const raw = localStorage.getItem(STORAGE_FEEDBACK_KEY);
      list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) list = [];
    } catch {
      list = [];
    }

    const total = list.length;
    const helpful = list.filter((i) => i.is_helpful).length;
    const notHelpful = total - helpful;
    const rate = total > 0 ? ((helpful / total) * 100).toFixed(1) : "0";

    document.getElementById("kpiTotal").textContent = total;
    document.getElementById("kpiHelpful").textContent = helpful;
    document.getElementById("kpiNotHelpful").textContent = notHelpful;
    document.getElementById("kpiRate").textContent = `${rate}%`;

    const tbody = document.getElementById("feedbackTableBody");
    if (total === 0) {
      tbody.innerHTML =
        '<tr><td colspan="3" style="text-align:center;color:var(--text-muted);">ยังไม่มีข้อมูลการประเมิน</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map(
        (row) => `
        <tr>
          <td style="white-space:nowrap;">${escapeHtml(row.created_at)}</td>
          <td>${escapeHtml(row.user_question)}</td>
          <td>${
            row.is_helpful
              ? '<span class="badge-ok">👍 ช่วยได้</span>'
              : '<span class="badge-no">👎 ยังแก้ไม่ได้</span>'
          }</td>
        </tr>
      `
      )
      .join("");
  }

  clearStatsBtn.addEventListener("click", () => {
    if (confirm("ต้องการล้างข้อมูลสถิติในอุปกรณ์นี้ทั้งหมดใช่หรือไม่?")) {
      localStorage.removeItem(STORAGE_FEEDBACK_KEY);
      loadStats();
    }
  });

  loadStats();
})();
