/* hero.js — fills hero images and process step images from data/images.json */
const HERO = (() => {
  const DATA_ROOT = "Images/";

  const put = (selector, img) => {
    const el = document.querySelector(selector);
    if (!el || !img) return;
    el.src = DATA_ROOT + img.file;
    el.alt = img.caption || img.file;
    el.width = img.w;
    el.height = img.h;
    el.classList.add("gallery-img");
    el.loading = "lazy";
    el.decoding = "async";
    const ratio = img.w / img.h;
    if (ratio < 0.86) el.classList.add("r45");
  };

  const init = async () => {
    let images;
    try {
      const res = await fetch("data/images.json", { cache: "no-store" });
      images = await res.json();
    } catch (e) {
      console.warn("hero load failed", e);
      return;
    }

    const portrait = (i) => i.w / i.h < 0.9;
    const murals = images.filter((i) => i.category === "murals" && portrait(i));
    murals.sort((a, b) => b.likes - a.likes);

    // hero left: top engagement tall mural
    put(".hero-img img", murals[0]);
    // hero right: second tall mural (overlapping small frame)
    put(".hero-img2 img", murals[1]);

    // process step images: square-ish for sketch, any tall other for paints
    const square = images.find((i) => i.w / i.h > 0.9 && i.w / i.h < 1.12);
    const flat = images.find((i) => i.category === "other" && portrait(i));
    put(".stepimg:nth-of-type(1) img", square);
    put(".stepimg:nth-of-type(2) img", flat);

    // about section: studio photo
    const studio = images.find((i) => i.category === "other" && portrait(i) && i.file !== (flat && flat.file));
    put(".about-img img", studio || flat);
  };

  return { init };
})();

document.addEventListener("DOMContentLoaded", () => HERO.init());
