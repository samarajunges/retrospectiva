/* =========================================================
   RODA DA VIDA — interativa, em SVG.
   Área sem resposta fica vazia (não conta como zero).
   Nenhuma nota é classificada ou interpretada.
   ========================================================= */
window.RT = window.RT || {};
(function () {
  const h = RT.h;
  const NS = 'http://www.w3.org/2000/svg';
  const s = (tag, attrs, pai) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.append(e); return e; };
  // tons da família terracota/pêssego [CALCULADO a partir das cores oficiais]
  const TONS = ['#A74F04', '#C27A3F', '#B9622A', '#D19A6C', '#A74F04', '#C27A3F', '#B9622A', '#D19A6C', '#A74F04', '#C27A3F', '#B9622A', '#D19A6C'];
  RT.corArea = (i) => TONS[i % TONS.length];

  function setor(cx, cy, r0, r1, a0, a1) {
    const p = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const g = a1 - a0 > Math.PI ? 1 : 0;
    const [x0, y0] = p(r1, a0), [x1, y1] = p(r1, a1);
    if (r0 <= 0) return `M${cx},${cy} L${x0},${y0} A${r1},${r1} 0 ${g} 1 ${x1},${y1} Z`;
    const [x2, y2] = p(r0, a1), [x3, y3] = p(r0, a0);
    return `M${x3},${y3} L${x0},${y0} A${r1},${r1} 0 ${g} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${g} 0 ${x3},${y3} Z`;
  }

  // desenha a roda (usada na tela, no resumo e no PDF)
  RT.desenharRoda = function (areas, opts) {
    opts = opts || {};
    const R = 220, passo = R / 10, n = Math.max(areas.length, 1);
    const svg = s('svg', { viewBox: '-300 -300 600 600', class: 'roda-svg', role: 'img', 'aria-label': 'Roda da Vida' });
    s('circle', { cx: 0, cy: 0, r: R, fill: '#FBFAF6', stroke: 'rgba(89,97,70,.25)', 'stroke-width': 1 }, svg);
    for (let k = 1; k < 10; k++) s('circle', { cx: 0, cy: 0, r: k * passo, fill: 'none', stroke: 'rgba(89,97,70,.11)', 'stroke-width': 1 }, svg);
    const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const gPreench = s('g', {}, svg);
    areas.forEach((a, i) => {
      const a0 = ang(i), a1 = ang(i + 1);
      if (a.nota != null && a.nota > 0) s('path', { d: setor(0, 0, 0, a.nota * passo, a0 + 0.004, a1 - 0.004), fill: RT.corArea(i), 'fill-opacity': i % 2 ? 0.78 : 0.92 }, gPreench);
      const l = s('line', { x1: 0, y1: 0, x2: R * Math.cos(a0), y2: R * Math.sin(a0), stroke: 'rgba(89,97,70,.22)', 'stroke-width': 1 }, svg);
      // número da área do lado de fora
      const am = (a0 + a1) / 2, rx = (R + 30) * Math.cos(am), ry = (R + 30) * Math.sin(am);
      s('circle', { cx: rx, cy: ry, r: 15, fill: a.nota == null ? '#F4F3ED' : '#596146', stroke: '#596146', 'stroke-width': 1 }, svg);
      const t = s('text', { x: rx, y: ry + 4.5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 600, fill: a.nota == null ? '#596146' : '#F4F3ED' }, svg); t.textContent = String(i + 1);
      // nota escrita perto do preenchimento
      if (a.nota != null) {
        const rn = Math.max(a.nota * passo - 14, 14), tx = rn * Math.cos(am), ty = rn * Math.sin(am);
        const tn = s('text', { x: tx, y: ty + 4.5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: a.nota >= 2 ? '#F4F3ED' : '#596146' }, svg); tn.textContent = String(a.nota);
      }
      if (opts.interativa) {
        const alvo = s('path', { d: setor(0, 0, 0, R, a0, a1), fill: 'transparent', class: 'setor', 'data-i': i }, svg);
        const tt = s('title', {}, alvo); tt.textContent = `${i + 1}. ${a.nome || 'Área'}: toque na altura da nota`;
      }
      void l;
    });
    if (opts.interativa) {
      svg.addEventListener('click', (e) => {
        const alvo = e.target.closest('.setor'); if (!alvo) return;
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        const nota = Math.max(1, Math.min(10, Math.ceil(Math.hypot(p.x, p.y) / passo)));
        opts.aoEscolher(+alvo.dataset.i, nota);
      });
    }
    return svg;
  };

  RT.telas.roda = function (t) {
    const roda = RT.estado.roda;
    const caixaRoda = h('div');
    const lista = h('div', { class: 'areas-lista' });
    const redesenharRoda = () => { caixaRoda.innerHTML = ''; caixaRoda.append(RT.desenharRoda(roda.areas, { interativa: true, aoEscolher: (i, nota) => { roda.areas[i].nota = nota; RT.alterou(); tudo(); } })); };
    const desenharLista = () => {
      lista.innerHTML = '';
      roda.areas.forEach((a, i) => {
        const valor = h('span', { class: 'valor-nota' + (a.nota == null ? ' vazio-n' : '') }, a.nota == null ? 'sem nota' : a.nota + '/10');
        const nome = h('input', { class: 'nome-area', type: 'text', value: a.nome, maxlength: 48, 'aria-label': `Nome da área ${i + 1}`, placeholder: 'Nome da área' });
        nome.addEventListener('input', () => { a.nome = nome.value; RT.alterou(); });
        const esc = h('div', { class: 'escala mini', role: 'radiogroup', 'aria-label': `Nota para ${a.nome}` });
        for (let k = 0; k <= 10; k++) esc.append(h('button', { type: 'button', role: 'radio', class: a.nota === k ? 'marcado' : '', 'aria-checked': String(a.nota === k), 'aria-label': `${k}`, onClick: () => { a.nota = a.nota === k ? null : k; RT.alterou(); tudo(); } }, String(k)));
        lista.append(h('div', { class: 'area-linha' },
          h('div', { class: 'topo-area' }, h('span', { class: 'n' }, String(i + 1)), nome, valor),
          esc,
          h('div', { class: 'acoes-area' },
            a.nota != null ? h('button', { type: 'button', class: 'bt-texto', onClick: () => { a.nota = null; RT.alterou(); tudo(); } }, 'limpar nota') : null,
            h('button', { type: 'button', class: 'bt-texto', onClick: async () => {
              const ok = await RT.janela({ titulo: 'Excluir esta área?', corpo: h('p', {}, `“${a.nome || 'Área sem nome'}” sairá da sua roda${a.nota != null ? ', junto com a nota' : ''}.`), botoes: [{ texto: 'Manter', valor: false }, { texto: 'Excluir', valor: true, classe: 'bt-primario' }] });
              if (!ok) return;
              roda.areas.splice(i, 1); roda.prioritarias = roda.prioritarias.filter((x) => x !== a.id); RT.alterou(); tudo();
            } }, 'excluir área'))));
      });
    };
    const tudo = () => { redesenharRoda(); desenharLista(); };
    tudo();
    const add = h('button', { type: 'button', class: 'bt-adicionar', style: { color: 'var(--musgo)' }, onClick: () => {
      roda.areas.push({ id: 'a' + RT.id(), nome: '', nota: null }); RT.alterou(); tudo();
      requestAnimationFrame(() => { const ins = lista.querySelectorAll('input.nome-area'); ins[ins.length - 1].focus(); });
    } }, RT.icone('mais'), 'Acrescentar área');
    return RT.cena(t, [
      h('p', { class: 'dica' }, 'Toque na roda, na altura da nota, ou use os números. Renomeie, acrescente ou exclua áreas para que a roda faça sentido para você. Áreas sem nota ficam em branco: não contam como zero.'),
      h('div', { class: 'roda-grade' }, h('div', {}, caixaRoda), h('div', { class: 'cartao', style: { display: 'flex', flexDirection: 'column' } }, lista, add))
    ], { largo: true });
  };
})();
