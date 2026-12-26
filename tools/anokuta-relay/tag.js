// ANOKUTAの計測タグ（段階1）。ページに <script src="/tag.js" data-product="growth-plus" defer></script> を置く。
// 同意の前は何も保存しない。「同意する」を押した人だけ、自社ドメインの Cookie に匿名の ID を入れ、閲覧したページを自社サーバーに記録する。
// 外部のサービスには何も送らない。フッターなどに <a href="#" data-ma-consent>閲覧記録の設定</a> を置くと、同意を変えられる。
(() => {
  const me = document.currentScript;
  const product = me?.dataset.product || "";
  const base = (me?.src ? new URL(".", me.src) : new URL("/", location.href)).href; // 置いたフォルダ（HP の /anokuta/ に置いても使える）
  const getC = (k) =>
    document.cookie
      .split("; ")
      .find((c) => c.startsWith(k + "="))
      ?.split("=")[1] ?? null;
  const setC = (k, v, days) => {
    document.cookie = `${k}=${v}; path=/; SameSite=Lax${days ? `; max-age=${days * 86400}` : ""}`;
  };
  const delC = (k) => {
    document.cookie = `${k}=; path=/; max-age=0`;
  };
  const post = (u, b) =>
    fetch(base + u, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(b),
    }).then((r) => r.json());
  const ss = {
    get: (k) => {
      try {
        return JSON.parse(sessionStorage.getItem(k) || "[]");
      } catch {
        return [];
      }
    },
    set: (k, v) => {
      try {
        sessionStorage.setItem(k, JSON.stringify(v));
      } catch {}
    },
  };
  let cfg = {};
  // 同意: Cookie ma_consent = 答え.版（例 yes.2）。古い形（yes）は版1。設定の版が上がったら、もう一度たずねる
  const answer = () => {
    const c = getC("ma_consent");
    if (!c) return null;
    const [a, v] = c.split(".");
    return { a, v: Number(v) || 1 };
  };
  const agreed = () => {
    const x = answer();
    return !!x && x.a === "yes" && x.v >= (cfg.version || 1);
  };
  // ブラウザの「追跡しないで」（Global Privacy Control）。設定で尊重するときは、たずねず記録もしない
  const gpc = () => cfg.ui?.respect_gpc !== false && navigator.globalPrivacyControl === true;
  const stat = (action) =>
    post("api/consent-stat", { product, action, v: cfg.version || 1 }).catch(() => {});

  const css = `.ma-bar{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #ccc;padding:12px 16px;font:14px/1.6 system-ui,sans-serif;color:#1f2328;z-index:9999;box-shadow:0 -2px 8px rgba(0,0,0,.08)}
.ma-bar p{margin:0 0 8px}.ma-bar.ma-box-left,.ma-bar.ma-box-right{left:16px;right:auto;bottom:16px;max-width:380px;border:1px solid #ccc;border-radius:8px}.ma-bar.ma-box-right{left:auto;right:16px}.ma-now{font-size:12.5px;color:#555}.ma-bar .ma-btns{display:flex;gap:8px;flex-wrap:wrap}.ma-bar button,.ma-pop button,.ma-pop a.ma-go{flex:1 1 140px;max-width:220px;padding:8px 12px;font:inherit;border-radius:6px;cursor:pointer;border:1px solid #1d5c8f;background:#fff;color:#1d5c8f;text-align:center;text-decoration:none}
.ma-bar.ma-card{--ma-accent:#1d5c8f;left:24px;right:auto;bottom:24px;max-width:400px;border:0;border-radius:16px;padding:20px 22px 18px;background:#fff;box-shadow:0 14px 44px rgba(17,17,17,.18),0 2px 6px rgba(17,17,17,.06);font:13.5px/1.8 "Noto Sans JP","Hiragino Sans",system-ui,sans-serif;color:#333;animation:ma-up .5s cubic-bezier(.2,.8,.2,1) both}
.ma-card .ma-ttl{display:flex;align-items:center;gap:9px;margin:0 0 6px;font-weight:700;font-size:14.5px;letter-spacing:.04em;color:#111}.ma-card .ma-ttl::before{content:"";flex:0 0 8px;height:8px;border-radius:50%;background:var(--ma-accent)}
.ma-card p{margin:0;color:#4a4a4a}.ma-card a{color:#111;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}.ma-card .ma-now{margin-top:6px}
.ma-card .ma-btns{gap:10px;margin-top:14px;flex-wrap:nowrap}.ma-bar.ma-card button{flex:1 1 0;max-width:none;padding:11px 12px;border-radius:999px;font-weight:700;letter-spacing:.06em;border:1px solid #d9d9d9;background:#fff;color:#444;transition:background .2s,border-color .2s,transform .2s,box-shadow .2s}
.ma-bar.ma-card button[data-v=yes]{background:var(--ma-accent);border-color:var(--ma-accent);color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.12)}.ma-bar.ma-card button:hover{transform:translateY(-1px)}.ma-bar.ma-card button[data-v=no]:hover{border-color:#999;color:#111}
.ma-bar.ma-card button:focus-visible{outline:2px solid var(--ma-accent);outline-offset:2px}.ma-bar.ma-card.ma-out{opacity:0;transform:translateY(12px);transition:opacity .3s,transform .3s}
@keyframes ma-up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}@media (max-width:560px){.ma-bar.ma-card{left:12px;right:12px;bottom:12px;max-width:none;padding:16px 18px 14px}}@media (prefers-reduced-motion:reduce){.ma-bar.ma-card{animation:none}.ma-bar.ma-card.ma-out{transition:none}}
.ma-pop{position:fixed;right:16px;bottom:16px;max-width:320px;width:calc(100% - 32px);background:#fff;border:1px solid #ccc;border-radius:8px;padding:14px 16px;font:14px/1.6 system-ui,sans-serif;color:#1f2328;z-index:9998;box-shadow:0 4px 16px rgba(0,0,0,.12)}
.ma-pop.ma-left{right:auto;left:16px}.ma-pop.ma-center{right:auto;left:50%;bottom:auto;top:50%;transform:translate(-50%,-50%)}
.ma-pop h4{margin:0 0 4px;font-size:15px}.ma-pop p{margin:0 0 10px}.ma-pop .ma-btns{display:flex;gap:8px}.ma-pop a.ma-go{background:#1d5c8f;color:#fff}
.ma-img{display:block;width:calc(100% + 32px);margin:-14px -16px 10px;border-radius:8px 8px 0 0}.ma-pop.ma-dl{max-width:360px}.ma-form label{display:block;font-size:12.5px;color:#555;margin:6px 0 2px}.ma-form input{display:block;width:100%;box-sizing:border-box;padding:7px 9px;font:inherit;border:1px solid #bbb;border-radius:6px}.ma-hp{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important}.ma-note{font-size:11.5px;color:#666;margin:8px 0}.ma-err{color:#b91c1c;font-size:12.5px;margin:6px 0 0}.ma-pop button.ma-send{background:#1d5c8f;color:#fff}
.ma-slot{border:1px solid #d6e4ee;border-radius:8px;padding:14px 16px;background:#f5f9fc;font:14px/1.6 system-ui,sans-serif;color:#1f2328}.ma-slot strong{display:block;font-size:15px;margin-bottom:2px}.ma-slot p{margin:0 0 10px}.ma-slot a.ma-go{display:inline-block;padding:8px 16px;border-radius:6px;background:#1d5c8f;color:#fff;text-decoration:none}`;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  const el = (h) => {
    const d = document.createElement("div");
    d.innerHTML = h;
    return d.firstElementChild;
  };
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );

  function banner(again = false) {
    document.querySelector(".ma-bar")?.remove();
    if (!cfg.consent_text) return; // 設定が読めないときは出さない（空の帯を出さない）
    const ui = cfg.ui ?? {};
    // card: 角の丸いカードを左下に（少し遅れてふわっと出す・色は ui.accent）。2026-12-26 黒田さん「同意の出し方をもうちょっと洗練」
    const pos = ["box-left", "box-right", "card"].includes(ui.position) ? ` ma-${ui.position}` : "";
    const card = ui.position === "card";
    const now = answer();
    const b =
      el(`<div class="ma-bar${pos}" role="dialog" aria-label="閲覧記録の同意">${card ? `<p class="ma-ttl">${esc(ui.title || "閲覧記録についてのお願い")}</p>` : ""}<p>${esc(cfg.consent_text)} ${cfg.policy_url ? `<a href="${esc(cfg.policy_url)}">詳しく</a>` : ""}</p>
      ${again && now ? `<p class="ma-now">今の設定: ${now.a === "yes" && now.v >= (cfg.version || 1) ? "同意しています" : "同意していません"}</p>` : ""}
      <div class="ma-btns"><button data-v="yes">${esc(ui.yes_label || "同意する")}</button><button data-v="no">${esc(ui.no_label || "同意しない")}</button></div></div>`);
    stat(again ? "change" : "show");
    if (card && /^#[0-9a-f]{6}$/i.test(ui.accent || "")) b.style.setProperty("--ma-accent", ui.accent);
    b.addEventListener("click", (e) => {
      const v = e.target.dataset?.v;
      if (!v) return;
      choose(v);
      if (!card) return b.remove();
      b.classList.add("ma-out");
      setTimeout(() => b.remove(), 320);
    });
    if (card && !again) setTimeout(() => document.body.appendChild(b), Math.min(5000, Math.max(0, Number(ui.delay_ms ?? 1200))));
    else document.body.appendChild(b);
  }

  function choose(v) {
    const old = getC("ma_vid");
    setC("ma_consent", `${v}.${cfg.version || 1}`, cfg.cookie_days);
    stat(v);
    if (v === "yes") {
      if (!old)
        setC(
          "ma_vid",
          [...crypto.getRandomValues(new Uint8Array(12))]
            .map((x) => x.toString(16).padStart(2, "0"))
            .join(""),
          cfg.cookie_days,
        );
      track();
    } else {
      if (old) post("api/consent", { vid: old, consent: "no" });
      delC("ma_vid");
    }
  }

  // type: 'download' … 会社名・お名前・メールアドレスを入れると資料を受け取れる（その人の名前が分かり、営業スイートにも入る）
  function popup(p) {
    if (!p || document.querySelector(".ma-pop")) return;
    const safe = (u) => {
      try {
        const x = new URL(u, base);
        return /^https?:$/.test(x.protocol) ? x.href : "";
      } catch {
        return "";
      }
    };
    const img =
      p.image && safe(p.image) ? `<img class="ma-img" src="${esc(safe(p.image))}" alt="">` : "";
    const dl = p.type === "download";
    const body = dl
      ? `<form class="ma-form"><label>会社名<input name="company" required autocomplete="organization"></label><label>お名前<input name="name" required autocomplete="name"></label>
         <label>メールアドレス<input name="email" type="email" required autocomplete="email"></label><input name="website" tabindex="-1" autocomplete="off" class="ma-hp" aria-hidden="true">
         <p class="ma-note">資料のご案内のため、ご入力いただいた内容を使います。${cfg.policy_url ? `<a href="${esc(safe(cfg.policy_url))}" target="_blank">取り扱いについて</a>` : ""}</p>
         <div class="ma-btns"><button type="submit" class="ma-send">${esc(p.link_label || "資料を受け取る")}</button><button type="button" class="ma-close">閉じる</button></div><p class="ma-err" role="alert"></p></form>`
      : `<div class="ma-btns"><a class="ma-go" href="${esc(safe(p.link))}">${esc(p.link_label)}</a><button class="ma-close">閉じる</button></div>`;
    const box = el(
      `<div class="ma-pop ma-${esc(p.position || "right")}${dl ? " ma-dl" : ""}" role="dialog" aria-label="${esc(p.title)}">${img}<h4>${esc(p.title)}</h4><p>${esc(p.text)}</p>${body}</div>`,
    );
    const ev = (action) =>
      post("api/popup-event", { product, id: p.id, variant: p.variant, action }).catch(() => {});
    box.querySelector(".ma-close").onclick = () => {
      ev("close");
      box.remove();
    };
    box.querySelector("a.ma-go")?.addEventListener("click", () => ev("click"));
    const form = box.querySelector("form.ma-form");
    if (form)
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(form));
        const btn = form.querySelector(".ma-send");
        btn.disabled = true;
        try {
          const r = await fetch(base + "api/leads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              product,
              kind: "資料請求",
              company: f.company,
              name: f.name,
              email: f.email,
              website: f.website,
              vid: window.MA?.vid(),
              entry: "popup",
              via: "popup",
              popup: p.id,
              variant: p.variant,
            }),
          });
          const j = await r.json();
          if (!r.ok) {
            form.querySelector(".ma-err").textContent = (j.errors ?? ["送れませんでした"]).join(
              "・",
            );
            btn.disabled = false;
            return;
          }
          // / で始まる資料は、このページと同じサイトの資料
          const href = j.download
            ? j.download.startsWith("/") && !j.download.startsWith("//")
              ? new URL(j.download, location.href).href
              : safe(j.download)
            : "";
          box.replaceChildren(
            el(`<div><h4>ありがとうございます</h4><p>${href ? "下のボタンから資料をご覧いただけます。" : ""}同じ内容をメールでもお送りしました。</p>
          <div class="ma-btns">${href ? `<a class="ma-go" href="${esc(href)}" target="_blank" rel="noopener">資料を開く</a>` : ""}<button class="ma-close">閉じる</button></div></div>`),
          );
          box.querySelector(".ma-close").onclick = () => box.remove();
        } catch {
          form.querySelector(".ma-err").textContent =
            "送れませんでした。時間をおいてお試しください";
          btn.disabled = false;
        }
      });
    // delay_sec: 開いてから少し待って出す（読みはじめをじゃましない）
    // trigger: time（○秒後）・scroll（○%読んだら）・exit（ページを離れようとしたら。指で操作する画面では、半分読んで上へ戻したとき）
    const put = () => {
      if (!document.querySelector(".ma-pop")) document.body.appendChild(box);
    };
    const wait = Math.min(60, Math.max(0, Number(p.delay_sec) || 0)) * 1000;
    const read = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      return h <= 0 ? 100 : (scrollY / h) * 100;
    };
    if (p.trigger === "scroll") {
      const need = Math.min(100, Math.max(10, Number(p.scroll_pct) || 50));
      const on = () => {
        if (read() >= need) {
          removeEventListener("scroll", on);
          setTimeout(put, wait);
        }
      };
      addEventListener("scroll", on, { passive: true });
      on();
    } else if (p.trigger === "exit") {
      const touch = matchMedia("(pointer: coarse)").matches;
      let deep = 0;
      const out = (e) => {
        if (!e.relatedTarget && e.clientY <= 0) {
          document.removeEventListener("mouseout", out);
          put();
        }
      };
      const up = () => {
        const r = read();
        deep = Math.max(deep, r);
        if (deep >= 50 && r < deep - 15) {
          removeEventListener("scroll", up);
          put();
        }
      };
      setTimeout(
        () => {
          if (touch) addEventListener("scroll", up, { passive: true });
          else document.addEventListener("mouseout", out);
        },
        Math.max(wait, 3000),
      );
    } else setTimeout(put, wait);
  }

  // 出し分け: <div data-ma-slot="名前"></div> に案内を入れる（文字はそのまま出し、HTML としては読まない）
  function slot(s) {
    document.querySelectorAll(`[data-ma-slot="${CSS.escape(s.slot)}"]`).forEach((box) => {
      const link = s.link ? new URL(s.link, base) : null;
      if (link && !/^https?:$/.test(link.protocol)) return;
      box.replaceChildren(
        el(
          `<div class="ma-slot">${s.title ? `<strong>${esc(s.title)}</strong>` : ""}${s.text ? `<p>${esc(s.text)}</p>` : ""}${link ? `<a class="ma-go" href="${esc(link.href)}">${esc(s.link_label)}</a>` : ""}</div>`,
        ),
      );
      box
        .querySelector("a.ma-go")
        ?.addEventListener("click", () =>
          post("api/slot-event", { product, id: s.id }).catch(() => {}),
        );
    });
  }

  async function track() {
    const vid = agreed() ? getC("ma_vid") : null;
    const shown = ss.get("ma_shown");
    // 同意した人だけ、ページの場所（ドメイン）と題名も送る。管理画面で「どのページを見たか」を URL で出すため
    const r = await post("api/track", {
      product,
      vid,
      path: location.pathname,
      shown,
      c: vid ? cid() : "",
      src: vid ? src() : null,
      origin: vid ? location.origin : "",
      title: vid ? document.title.slice(0, 120) : "",
    });
    if (r.popup) {
      ss.set("ma_shown", [...shown, r.popup.id]);
      popup(r.popup);
    }
    (r.slots ?? []).forEach(slot);
  }

  // メールのリンクから来たとき: ?ma_c=… をこのタブの間だけ覚える（同意した人の閲覧にだけ付けて送る）
  const cFromUrl = new URLSearchParams(location.search).get("ma_c");
  if (cFromUrl && /^[0-9a-f]{10}$/.test(cFromUrl)) {
    try {
      sessionStorage.setItem("ma_c", cFromUrl);
    } catch {}
    try {
      const u = new URL(location.href);
      u.searchParams.delete("ma_c");
      history.replaceState(null, "", u);
    } catch {}
  }
  const cid = () => {
    try {
      return sessionStorage.getItem("ma_c") || "";
    } catch {
      return "";
    }
  };
  // どこから来たか（流入元）: 外のサイトのドメイン名だけ・utm_source/medium/campaign・広告のクリック ID があったかどうか。
  // 読み込んだときにメモリに覚えるだけ（同意の前は保存しない）。同意した人の閲覧と一緒に送る。URL の全体や検索語は送らない
  const srcNow = (() => {
    const q = new URLSearchParams(location.search),
      utm = {},
      bare = (h) => String(h || "").replace(/^www\./, "");
    for (const k of ["source", "medium", "campaign"]) {
      const v = q.get("utm_" + k);
      if (v) utm[k] = v.slice(0, 60);
    }
    let ref = "";
    try {
      const h = bare(new URL(document.referrer).hostname);
      if (h && h !== bare(location.hostname)) ref = h;
    } catch {}
    const ad = ["gclid", "yclid", "msclkid", "ldtag_cl"].some((k) => q.has(k)) ? 1 : 0;
    return { ref, utm, ad };
  })();
  let srcSent = false;
  const src = () => {
    if (srcSent) return null;
    srcSent = true;
    let land = 1;
    try {
      land = sessionStorage.getItem("ma_land") ? 0 : 1;
      sessionStorage.setItem("ma_land", "1");
    } catch {}
    const has = srcNow.ref || Object.keys(srcNow.utm).length || srcNow.ad;
    return land || has ? { land, ...srcNow } : null;
  };

  // フォームから使う: 同意していれば ID、していなければ null
  window.MA = {
    vid: () => (agreed() ? getC("ma_vid") : null),
    settings: () => banner(true),
    // フォームを送ったあとに呼ぶ: 同意した人だけ、その訪問の番号とメール・名前をひも付ける（名前が分かった人になる）。メールは送らない
    identify: (x = {}) => {
      const vid = agreed() ? getC("ma_vid") : null;
      if (!vid || !x.email) return Promise.resolve(false);
      return post("api/identify", { product, vid, email: x.email, name: x.name, company: x.company, tel: x.tel, form: x.form, path: location.pathname }).then(() => true, () => false);
    },
  };

  // 滞在時間: 画面に出ていた間だけ数え、隠れたとき・離れるときに送る（同意した人だけ）
  let shownAt = document.visibilityState === "visible" ? Date.now() : 0,
    acc = 0;
  const flush = () => {
    if (shownAt) {
      acc += Date.now() - shownAt;
      shownAt = 0;
    }
    const vid = agreed() ? getC("ma_vid") : null;
    const sec = Math.round(acc / 1000);
    if (!vid || sec < 3) return;
    acc = 0;
    const body = JSON.stringify({ product, vid, path: location.pathname, sec });
    if (!(
      navigator.sendBeacon &&
      navigator.sendBeacon(base + "api/dwell", new Blob([body], { type: "application/json" }))
    ))
      post("api/dwell", JSON.parse(body)).catch(() => {});
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") shownAt = Date.now();
    else flush();
  });
  addEventListener("pagehide", flush);

  // 後から差し込まれて読み込みが終わった後に動いたときも始める（HP は表示が終わってから差し込む）
  const boot = async () => {
    cfg = await fetch(base + `api/tag-config?product=${encodeURIComponent(product)}`)
      .then((r) => r.json())
      .catch(() => ({}));
    document.querySelectorAll("[data-ma-consent]").forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        banner(true);
      }),
    );
    if (gpc()) {
      // 追跡しない設定のブラウザ: たずねない・記録しない（前の番号があれば消す）
      if (getC("ma_vid")) {
        post("api/consent", { vid: getC("ma_vid"), consent: "no" }).catch(() => {});
        delC("ma_vid");
      }
      if (!sessionStorage.getItem("ma_gpc")) {
        try {
          sessionStorage.setItem("ma_gpc", "1");
        } catch {}
        stat("gpc");
      }
    } else if (!answer() || (answer().a === "yes" && !agreed())) banner(); // まだ答えていない・同意した後に文が変わった
    track();
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", boot);
  else boot();
})();
