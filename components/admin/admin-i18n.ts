import type { Language } from "@/lib/translations"

/**
 * Admin panel strings. English and Armenian are complete; other site
 * languages fall back to English.
 */
const strings = {
  title: { en: "MMART Studio Admin", hy: "MMART Ստուդիայի կառավարում" },
  subtitle: { en: "Manage gallery sections and upload new works.", hy: "Կառավարեք պատկերասրահի բաժինները և վերբեռնեք նոր աշխատանքներ։" },
  logout: { en: "Logout", hy: "Դուրս գալ" },
  loading: { en: "Loading…", hy: "Բեռնվում է…" },
  gatePassword: { en: "Admin password", hy: "Ադմինի գաղտնաբառ" },
  gateEnter: { en: "Enter", hy: "Մուտք" },
  gateEntering: { en: "Entering…", hy: "Մուտքագրվում է…" },
  incorrectPassword: { en: "Incorrect password.", hy: "Սխալ գաղտնաբառ։" },
  nothingHappened: { en: "Something went wrong", hy: "Ինչ-որ բան սխալ գնաց" },

  uploadHead: { en: "Upload new work", hy: "Վերբեռնել նոր աշխատանք" },
  section: { en: "Section", hy: "Բաժին" },
  imagesLabel: { en: "Images (WebP, JPG, PNG)", hy: "Պատկերներ (WebP, JPG, PNG)" },
  dropHint: {
    en: "Drop images here or click to choose (several at once works)",
    hy: "Քաշեք պատկերները այստեղ կամ սեղմեք ընտրելու համար (կարելի է միանգամից մի քանիսը)",
  },
  captionEn: { en: "Caption (English)", hy: "Նկարագրություն (անգլերեն)" },
  captionHy: { en: "Caption (Հայերեն)", hy: "Նկարագրություն (հայերեն)" },
  captionRu: { en: "Caption (Russian)", hy: "Նկարագրություն (ռուսերեն)" },
  captionEnPlaceholder: { en: "e.g. 60x45 oil canvas — $200", hy: "օր.՝ 60x45 յուղաներկ կտավ — $200" },
  captionHyPlaceholder: { en: "Որոշակի հայերեն նկարագրություն", hy: "Որոշակի հայերեն նկարագրություն" },
  captionRuPlaceholder: { en: "Описание на русском", hy: "Նկարագրություն ռուսերեն" },
  uploadButton: { en: "Upload to section", hy: "Վերբեռնել բաժին" },
  uploadingEllipsis: { en: "Uploading…", hy: "Վերբեռնվում է…" },
  preparingEllipsis: { en: "Preparing…", hy: "Պատրաստվում է…" },
  queued: { en: "queued", hy: "հերթում" },
  preparing: { en: "preparing", hy: "պատրաստում" },
  failed: { en: "Upload failed", hy: "Վերբեռնումը ձախողվեց" },

  libraryHead: { en: "Image library", hy: "Պատկերների գրադարան" },
  search: { en: "Search file or caption…", hy: "Փնտրել ֆայլ կամ նկարագրություն…" },
  all: { en: "all", hy: "բոլորը" },
  newestFirst: { en: "Newest first", hy: "Նորերը սկզբում" },
  noMatches: { en: "No images match.", hy: "Ոչ մի պատկեր չի համապատասխանում։" },
  edit: { en: "Edit", hy: "Խմբագրել" },
  save: { en: "Save", hy: "Պահպանել" },
  cancel: { en: "Cancel", hy: "Չեղարկել" },
  moveUp: { en: "Move up", hy: "Տեղափոխել վերև" },
  moveDown: { en: "Move down", hy: "Տեղափոխել ներքև" },
  remove: { en: "Delete", hy: "Ջնջել" },
  confirmOne: { en: "Delete this image?", hy: "Ջնջե՞լ այս պատկերը։" },
  confirmMany: { en: "Delete {n} images?", hy: "Ջնջե՞լ {n} պատկեր։" },
  moved: { en: "moved", hy: "տեղափոխված" },
  showMore: { en: "Show more ({n} left)", hy: "Ցույց տալ ավելին (մնացել է {n})" },
  selectImage: { en: "Select {f}", hy: "Ընտրել {f}" },

  sectionMurals: { en: "Murals", hy: "Որմնանկարներ" },
  sectionCanvas: { en: "Canvas", hy: "Կտավներ" },
  sectionClothing: { en: "Clothing", hy: "Հագուստ" },
  sectionOther: { en: "Other", hy: "Այլ" },
} as const

export type AdminKey = keyof typeof strings

/** Admin strings in the site language (Armenian when the site is Armenian). */
export function adminT(lang: Language, key: AdminKey, vars: Record<string, string | number> = {}): string {
  const entry = strings[key] as { en: string; hy: string }
  let out: string = lang === "hy" ? entry.hy : entry.en
  for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v))
  return out
}

export const SECTION_KEYS: Record<string, AdminKey> = {
  murals: "sectionMurals",
  canvas: "sectionCanvas",
  clothing: "sectionClothing",
  other: "sectionOther",
}
