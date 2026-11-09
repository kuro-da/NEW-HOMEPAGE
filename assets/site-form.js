// 専用サイトのフォーム送信（採用・千与・Growth Lab・COMMUNIA・MBコンシェル・メディコス）。2026-11-05
// <form data-site-form="サイト名" action="…/form.php" [data-thanks="完了ページ"]> に付ける。送信は fetch（form.php が受け取ってメールする）
// 必須チェック: required / aria-required="true" の項目と、同意のチェックボックス（acceptance-* / privacy-consent / agree）
(() => {
  const isConsent = (el) => el.type === 'checkbox' && /acceptance|privacy|consent|agree/i.test(el.name);
  const labelOf = (form, el) => {
    // ラジオ・チェックボックスの項目名は、枠の見出し（legend）か、まとまりの前の見出し
    const lg = (el.type === 'radio' || (el.type === 'checkbox' && !isConsent(el))) && (el.closest('fieldset')?.querySelector('legend') || el.closest('.fg,.field,dd,div')?.querySelector('legend,.label,.fg-l,dt,p'));
    if (lg) return lg.textContent.replace(/\s+/g, ' ').replace(/必須|任意|\*|\(.*?\)|（.*?）/g, '').trim().slice(0, 40);
    const byFor = el.id && form.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    // 見出しのない数の欄（千与の人数など）は、入力欄の案内文を項目名にする
    if (el.type === 'number' && el.placeholder && !el.closest('label')) return el.placeholder.slice(0, 40);
    const th = el.closest('td') && el.closest('tr')?.querySelector('th');
    const wrap = th || byFor || el.closest('label') ||el.closest('p,dd,.field,.fg,li')?.previousElementSibling || el.closest('p,div,dd');
    // 見出しの文字だけを取る（入力欄・選択肢の文字は除く）
    let wt = '';
    if (wrap) { const c = wrap.cloneNode(true); c.querySelectorAll('input,select,textarea,option,small,.required,.wpcf7-not-valid-tip').forEach((x) => x.remove()); wt = c.textContent; }
    const t = (wrap?.dataset.label || wt || el.getAttribute('aria-label') || el.name).replace(/\s+/g, ' ').replace(/必須|任意|\*/g, '').replace(/（\s*）|\(\s*\)/g, '').trim();
    return t.slice(0, 40) || el.name;
  };
  document.querySelectorAll('form[data-site-form]').forEach((form) => {
    form.removeAttribute('onsubmit');
    form.setAttribute('method', 'post');
    const ts = Date.now();
    // 迷惑送信のわな（人には見えない）
    const trap = document.createElement('input');
    Object.assign(trap, { type: 'text', name: 'website', tabIndex: -1, autocomplete: 'off' });
    trap.setAttribute('aria-hidden', 'true');
    trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
    form.appendChild(trap);
    const msg = document.createElement('p');
    msg.className = 'sf-msg';
    msg.setAttribute('role', 'status');
    msg.style.cssText = 'margin:16px 0 0;font-weight:700;line-height:1.8';
    (form.querySelector('[type=submit],button:not([type=button])')?.parentElement || form).appendChild(msg);
    const say = (t, ok) => { msg.textContent = t; msg.style.color = ok ? '#1a7f37' : '#DB1D16'; };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      // 必須チェック
      const need = [...form.querySelectorAll('[required],[aria-required="true"]')].filter((el) => el.name && !el.disabled);
      const groups = new Set();
      for (const el of need) {
        if (el.type === 'radio' || (el.type === 'checkbox' && !isConsent(el))) groups.add(el.name);
        else if (el.type === 'checkbox' ? !el.checked : !String(el.value).trim()) { say(`「${labelOf(form, el)}」を入力してください。`); el.focus(); return; }
      }
      for (const n of groups) if (!form.querySelector(`[name="${CSS.escape(n)}"]:checked`)) { say(`「${labelOf(form, form.querySelector(`[name="${CSS.escape(n)}"]`))}」を選んでください。`); return; }
      for (const el of form.querySelectorAll('input[type=checkbox]')) if (isConsent(el) && !el.checked) { say('個人情報の取り扱いへの同意にチェックを入れてください。'); el.focus(); return; }
      const em = form.querySelector('input[type=email]');
      if (em && em.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value)) { say('メールアドレスの形をご確認ください。'); em.focus(); return; }

      const fd = new FormData(form);
      const labels = {};
      form.querySelectorAll('input[name],select[name],textarea[name]').forEach((el) => { if (!el.name.startsWith('_') && el.name !== 'website' && !(el.name in labels)) labels[el.name.replace(/\[\]$/, '')] = labelOf(form, el); });
      // 選んだラジオ・チェックボックスは、内部の値ではなく画面の文字で送る
      const picked = {};
      form.querySelectorAll('input[type=radio]:checked,input[type=checkbox]:checked').forEach((el) => {
        if (isConsent(el)) return;
        const t = (el.closest('label')?.textContent || el.value).replace(/\s+/g, ' ').trim();
        (picked[el.name] = picked[el.name] || []).push(t || el.value);
      });
      for (const [n, vs] of Object.entries(picked)) { fd.delete(n); vs.forEach((v) => fd.append(n, v)); }
      // 配列の項目（name="x[]"）は PHP がまとめて受け取る
      fd.set('_site', form.dataset.siteForm);
      fd.set('_ts', String(ts));
      fd.set('_page', location.href);
      fd.set('_labels', JSON.stringify(labels));
      const btn = form.querySelector('[type=submit],button:not([type=button])');
      if (btn) btn.disabled = true;
      say('送信しています…', true);
      try {
        const res = await fetch(form.getAttribute('action'), { method: 'POST', body: fd });
        const j = await res.json().catch(() => ({}));
        if (!res.ok || !j.ok) throw new Error();
        (window.dataLayer = window.dataLayer || []).push({ event: 'form_submit', form: form.dataset.siteForm, topic: fd.get('program') || fd.get('course') || fd.get('topic') || '', source: fd.get('utm_source') || '' });
        if (form.dataset.thanks) { location.href = form.dataset.thanks; return; }
        form.reset();
        say('送信しました。ありがとうございます。担当者から、営業日にご連絡します。確認のメールをお送りしました（メールアドレスをご入力の場合）。', true);
      } catch {
        say(`送信できませんでした。時間をおいてもう一度お試しいただくか、お電話（${form.dataset.tel || '055-268-2960'}）でご連絡ください。`);
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  });
})();
