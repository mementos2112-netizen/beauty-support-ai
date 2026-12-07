(function () {
  if (window.__BEAUTY_SUPPORT_AI_LOADED__) return;
  window.__BEAUTY_SUPPORT_AI_LOADED__ = true;

  var script = document.currentScript;
  var scriptOrigin = script && script.src ? new URL(script.src, window.location.href).origin : window.location.origin;
  var baseUrl = (script && script.getAttribute("data-api-base")) || scriptOrigin;
  var storeId = (script && script.getAttribute("data-store-id")) || "";
  var storeName = (script && script.getAttribute("data-store-name")) || "Beauty Support AI";
  var accentAttr = (script && script.getAttribute("data-accent")) || "";
  var accent = /^#[0-9a-f]{6}$/i.test(accentAttr) ? accentAttr : "#b85d79";

  var params = new URLSearchParams();
  if (storeId) params.set("store", storeId);
  params.set("name", storeName);
  params.set("accent", accent);
  var embedUrl = baseUrl.replace(/\/$/, "") + "/embed?" + params.toString();

  var style = document.createElement("style");
  style.textContent =
    "#bsai-btn{position:fixed;bottom:20px;right:20px;z-index:2147483646;background:" + accent +
    ";color:#fff;border:none;border-radius:999px;padding:12px 18px;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 25px rgba(0,0,0,.18)}" +
    "#bsai-btn:focus-visible{outline:3px solid #111;outline-offset:2px}" +
    "#bsai-frame{display:none;position:fixed;bottom:76px;right:20px;z-index:2147483647;width:370px;height:560px;max-width:calc(100vw - 32px);max-height:calc(100vh - 100px);border:1px solid #e5e7eb;border-radius:16px;background:#fff;box-shadow:0 20px 45px rgba(0,0,0,.22)}" +
    "#bsai-frame.open{display:block}";
  document.head.appendChild(style);

  var btn = document.createElement("button");
  btn.id = "bsai-btn";
  btn.type = "button";
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "bsai-frame");
  btn.textContent = "Chat with " + storeName;

  var frame = null;
  btn.addEventListener("click", function () {
    if (!frame) {
      frame = document.createElement("iframe");
      frame.id = "bsai-frame";
      frame.title = storeName + " support chat";
      frame.src = embedUrl;
      frame.setAttribute("allow", "clipboard-write");
      document.body.appendChild(frame);
    }
    var open = frame.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Close chat" : "Chat with " + storeName;
  });

  document.body.appendChild(btn);
})();
