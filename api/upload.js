/* api/upload.js — Vercel Serverless Function.
   Handles: login validation, image upload (WebP blob → Vercel Blob + KV metadata),
   image list, and image delete.
   Requires: @vercel/blob, @vercel/kv installed; ADMIN_PASSWORD env var set. */

import { put, del as blobDel } from "@vercel/blob";
import { kv } from "@vercel/kv";

const CATALOG_KEY = "mmart:catalog";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function json(res, status, body) {
  cors(res);
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  cors(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const { url } = req;
  const action = req.body && req.body.action;

  /* ---------- GET: list images ---------- */
  if (req.method === "GET" && !url.includes("/upload")) {
    try {
      const raw = await kv.get(CATALOG_KEY);
      const catalog = raw ? JSON.parse(raw) : [];
      json(res, 200, { ok: true, images: catalog });
    } catch (e) {
      json(res, 500, { ok: false, error: "Failed to read catalog" });
    }
    return;
  }

  /* ---------- POST ---------- */
  if (req.method === "POST") {
    try {
      /* --- Login --- */
      if (action === "login") {
        const { password } = req.body || {};
        if (!ADMIN_PASSWORD) {
          json(res, 500, { ok: false, error: "Admin password not configured" });
          return;
        }
        if (password === ADMIN_PASSWORD) {
          json(res, 200, { ok: true });
        } else {
          json(res, 401, { ok: false, error: "Incorrect password" });
        }
        return;
      }

      /* --- Upload --- */
      if (action === "upload") {
        if (!ADMIN_PASSWORD) {
          json(res, 500, { ok: false, error: "Admin password not configured" });
          return;
        }

        const { section, caption_en, caption_hy } = req.body || {};
        const file = req.body && req.body.image;

        if (!section || !file) {
          json(res, 400, { ok: false, error: "Missing section or image" });
          return;
        }

        // Store image in Vercel Blob
        const blob = await put(`mmart/${Date.now()}.webp`, file, {
          access: "public",
          contentType: "image/webp",
        });

        // Build catalog entry
        const entry = {
          id: blob.pathname,
          file: blob.url,
          category: section,
          caption: caption_en || "",
          caption_hy: caption_hy || "",
          date: new Date().toISOString().slice(0, 10),
          likes: 0,
          w: 0,
          h: 0,
        };

        // Append to catalog in KV
        const raw = await kv.get(CATALOG_KEY);
        const catalog = raw ? JSON.parse(raw) : [];
        catalog.push(entry);
        await kv.set(CATALOG_KEY, JSON.stringify(catalog));

        json(res, 200, { ok: true, entry });
        return;
      }

      json(res, 400, { ok: false, error: "Unknown action" });
    } catch (e) {
      json(res, 500, { ok: false, error: e.message || "Upload failed" });
    }
    return;
  }

  /* ---------- DELETE ---------- */
  if (req.method === "DELETE") {
    try {
      const id = new URL(url, "http://localhost").searchParams.get("id");
      if (!id) {
        json(res, 400, { ok: false, error: "Missing id" });
        return;
      }

      // Delete blob from storage
      try {
        await blobDel(id);
      } catch (e) {
        // blob may already be gone; continue to clean KV
      }

      // Remove from catalog in KV
      const raw = await kv.get(CATALOG_KEY);
      const catalog = raw ? JSON.parse(raw) : [];
      const filtered = catalog.filter((e) => e.id !== id);
      await kv.set(CATALOG_KEY, JSON.stringify(filtered));

      json(res, 200, { ok: true });
    } catch (e) {
      json(res, 500, { ok: false, error: e.message || "Delete failed" });
    }
    return;
  }

  json(res, 405, { ok: false, error: "Method not allowed" });
}
