/* =========================================================
   NÚCLEO — estado das respostas, armazenamento e utilidades.
   Privacidade: tudo acontece neste navegador. Não há envio de
   dados, rastreamento nem serviços externos.
   - Sessão temporária: as respostas ficam só na memória desta
     aba e somem ao fechá-la.
   - Salvar neste dispositivo: as respostas ficam no
     armazenamento local do navegador (localStorage), SEM
     criptografia. Qualquer pessoa com acesso a este navegador
     e a este usuário do computador pode vê-las.
   ========================================================= */
window.RT = window.RT || {};
(function () {
  const CHAVE = 'retrospectiva-2026-casa.' + (window.RT_VERSAO || 'paciente') + '.v1'; // separado do app original
  const VERSAO = 2;

  function novoEstado() {
    return {
      versao: VERSAO,
      criadoEm: new Date().toISOString(),
      atualizadoEm: null,
      nome: '',
      posicao: 0,
      r: {},
      valores: { selecionados: [], personalizados: [], prioritarios: [] },
      roda: { areas: RT.areasBase.map((nome, i) => ({ id: 'a' + (i + 1), nome, nota: null })), prioritarias: [] },
      cartoes: { levar: [''], deixar: [''], repetir: [''], transformar: [''] },
      antesAgora: [],
      rotina: {},
      metas: [],
      carta: ''
    };
  }

  RT.modo = null; // 'temporario' | 'local'
  RT.estado = novoEstado();

  function disponivel() {
    try { const k = '__rt_teste'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch (e) { return false; }
  }
  RT.armazenamentoDisponivel = disponivel();

  RT.temSalvo = function () {
    if (!RT.armazenamentoDisponivel) return null;
    try { const t = localStorage.getItem(CHAVE); if (!t) return null; const d = JSON.parse(t); return d && d.estado ? d : null; } catch (e) { return null; }
  };

  function mesclar(base, dado) {
    // garante campos novos em dados antigos
    const e = novoEstado();
    const d = Object.assign(e, dado || {});
    d.valores = Object.assign(novoEstado().valores, d.valores || {});
    d.roda = d.roda && Array.isArray(d.roda.areas) ? d.roda : novoEstado().roda;
    if (!Array.isArray(d.roda.prioritarias)) d.roda.prioritarias = [];
    d.cartoes = Object.assign(novoEstado().cartoes, d.cartoes || {});
    ['antesAgora', 'metas'].forEach((k) => { if (!Array.isArray(d[k])) d[k] = []; });
    if (typeof d.r !== 'object' || !d.r) d.r = {};
    if (typeof d.rotina !== 'object' || !d.rotina) d.rotina = {};
    return d;
  }

  RT.carregarSalvo = function () {
    const d = RT.temSalvo(); if (!d) return false;
    RT.estado = mesclar(null, d.estado); RT.modo = 'local'; return true;
  };
  RT.iniciarNovo = function (modo) { RT.estado = novoEstado(); RT.modo = modo; if (modo === 'local') RT.salvarAgora(); };
  RT.definirModo = function (modo) {
    RT.modo = modo;
    if (modo === 'local') RT.salvarAgora();
    else { try { localStorage.removeItem(CHAVE); } catch (e) {} }
    RT.avisarSalvo();
  };

  let timer = null;
  RT.alterou = function () {
    RT.estado.atualizadoEm = new Date().toISOString();
    if (RT.modo !== 'local') { RT.avisarSalvo('temporario'); return; }
    RT.avisarSalvo('salvando');
    clearTimeout(timer); timer = setTimeout(RT.salvarAgora, 450);
  };
  RT.salvarAgora = function () {
    if (RT.modo !== 'local' || !RT.armazenamentoDisponivel) return;
    try {
      localStorage.setItem(CHAVE, JSON.stringify({ app: 'retrospectiva-2026', estado: RT.estado }));
      RT.avisarSalvo('salvo');
    } catch (e) {
      RT.avisarSalvo('erro');
    }
  };
  RT.apagarTudo = function () {
    try { localStorage.removeItem(CHAVE); localStorage.removeItem('retrospectiva-2026.respostas.v1'); } catch (e) {}
    RT.estado = novoEstado();
  };
  RT.avisarSalvo = function (st) {
    const el = document.getElementById('estadoSalvo'); if (!el) return;
    st = st || (RT.modo === 'local' ? 'salvo' : 'temporario');
    el.textContent = { salvo: 'Salvo neste dispositivo', salvando: 'Salvando…', temporario: 'Sessão temporária: nada é salvo', erro: 'Não foi possível salvar' }[st] || '';
  };

  // Arquivo de respostas (para guardar ou retomar em outro momento)
  RT.arquivoRespostas = function () {
    const blob = new Blob([JSON.stringify({ app: 'retrospectiva-2026', versao: VERSAO, origem: RT.versao, exportadoEm: new Date().toISOString(), estado: RT.estado }, null, 2)], { type: 'application/json' });
    const d = new Date(), dia = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const quem = (RT.estado.nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    return { blob, nome: `retrospectiva-2026${quem ? '_' + quem : ''}_${dia}.json` };
  };
  RT.baixarArquivo = function () {
    const { blob, nome } = RT.arquivoRespostas();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  RT.lerArquivo = function (arquivo) {
    return arquivo.text().then((t) => {
      const d = JSON.parse(t);
      if (!d || d.app !== 'retrospectiva-2026' || !d.estado) throw new Error('Este arquivo não parece ser uma retrospectiva salva por esta ferramenta.');
      RT.estado = mesclar(null, d.estado);
    });
  };

  // ---------- utilidades de interface ----------
  RT.h = function h(tag, attrs, ...filhos) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    filhos.flat(Infinity).forEach((f) => { if (f == null || f === false) return; el.append(f.nodeType ? f : document.createTextNode(String(f))); });
    return el;
  };
  const SVG = {
    seta: '<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    voltar: '<path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    fechar: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    mais: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    check: '<path d="M5 12.5l4.2 4L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    pdf: '<path d="M7 3h7l5 5v13H7z M14 3v5h5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 13h6M10 17h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    lixo: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    lapis: '<path d="M4 20l4-1 11-11-3-3L5 16z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'
  };
  RT.icone = function (nome) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = SVG[nome] || ''; return s; };

  // textarea que cresce com a escrita
  RT.autoajuste = function (ta) {
    const ajustar = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; };
    ta.addEventListener('input', ajustar);
    requestAnimationFrame(ajustar);
    ta._ajustar = ajustar;
    return ta;
  };
  RT.areaTexto = function (valor, aoMudar, attrs) {
    const ta = RT.h('textarea', Object.assign({ class: 'escrita', rows: 2, placeholder: 'Escreva aqui, no seu tempo…' }, attrs || {}));
    ta.value = valor || '';
    ta.addEventListener('input', () => { aoMudar(ta.value); RT.alterou(); });
    return RT.autoajuste(ta);
  };
  RT.campoCurto = function (valor, aoMudar, attrs) {
    const i = RT.h('input', Object.assign({ class: 'escrita', type: 'text' }, attrs || {}));
    i.value = valor || '';
    i.addEventListener('input', () => { aoMudar(i.value); RT.alterou(); });
    return i;
  };
  RT.id = () => Math.random().toString(36).slice(2, 9);
  RT.temTexto = (v) => typeof v === 'string' ? v.trim().length > 0 : Array.isArray(v) ? v.some(RT.temTexto) : v && typeof v === 'object' ? Object.values(v).some(RT.temTexto) : typeof v === 'number';

  RT.aviso = function (txt) {
    let t = document.getElementById('toast');
    if (!t) { t = RT.h('div', { id: 'toast', class: 'aviso-toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); }
    t.textContent = txt; t.classList.add('visivel');
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('visivel'), 2600);
  };

  // diálogo simples (confirmação / informação)
  RT.janela = function ({ titulo, corpo, botoes }) {
    return new Promise((ok) => {
      const d = RT.h('dialog', { class: 'janela' });
      const c = RT.h('div', { class: 'corpo' }, RT.h('h2', {}, titulo), corpo);
      const b = RT.h('div', { class: 'botoes' });
      (botoes || [{ texto: 'Fechar', valor: true, classe: 'bt-primario' }]).forEach((bt) => b.append(RT.h('button', { class: 'bt ' + (bt.classe || 'bt-contorno'), onClick: () => { d.close(); ok(bt.valor); } }, bt.texto)));
      d.append(c, b);
      d.addEventListener('close', () => { d.remove(); ok(null); });
      document.body.append(d); d.showModal();
    });
  };

  RT.dataPorExtenso = function (iso) {
    const d = iso ? new Date(iso) : new Date();
    return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  };
})();
