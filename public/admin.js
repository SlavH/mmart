/* admin.js — MMART Studio admin panel logic.
   Password gate, WebP 90% conversion, upload/delete via Vercel API. */

const ADMIN = (() => {
  let isLoggedIn = sessionStorage.getItem("mmart_admin") === "1";
  let currentLang = "en";
  let images = [];

  const els = {
    login: document.getElementById("admin-login"),
    dashboard: document.getElementById("admin-dashboard"),
    loginForm: document.getElementById("login-form"),
    adminPw: document.getElementById("admin-pw"),
    loginError: document.getElementById("login-error"),
    uploadForm: document.getElementById("upload-form"),
    uploadFile: document.getElementById("upload-file"),
    uploadSection: document.getElementById("upload-section"),
    captionEn: document.getElementById("caption-en"),
    captionHy: document.getElementById("caption-hy"),
    preview: document.getElementById("upload-preview"),
    previewImg: document.getElementById("preview-img"),
    uploadBtn: document.getElementById("upload-btn"),
    uploadStatus: document.getElementById("upload-status"),
    imageList: document.getElementById("image-list"),
    listStatus: document.getElementById("list-status"),
    langToggle: document.getElementById("lang-toggle"),
    logoutBtn: document.querySelector(".btn-logout"),
  };

  /* ---------- Language ---------- */
  const SECTION_LABELS = {
    en: { murals: "Murals", canvas: "Canvas", clothing: "Clothing", other: "Other" },
    hy: { murals: "Կirchev", canvas: "Կանվաս", clothing: "Հագուստ", other: "Այլ" },
  };

  function sectionLabel(sec) {
    return SECTION_LABELS[currentLang][sec] || sec;
  }

  /* ---------- Auth ---------- */
  async function login(password) {
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", password }),
    });
    const data = await res.json();
    if (data.ok) {
      isLoggedIn = true;
      sessionStorage.setItem("mmart_admin", "1");
      els.login.style.display = "none";
      els.dashboard.style.display = "block";
      loadImages();
    } else {
      els.loginError.style.display = "block";
    }
  }

  function logout() {
    isLoggedIn = false;
    sessionStorage.removeItem("mmart_admin");
    els.login.style.display = "block";
    els.dashboard.style.display = "none";
  }

  /* ---------- WebP conversion ---------- */
  function toWebP90(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            resolve(blob);
          },
          "image/webp",
          0.9
        );
      };
      img.onerror = reject;
      img.src = url;
    });
  }

  /* ---------- Upload ---------- */
  async function uploadImage(file, section, captionEn, captionHy) {
    const webp = await toWebP90(file);
    const formData = new FormData();
    formData.append("action", "upload");
    formData.append("section", section);
    formData.append("caption_en", captionEn || "");
    formData.append("caption_hy", captionHy || "");
    formData.append("image", webp, `${Date.now()}.webp`);

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    return res.json();
  }

  /* ---------- Delete ---------- */
  async function deleteImage(id) {
    const res = await fetch(`/api/upload?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    return res.json();
  }

  /* ---------- List ---------- */
  async function loadImages() {
    try {
      const res = await fetch("/api/images");
      images = await res.json();
      renderList();
    } catch (e) {
      els.listStatus.textContent = "Failed to load library.";
      console.error(e);
    }
  }

  function renderList() {
    if (!images || images.length === 0) {
      els.imageList.innerHTML = '<div class="empty">No images yet.</div>';
      els.listStatus.textContent = "";
      return;
    }

    const bySection = {};
    images.forEach((img) => {
      if (!bySection[img.category]) bySection[img.category] = [];
      bySection[img.category].push(img);
    });

    const sectionOrder = ["murals", "canvas", "clothing", "other"];
    let html = "";
    sectionOrder.forEach((sec) => {
      const items = bySection[sec] || [];
      if (items.length === 0) return;
      const label = sectionLabel(sec);
      html += `<h3 style="margin:24px 0 12px; color:var(--acc); font-size:16px; text-transform:uppercase; letter-spacing:0.16em;">${label}</h3>`;
      items.forEach((img) => {
        const cap = currentLang === "hy" ? (img.caption_hy || img.caption || "") : (img.caption || img.caption_hy || "");
        html += `
        <div class="list-item" data-id="${img.id}">
          <img src="${img.file}" alt="" loading="lazy">
          <div class="meta">
            <div>${escapeHtml(img.file)}</div>
            <div style="font-size:11px; margin-top:4px;">${escapeHtml(cap)}</div>
          </div>
          <div class="actions">
            <button class="btn-delete" data-id="${img.id}">Delete</button>
          </div>
        </div>`;
      });
    });
    els.imageList.innerHTML = html;
    els.listStatus.textContent = `${images.length} image(s) in library.`;

    els.imageList.querySelectorAll(".btn-delete").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        if (!confirm("Delete this image?")) return;
        try {
          await deleteImage(id);
          loadImages();
        } catch (e) {
          alert("Delete failed.");
        }
      });
    });
  }

  /* ---------- Helpers ---------- */
  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------- Event listeners ---------- */
  els.loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    login(els.adminPw.value);
  });

  els.logoutBtn.addEventListener("click", () => logout());

  els.langToggle.addEventListener("change", () => {
    currentLang = els.langToggle.checked ? "hy" : "en";
    renderList();
  });

  els.uploadFile.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    els.previewImg.src = url;
    els.preview.style.display = "block";
  });

  els.uploadForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!els.uploadFile.files[0]) {
      els.uploadStatus.textContent = "Please select an image.";
      return;
    }
    els.uploadBtn.disabled = true;
    els.uploadStatus.textContent = "Uploading…";
    try {
      const data = await uploadImage(
        els.uploadFile.files[0],
        els.uploadSection.value,
        els.captionEn.value,
        els.captionHy.value
      );
      if (data.ok) {
        els.uploadStatus.style.color = "#4ade80";
        els.uploadStatus.textContent = "Uploaded successfully.";
        els.uploadForm.reset();
        els.preview.style.display = "none";
        loadImages();
      } else {
        els.uploadStatus.style.color = "var(--acc)";
        els.uploadStatus.textContent = data.error || "Upload failed.";
      }
    } catch (err) {
      els.uploadStatus.style.color = "var(--acc)";
      els.uploadStatus.textContent = "Upload error.";
      console.error(err);
    } finally {
      els.uploadBtn.disabled = false;
    }
  });

  /* ---------- Init ---------- */
  function init() {
    if (isLoggedIn) {
      els.login.style.display = "none";
      els.dashboard.style.display = "block";
      loadImages();
    } else {
      els.login.style.display = "block";
      els.dashboard.style.display = "none";
    }
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", () => ADMIN.init());
