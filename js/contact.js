/* contact.js — sets the commission contact links */
const CONTACT = (() => {
  const IG_URL = "https://www.instagram.com/_mm_art.1/";

  const init = () => {
    const ig = document.getElementById("ig");
    if (ig) ig.href = IG_URL;
    const note = document.getElementById("contact-note");
    if (note) {
      note.textContent = "Contact links are not set yet. Add the Instagram address at the top of js/contact.js.";
    }
  };

  return { init };
})();

document.addEventListener("DOMContentLoaded", () => CONTACT.init());
