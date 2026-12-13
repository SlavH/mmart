/* api/images.js — Vercel Serverless Function.
   Returns the full image catalog from Vercel KV.
   Requires: @vercel/kv installed. */

import { kv } from "@vercel/kv";

const CATALOG_KEY = "mmart:catalog";

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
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

  if (req.method !== "GET") {
    json(res, 405, { ok: false, error: "Method not allowed" });
    return;
  }

  try {
    const raw = await kv.get(CATALOG_KEY);
    const catalog = raw ? JSON.parse(raw) : [];
    json(res, 200, catalog);
  } catch (e) {
    json(res, 500, { ok: false, error: e.message || "Failed to read catalog" });
  }
}
