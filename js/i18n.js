/* i18n — loads /home/user/Desktop/mmart_site/i18n/<lang>.json and swaps [data-i18n] text */
const I18N = (() => {
  let strings = {};
  let current = "en";
  const allowed = ["en", "hy", "ru"];

  const prefer = () => {
    const stored = localStorage.getItem("mmart_lang");
    if (allowed.includes(stored)) return stored;
    const nav = (typeof navigator !== "undefined" && navigator.language) || "";
    const code = nav.split("-")[0];
    return allowed.includes(code) ? code : "en";
  };

  const load = async (lang) => {
    try {
      const res = await fetch(`i18n/${lang}.json`, { cache: "no-store" });
      if (!res.ok) throw new Error(`i18n ${lang} not found`);
      strings = await res.json();
      current = lang;
      localStorage.setItem("mmart_lang", lang);
      document.documentElement.lang = strings.lang || lang;
      document.documentElement.dir = strings.dir || "ltr";
      apply();
      return true;
    } catch (e) {
      console.warn("i18n load failed", e);
      return false;
    }
  };

  const apply = () => {
    // attribute-based: data-i18n="section.key" -> replace textContent
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = resolve(strings, key);
      if (val === undefined) return;
      if (el.tagName === "H1" && val.includes("\n")) {
        el.innerHTML = val.split("\n").map((p) => `<span>${p}</span><br>`).join("").replace(/<br>$/, "");
      } else {
        el.textContent = val;
      }
    });
    // raw HTML injection: data-i18n-raw="section.key"
    document.querySelectorAll("[data-i18n-raw]").forEach((el) => {
      const key = el.getAttribute("data-i18n-raw");
      const val = resolve(strings, key);
      if (val === undefined) return;
      el.innerHTML = val;
    });
    // update visible language label if present
    const lbl = document.querySelector("[data-lang-label]");
    if (lbl) lbl.textContent = current.toUpperCase();
  };

  const resolve = (obj, path) => {
    let cur = obj;
    for (const part of path.split(".")) {
      if (cur === undefined || cur === null) return undefined;
      cur = cur[part];
    }
    return cur;
  };

  const init = async () => {
    current = prefer();
    await load(current);
    // wire a language switcher if one exists in the page
    const switcher = document.querySelector("[data-lang-switch]");
    if (switcher) {
      switcher.addEventListener("click", (e) => {
        e.preventDefault();
        const next = allowed.find((l) => l !== current) || "en";
        load(next);
      });
    }
  };

  return { init, load, current: () => current, strings: () => strings };
})();

document.addEventListener("DOMContentLoaded", () => I18N.init());
