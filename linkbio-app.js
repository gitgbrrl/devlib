(function () {
  'use strict';

  const PRESET_KEY = 'devlib_linkbio_presets';
  const FONT_MAP = {
    system: { family: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', href: null },
    dm: { family: '"DM Sans", ui-sans-serif, sans-serif', href: 'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,600;0,9..40,700&display=swap' },
    outfit: { family: '"Outfit", ui-sans-serif, sans-serif', href: 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&display=swap' },
    fraunces: { family: '"Fraunces", ui-serif, Georgia, serif', href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&display=swap' },
    grotesk: { family: '"Space Grotesk", ui-sans-serif, sans-serif', href: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&display=swap' }
  };

  function uid() {
    return 'L' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
  }

  function defaultState() {
    return {
      version: 1,
      profile: {
        pageTitle: 'Meus links',
        name: 'Seu nome',
        bio: 'Suas redes e projetos',
        avatar: '',
        logo: ''
      },
      links: [
        { id: uid(), label: 'Meu site', url: 'https://example.com', icon: '🔗' },
        { id: uid(), label: 'Instagram', url: 'https://instagram.com', icon: '📷' }
      ],
      theme: {
        bgType: 'solid',
        bgColor: '#f5f5f4',
        bgGradientFrom: '#fafaf9',
        bgGradientTo: '#e7e5e4',
        bgGradientAngle: 135,
        textColor: '#1c1917',
        btnBg: '#ffffff',
        btnText: '#1c1917',
        btnBorder: '#e7e5e4',
        accent: '#ea580c',
        fontKey: 'dm',
        titleSize: 1.45,
        linkSize: 0.95,
        maxWidth: 400,
        cardPadding: 24,
        avatarShape: 'circle',
        btnRadius: 12,
        btnStyle: 'filled',
        btnBorderWidth: 1,
        btnShadow: 'soft',
        glass: false,
        hoverEffect: 'lift',
        transitionMs: 200,
        pageAnim: 'fade',
        linkStagger: true,
        staggerMs: 70
      }
    };
  }

  let state = defaultState();
  let selectedPresetId = '';

  function normalizeUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '#';
    if (/^mailto:|^tel:|^sms:|^#/i.test(s)) return s;
    if (/^https?:\/\//i.test(s)) return s;
    return 'https://' + s;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .split('<').join('&lt;')
      .split('>').join('&gt;')
      .split('"').join('&quot;');
  }

  function buildBackgroundCSS(t) {
    if (t.bgType === 'gradient') {
      return `linear-gradient(${t.bgGradientAngle}deg, ${t.bgGradientFrom}, ${t.bgGradientTo})`;
    }
    return t.bgColor;
  }

  function btnShadowCSS(level) {
    if (level === 'soft') return '0 2px 10px rgba(0,0,0,.06)';
    if (level === 'strong') return '0 8px 28px rgba(0,0,0,.12)';
    return 'none';
  }

  /**
   * forExport: true = CSS para o HTML baixado (body + classes globais).
   * false = CSS só dentro do painel de pré-visualização (#previewRoot .lb-preview-surface),
   * para não alterar fonte/cores/fundo da página do editor.
   */
  function buildBioStyles(t, forExport) {
    const bg = buildBackgroundCSS(t);
    const font = FONT_MAP[t.fontKey] || FONT_MAP.system;
    const avatarRadius = t.avatarShape === 'circle' ? '50%' : '16px';
    let btnBg = t.btnBg;
    let btnColor = t.btnText;
    let btnBorder = t.btnBorder;
    if (t.btnStyle === 'ghost') {
      btnBg = 'transparent';
      btnBorder = 'transparent';
    } else if (t.btnStyle === 'outline') {
      btnBg = 'transparent';
    }
    const glass = t.glass
      ? 'backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);background:rgba(255,255,255,.55);'
      : '';

    const px = forExport ? null : '#previewRoot .lb-preview-surface';
    const B = (sel) => (forExport ? sel : px + ' ' + sel);
    const linkHov = B('.lb-link') + ':hover';

    let hover = '';
    if (t.hoverEffect === 'scale') {
      hover = `${linkHov}{transform:translateY(0) scale(1.02);}`;
    } else if (t.hoverEffect === 'lift') {
      hover = `${linkHov}{transform:translateY(-3px);box-shadow:0 12px 28px rgba(0,0,0,.12);}`;
    } else if (t.hoverEffect === 'glow') {
      hover = `${linkHov}{box-shadow:0 0 0 2px ${t.accent}, ${btnShadowCSS(t.btnShadow)};border-color:${t.accent};}`;
    } else {
      hover = `${linkHov}{border-color:${t.accent};}`;
    }

    const baseShadow = t.btnStyle === 'ghost' ? 'none' : btnShadowCSS(t.btnShadow);
    const pageAnim = t.pageAnim === 'fade'
      ? `@keyframes lbFade{from{opacity:0}to{opacity:1}}${B('.lb-page')}{animation:lbFade .55s ease-out both;}`
      : t.pageAnim === 'slide'
        ? `@keyframes lbSlide{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}${B('.lb-page')}{animation:lbSlide .5s ease-out both;}`
        : '';

    let stagger = '';
    if (t.linkStagger && state.links.length) {
      stagger = state.links.map((_, i) =>
        `${B('.lb-link')}:nth-child(${i + 1}){animation:lbLinkIn .45s ease-out ${i * t.staggerMs}ms both;}`
      ).join('');
      stagger += `@keyframes lbLinkIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`;
    }

    let resetAndRoot;
    if (forExport) {
      resetAndRoot =
        `*{box-sizing:border-box;margin:0;padding:0}` +
        `body{min-height:100vh;min-height:100dvh;margin:0;font-family:${font.family};color:${t.textColor};background:${bg};-webkit-font-smoothing:antialiased;padding:max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(24px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));}`;
    } else {
      resetAndRoot =
        `${px} *,${px} *::before,${px} *::after{box-sizing:border-box}` +
        `${px} h1,${px} p,${px} nav{margin:0}` +
        `${px}{margin:0;width:100%;flex:1 1 auto;min-height:100%;align-self:stretch;font-family:${font.family};color:${t.textColor};background:${bg};-webkit-font-smoothing:antialiased;padding:16px;box-sizing:border-box;isolation:isolate;}`;
    }

    const main =
      `${B('.lb-page')}{max-width:${t.maxWidth}px;margin:0 auto;padding:${t.cardPadding}px;}` +
      `${B('.lb-logo')}{display:block;max-height:52px;width:auto;margin:0 auto 14px;object-fit:contain}` +
      `${B('.lb-avatar-wrap')}{text-align:center;margin-bottom:14px}` +
      `${B('.lb-avatar')}{width:96px;height:96px;object-fit:cover;border-radius:${avatarRadius};border:2px solid ${t.btnBorder};display:inline-block;vertical-align:middle}` +
      `${B('.lb-name')}{text-align:center;font-weight:700;font-size:${t.titleSize}rem;line-height:1.2;margin-bottom:6px}` +
      `${B('.lb-bio')}{text-align:center;font-size:.9rem;opacity:.88;line-height:1.4;margin-bottom:22px;white-space:pre-wrap}` +
      `${B('.lb-links')}{display:flex;flex-direction:column;gap:12px}` +
      `${B('.lb-link')}{display:flex;align-items:center;gap:12px;padding:14px 18px;border-radius:${t.btnRadius}px;border:${t.btnBorderWidth}px solid ${t.btnStyle === 'ghost' ? 'transparent' : t.btnBorder};background:${btnBg};color:${btnColor};text-decoration:none;font-size:${t.linkSize}rem;font-weight:600;box-shadow:${baseShadow};transition:transform ${t.transitionMs}ms ease, box-shadow ${t.transitionMs}ms ease, border-color ${t.transitionMs}ms ease;${glass}}` +
      `${B('.lb-ico')}{flex-shrink:0;width:1.6em;text-align:center;font-size:1.15em;line-height:1}` +
      `${B('.lb-txt')}{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`;

    return (resetAndRoot + main + hover + pageAnim + stagger).replace(/\s+/g, ' ').trim();
  }

  function buildBioInnerHTML(s) {
    const p = s.profile;
    const logo = p.logo
      ? `<img class="lb-logo" src="${escapeHtml(p.logo)}" alt="">`
      : '';
    const avatar = p.avatar
      ? `<div class="lb-avatar-wrap"><img class="lb-avatar" src="${escapeHtml(p.avatar)}" alt=""></div>`
      : '';
    const name = escapeHtml(p.name || '');
    const bio = escapeHtml(p.bio || '');
    const linksHtml = s.links.map(l => {
      const href = normalizeUrl(l.url);
      const ic = escapeHtml(l.icon || '🔗');
      const lb = escapeHtml(l.label || 'Link');
      return `<a class="lb-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"><span class="lb-ico">${ic}</span><span class="lb-txt">${lb}</span></a>`;
    }).join('');
    return `
      <div class="lb-page">
        ${logo}
        ${avatar}
        <h1 class="lb-name">${name}</h1>
        <p class="lb-bio">${bio}</p>
        <nav class="lb-links" aria-label="Links">${linksHtml}</nav>
      </div>
    `;
  }

  function renderPreview() {
    const root = document.getElementById('previewRoot');
    if (!root) return;
    const t = state.theme;
    const styleEl = document.createElement('style');
    styleEl.textContent = buildBioStyles(t, false);
    root.innerHTML = '';
    root.appendChild(styleEl);
    const surface = document.createElement('div');
    surface.className = 'lb-preview-surface';
    surface.setAttribute('aria-hidden', 'true');
    const wrap = document.createElement('div');
    wrap.innerHTML = buildBioInnerHTML(state);
    if (wrap.firstElementChild) surface.appendChild(wrap.firstElementChild);
    root.appendChild(surface);
  }

  function buildExportDocument() {
    const t = state.theme;
    const font = FONT_MAP[t.fontKey] || FONT_MAP.system;
    const title = escapeHtml(state.profile.pageTitle || state.profile.name || 'Meus links');
    const fontLink = font.href
      ? `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="${escapeHtml(font.href)}">`
      : '';
    const css = buildBioStyles(t, true);
    const body = buildBioInnerHTML(state);
    const c = String.fromCharCode;
    const endStyle = c(60) + '/style' + c(62);
    const endHead = c(60) + '/head' + c(62);
    const openBody = c(60) + 'body' + c(62);
    const endBody = c(60) + '/body' + c(62);
    const endHtml = c(60) + '/html' + c(62);
    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
${fontLink}
<style>${css}${endStyle}
${endHead}
${openBody}
${body}
${endBody}
${endHtml}`;
  }

  function readFileDataUrl(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  function loadPresets() {
    try {
      const raw = localStorage.getItem(PRESET_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function savePresets(arr) {
    localStorage.setItem(PRESET_KEY, JSON.stringify(arr));
  }

  function syncPresetSelect() {
    const sel = document.getElementById('presetSelect');
    if (!sel) return;
    const list = loadPresets();
    sel.innerHTML = '<option value="">— Nenhuma —</option>';
    list.forEach(p => {
      const o = document.createElement('option');
      o.value = p.id;
      o.textContent = p.name;
      sel.appendChild(o);
    });
    sel.value = selectedPresetId;
  }

  function deepClone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function stateFromForm() {
    const t = state.theme;
    const p = state.profile;
    p.pageTitle = document.getElementById('fPageTitle').value.trim() || 'Meus links';
    p.name = document.getElementById('fName').value;
    p.bio = document.getElementById('fBio').value;
    t.bgType = document.getElementById('fBgType').value;
    t.bgColor = document.getElementById('fBgColor').value;
    t.bgGradientFrom = document.getElementById('fBgG1').value;
    t.bgGradientTo = document.getElementById('fBgG2').value;
    t.bgGradientAngle = Number(document.getElementById('fBgAngle').value) || 135;
    t.textColor = document.getElementById('fTextColor').value;
    t.accent = document.getElementById('fAccent').value;
    t.btnBg = document.getElementById('fBtnBg').value;
    t.btnText = document.getElementById('fBtnText').value;
    t.btnBorder = document.getElementById('fBtnBorder').value;
    t.fontKey = document.getElementById('fFont').value;
    t.titleSize = Number(document.getElementById('fTitleSize').value) || 1.45;
    t.linkSize = Number(document.getElementById('fLinkSize').value) || 0.95;
    t.maxWidth = Number(document.getElementById('fMaxW').value) || 400;
    t.cardPadding = Number(document.getElementById('fPad').value) || 24;
    t.avatarShape = document.getElementById('fAvatarShape').value;
    t.btnStyle = document.getElementById('fBtnStyle').value;
    t.btnRadius = Number(document.getElementById('fBtnRadius').value) || 12;
    const bw = Number(document.getElementById('fBorderW').value);
    t.btnBorderWidth = Number.isFinite(bw) ? Math.max(0, bw) : 1;
    t.btnShadow = document.getElementById('fBtnShadow').value;
    t.glass = document.getElementById('fGlass').checked;
    t.hoverEffect = document.getElementById('fHover').value;
    t.transitionMs = Number(document.getElementById('fTrans').value) || 200;
    t.pageAnim = document.getElementById('fPageAnim').value;
    t.linkStagger = document.getElementById('fStagger').checked;
    t.staggerMs = Number(document.getElementById('fStaggerMs').value) || 70;
  }

  function formFromState() {
    const p = state.profile;
    const t = state.theme;
    document.getElementById('fPageTitle').value = p.pageTitle;
    document.getElementById('fName').value = p.name;
    document.getElementById('fBio').value = p.bio;
    document.getElementById('fBgType').value = t.bgType;
    document.getElementById('fBgColor').value = t.bgColor;
    document.getElementById('fBgG1').value = t.bgGradientFrom;
    document.getElementById('fBgG2').value = t.bgGradientTo;
    document.getElementById('fBgAngle').value = t.bgGradientAngle;
    document.getElementById('fTextColor').value = t.textColor;
    document.getElementById('fAccent').value = t.accent;
    document.getElementById('fBtnBg').value = t.btnBg;
    document.getElementById('fBtnText').value = t.btnText;
    document.getElementById('fBtnBorder').value = t.btnBorder;
    document.getElementById('fFont').value = t.fontKey in FONT_MAP ? t.fontKey : 'system';
    document.getElementById('fTitleSize').value = t.titleSize;
    document.getElementById('fLinkSize').value = t.linkSize;
    document.getElementById('fMaxW').value = t.maxWidth;
    document.getElementById('fPad').value = t.cardPadding;
    document.getElementById('fAvatarShape').value = t.avatarShape;
    document.getElementById('fBtnStyle').value = t.btnStyle;
    document.getElementById('fBtnRadius').value = t.btnRadius;
    document.getElementById('fBorderW').value = t.btnBorderWidth;
    document.getElementById('fBtnShadow').value = t.btnShadow;
    document.getElementById('fGlass').checked = t.glass;
    document.getElementById('fHover').value = t.hoverEffect;
    document.getElementById('fTrans').value = t.transitionMs;
    document.getElementById('fPageAnim').value = t.pageAnim;
    document.getElementById('fStagger').checked = t.linkStagger;
    document.getElementById('fStaggerMs').value = t.staggerMs;
    toggleBgRows();
  }

  function toggleBgRows() {
    const g = document.getElementById('fBgType').value === 'gradient';
    document.getElementById('bgSolidRow').style.display = g ? 'none' : '';
    document.getElementById('bgGradRows').style.display = g ? '' : 'none';
  }

  function renderLinkEditors() {
    const c = document.getElementById('linksContainer');
    c.innerHTML = '';
    state.links.forEach((l, idx) => {
      const row = document.createElement('div');
      row.className = 'link-row';
      row.dataset.id = l.id;
      row.innerHTML = `
        <div class="link-row-head">
          <span>Link ${idx + 1}</span>
          <div class="icon-btns">
            <button type="button" class="btn" data-act="up" title="Subir" ${idx === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="btn" data-act="down" title="Descer" ${idx === state.links.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" class="btn btn-danger" data-act="del" title="Remover">✕</button>
          </div>
        </div>
        <div class="field"><label>Ícone (emoji)</label><input type="text" class="inp-icon" value="${escapeHtml(l.icon)}" maxlength="8" placeholder="🔗"></div>
        <div class="field"><label>Rótulo</label><input type="text" class="inp-label" value="${escapeHtml(l.label)}" placeholder="Texto do botão"></div>
        <div class="field"><label>URL</label><input type="text" class="inp-url" value="${escapeHtml(l.url)}" placeholder="https://…"></div>
      `;
      c.appendChild(row);
    });

    c.querySelectorAll('.link-row').forEach(row => {
      const id = row.dataset.id;
      row.querySelector('[data-act="up"]').onclick = () => moveLink(id, -1);
      row.querySelector('[data-act="down"]').onclick = () => moveLink(id, 1);
      row.querySelector('[data-act="del"]').onclick = () => removeLink(id);
      const previewOnly = () => { stateFromForm(); renderPreview(); };
      row.querySelector('.inp-icon').oninput = e => {
        const link = state.links.find(x => x.id === id);
        if (link) link.icon = e.target.value;
        previewOnly();
      };
      row.querySelector('.inp-label').oninput = e => {
        const link = state.links.find(x => x.id === id);
        if (link) link.label = e.target.value;
        previewOnly();
      };
      row.querySelector('.inp-url').oninput = e => {
        const link = state.links.find(x => x.id === id);
        if (link) link.url = e.target.value;
        previewOnly();
      };
    });
  }

  function moveLink(id, dir) {
    const i = state.links.findIndex(x => x.id === id);
    if (i < 0) return;
    const j = i + dir;
    if (j < 0 || j >= state.links.length) return;
    const tmp = state.links[i];
    state.links[i] = state.links[j];
    state.links[j] = tmp;
    refresh();
  }

  function removeLink(id) {
    state.links = state.links.filter(x => x.id !== id);
    refresh();
  }

  function refresh() {
    stateFromForm();
    renderLinkEditors();
    renderPreview();
  }

  function bindFormInputs() {
    const ids = [
      'fPageTitle', 'fName', 'fBio', 'fBgType', 'fBgColor', 'fBgG1', 'fBgG2', 'fBgAngle',
      'fTextColor', 'fAccent', 'fBtnBg', 'fBtnText', 'fBtnBorder', 'fFont',
      'fTitleSize', 'fLinkSize', 'fMaxW', 'fPad', 'fAvatarShape',
      'fBtnStyle', 'fBtnRadius', 'fBorderW', 'fBtnShadow', 'fGlass', 'fHover', 'fTrans',
      'fPageAnim', 'fStagger', 'fStaggerMs'
    ];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => refresh());
      el.addEventListener('change', () => refresh());
    });
    document.getElementById('fBgType').addEventListener('change', toggleBgRows);
  }

  document.getElementById('btnAddLink').onclick = () => {
    stateFromForm();
    state.links.push({ id: uid(), label: 'Novo link', url: '', icon: '🔗' });
    refresh();
  };

  document.getElementById('fLogo').onchange = async e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      state.profile.logo = await readFileDataUrl(f);
    } catch (_) {}
    e.target.value = '';
    refresh();
  };
  document.getElementById('btnClearLogo').onclick = () => {
    state.profile.logo = '';
    refresh();
  };
  document.getElementById('fAvatar').onchange = async e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      state.profile.avatar = await readFileDataUrl(f);
    } catch (_) {}
    e.target.value = '';
    refresh();
  };
  document.getElementById('btnClearAvatar').onclick = () => {
    state.profile.avatar = '';
    refresh();
  };

  document.getElementById('btnExport').onclick = () => {
    stateFromForm();
    const html = buildExportDocument();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'link-na-bio.html';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  document.getElementById('btnNewPreset').onclick = () => {
    stateFromForm();
    const name = prompt('Nome da nova predefinição:');
    if (!name || !name.trim()) return;
    const list = loadPresets();
    const id = 'p_' + Math.random().toString(36).slice(2, 12);
    list.push({
      id,
      name: name.trim(),
      createdAt: Date.now(),
      data: deepClone(state)
    });
    savePresets(list);
    selectedPresetId = id;
    syncPresetSelect();
    document.getElementById('presetSelect').value = id;
  };

  document.getElementById('btnSavePreset').onclick = () => {
    stateFromForm();
    const sel = document.getElementById('presetSelect').value;
    if (!sel) {
      const name = prompt('Nenhuma predefinição selecionada. Nome para salvar como nova:');
      if (!name || !name.trim()) return;
      const list = loadPresets();
      const id = 'p_' + Math.random().toString(36).slice(2, 12);
      list.push({ id, name: name.trim(), createdAt: Date.now(), data: deepClone(state) });
      savePresets(list);
      selectedPresetId = id;
      syncPresetSelect();
      document.getElementById('presetSelect').value = id;
      return;
    }
    const list = loadPresets();
    const p = list.find(x => x.id === sel);
    if (p) {
      p.data = deepClone(state);
      p.createdAt = Date.now();
      savePresets(list);
    }
  };

  document.getElementById('presetSelect').onchange = e => {
    selectedPresetId = e.target.value;
    if (!selectedPresetId) return;
    const list = loadPresets();
    const p = list.find(x => x.id === selectedPresetId);
    if (!p || !p.data) return;
    state = deepClone(p.data);
    if (!state.version) state.version = 1;
    if (!state.links) state.links = [];
    if (!state.profile) state.profile = defaultState().profile;
    if (!state.theme) state.theme = defaultState().theme;
    formFromState();
    renderLinkEditors();
    renderPreview();
  };

  document.getElementById('btnDelPreset').onclick = () => {
    const sel = document.getElementById('presetSelect').value;
    if (!sel) return;
    if (!confirm('Excluir esta predefinição?')) return;
    const list = loadPresets().filter(x => x.id !== sel);
    savePresets(list);
    selectedPresetId = '';
    syncPresetSelect();
  };

  formFromState();
  renderLinkEditors();
  renderPreview();
  bindFormInputs();
  syncPresetSelect();
})();
