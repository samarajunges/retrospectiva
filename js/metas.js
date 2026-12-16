/* =========================================================
   PLANO DE AÇÃO 2027 — painel de objetivos por área da vida.
   Ficha enxuta; cada objetivo pode ser dividido em etapas.
   Visualização: Onde estou hoje → Como vou caminhar → Onde desejo chegar.
   ========================================================= */
window.RT = window.RT || {};
(function () {
  const h = RT.h;
  const tem = RT.temTexto;
  let modoVista = 'cartoes';
  let editando = null;

  RT.nomeArea = function (meta) {
    if (!meta.area) return 'Sem área definida';
    const a = RT.estado.roda.areas.find((x) => x.id === meta.area);
    if (a) return a.nome || 'Área sem nome';
    return meta.areaNome || 'Sem área definida';
  };
  RT.agruparMetas = function () {
    const grupos = new Map();
    const prio = RT.estado.roda.prioritarias;
    RT.estado.metas.forEach((m) => {
      const chave = m.area || '_';
      if (!grupos.has(chave)) grupos.set(chave, { id: chave, nome: RT.nomeArea(m), prioritaria: prio.includes(m.area), metas: [] });
      grupos.get(chave).metas.push(m);
    });
    return [...grupos.values()].sort((a, b) => (b.prioritaria - a.prioritaria) || ((a.id === '_') - (b.id === '_')));
  };

  function novaMeta(area) {
    const m = { id: RT.id(), etapas: [] };
    RT.camposMeta.forEach((c) => { m[c.id] = c.tipo === 'valores' ? [] : ''; });
    m.area = area || '';
    return m;
  }
  const vazio = () => h('span', { class: 'vazio-campo' }, 'ainda não preenchido');

  function fluxo(m) {
    const seta = () => h('div', { class: 'seta', 'aria-hidden': 'true' }, RT.icone('seta'));
    return h('div', { class: 'cartao fluxo' },
      h('div', { class: 'fx-cab' }, h('h4', {}, m.nome || 'Objetivo sem nome'), h('span', { class: 'rotulo suave' }, RT.nomeArea(m))),
      h('div', { class: 'bloco-f b-hoje' }, h('span', { class: 'rotulo' }, 'Onde estou hoje'), tem(m.hoje) ? m.hoje : vazio()),
      seta(),
      h('div', { class: 'bloco-f b-como' }, h('span', { class: 'rotulo' }, 'Como vou caminhar'), tem(m.passos) ? m.passos : vazio()),
      seta(),
      h('div', { class: 'bloco-f b-onde' }, h('span', { class: 'rotulo' }, 'Onde desejo chegar'), tem(m.chegar) ? m.chegar : vazio()),
      (m.valores && m.valores.length) || tem(m.prazo) ? h('div', { class: 'fx-valores' }, [m.valores && m.valores.length ? 'Valores: ' + m.valores.join(', ') : '', tem(m.prazo) ? 'Prazo estimado: ' + m.prazo : ''].filter(Boolean).join('  ·  ')) : null);
  }
  RT.fluxoMeta = fluxo;

  function cartao(m, redesenhar) {
    const et = (m.etapas || []).filter((e) => tem(e.texto));
    const feitas = et.filter((e) => e.feita).length;
    return h('article', { class: 'cartao meta-cartao' },
      h('h4', {}, tem(m.nome) ? m.nome : h('span', { class: 'sem-nome' }, 'Objetivo sem nome')),
      tem(m.prazo) ? h('div', { class: 'meta-info' }, 'Prazo: ' + m.prazo) : null,
      m.valores && m.valores.length ? h('div', { class: 'valores-mini' }, m.valores.map((v) => h('span', {}, v))) : null,
      et.length ? h('div', { class: 'etapas-resumo' }, `${feitas} de ${et.length} etapas marcadas`) : null,
      h('div', { class: 'acoes-meta' },
        h('button', { type: 'button', class: 'bt bt-contorno', style: { padding: '9px 18px' }, onClick: () => { editando = m.id; redesenhar(); window.scrollTo({ top: 0 }); } }, RT.icone('lapis'), 'Abrir e editar'),
        h('button', { type: 'button', class: 'bt-texto', style: { fontSize: '13px' }, onClick: async () => {
          const ok = await RT.janela({ titulo: 'Excluir este objetivo?', corpo: h('p', {}, `“${m.nome || 'Objetivo sem nome'}” e tudo o que foi escrito nele serão apagados.`), botoes: [{ texto: 'Manter', valor: false }, { texto: 'Excluir', valor: true, classe: 'bt-primario' }] });
          if (!ok) return;
          RT.estado.metas = RT.estado.metas.filter((x) => x.id !== m.id); RT.alterou(); redesenhar();
        } }, 'excluir')));
  }

  function editor(m, redesenhar) {
    const areas = RT.estado.roda.areas;
    const sel = h('select', { 'aria-label': 'Área da vida' });
    sel.append(h('option', { value: '' }, 'Escolha uma área (opcional)'));
    areas.forEach((a) => sel.append(h('option', { value: a.id }, (a.nome || 'Área sem nome') + (RT.estado.roda.prioritarias.includes(a.id) ? '  · prioridade' : ''))));
    if (m.area && !areas.some((a) => a.id === m.area)) sel.append(h('option', { value: m.area }, m.areaNome || 'Área removida da roda'));
    sel.value = m.area || '';
    sel.addEventListener('change', () => { m.area = sel.value; const a = areas.find((x) => x.id === sel.value); m.areaNome = a ? a.nome : ''; RT.alterou(); });

    const campo = (c) => {
      let ctl, largo = c.tipo === 'longo' || c.tipo === 'valores';
      if (c.tipo === 'area') ctl = sel;
      else if (c.tipo === 'curto') ctl = RT.campoCurto(m[c.id], (v) => (m[c.id] = v), { 'aria-label': c.rot, maxlength: 120 });
      else if (c.tipo === 'valores') {
        const V = RT.estado.valores;
        const lista = V.prioritarios.concat(V.selecionados.filter((x) => !V.prioritarios.includes(x)));
        (m.valores || []).forEach((x) => { if (!lista.includes(x)) lista.push(x); });
        ctl = h('div', { class: 'chips' });
        if (!lista.length) ctl.append(h('p', { class: 'dica', style: { margin: 0 } }, 'Os valores escolhidos no capítulo 5 aparecerão aqui.'));
        lista.forEach((v) => {
          const b = h('button', { type: 'button', class: 'chip' + (m.valores.includes(v) ? ' marcado' : ''), 'aria-pressed': String(m.valores.includes(v)) }, v);
          b.addEventListener('click', () => { m.valores = m.valores.includes(v) ? m.valores.filter((x) => x !== v) : m.valores.concat(v); b.classList.toggle('marcado'); b.setAttribute('aria-pressed', String(m.valores.includes(v))); RT.alterou(); });
          ctl.append(b);
        });
      } else ctl = RT.areaTexto(m[c.id], (v) => (m[c.id] = v), { 'aria-label': c.rot, placeholder: '' });
      if (c.id === 'hoje' || c.id === 'chegar') largo = false;
      return h('div', { class: 'campo-meta' + (largo ? ' largo' : '') }, h('label', {}, c.rot), c.dica ? h('p', { class: 'dica' }, c.dica) : null, ctl);
    };

    const etapasBox = h('div', { class: 'etapas' });
    const desenharEtapas = (focar) => {
      etapasBox.innerHTML = '';
      if (!m.etapas.length) etapasBox.append(h('p', { class: 'dica', style: { margin: 0 } }, 'Se fizer sentido, divida o objetivo em passos menores.'));
      m.etapas.forEach((e, i) => {
        const ck = h('input', { type: 'checkbox', 'aria-label': 'Marcar etapa ' + (i + 1) }); ck.checked = !!e.feita;
        ck.addEventListener('change', () => { e.feita = ck.checked; RT.alterou(); });
        const ta = RT.areaTexto(e.texto, (v) => (e.texto = v), { 'aria-label': 'Etapa ' + (i + 1), placeholder: 'Etapa ' + (i + 1), rows: 1 });
        etapasBox.append(h('div', { class: 'etapa' }, ck, ta, h('button', { type: 'button', class: 'bt-remover', 'aria-label': 'Remover etapa', onClick: () => { m.etapas.splice(i, 1); RT.alterou(); desenharEtapas(); } }, RT.icone('fechar'))));
        if (focar && i === m.etapas.length - 1) requestAnimationFrame(() => ta.focus());
      });
    };
    desenharEtapas();

    return h('div', { class: 'cartao editor-meta' },
      h('div', { class: 'grupo-campos' },
        RT.camposMeta.map(campo),
        h('div', { class: 'campo-meta largo' }, h('label', {}, 'Etapas menores'), etapasBox, h('button', { type: 'button', class: 'bt-adicionar', onClick: () => { m.etapas.push({ texto: '', feita: false }); RT.alterou(); desenharEtapas(true); } }, RT.icone('mais'), 'Adicionar etapa'))),
      h('div', { class: 'rodape-editor' }, h('button', { type: 'button', class: 'bt bt-primario', onClick: () => { editando = null; redesenhar(); window.scrollTo({ top: 0 }); } }, 'Concluir e voltar ao painel')));
  }

  RT.telas.metas = function (t) {
    const caixa = h('div');
    const redesenhar = () => {
      caixa.innerHTML = '';
      const metas = RT.estado.metas;
      const aberta = editando && metas.find((m) => m.id === editando);
      if (editando && !aberta) editando = null;
      if (aberta) { caixa.append(h('p', { class: 'dica', style: { marginTop: '24px' } }, 'Preencha só o que fizer sentido agora. Você pode voltar e ajustar quando quiser.'), editor(aberta, redesenhar)); return; }

      const prio = RT.estado.roda.prioritarias.map((id) => RT.estado.roda.areas.find((a) => a.id === id)).filter(Boolean);
      const alt = h('div', { class: 'alternador', role: 'tablist' },
        [['cartoes', 'Painel'], ['caminho', 'Caminhos']].map(([k, r]) => h('button', { type: 'button', role: 'tab', class: modoVista === k ? 'ativo' : '', 'aria-selected': String(modoVista === k), onClick: () => { modoVista = k; redesenhar(); } }, r)));
      caixa.append(h('div', { class: 'metas-topo' },
        h('button', { type: 'button', class: 'bt bt-primario', onClick: () => { const m = novaMeta(prio.length === 1 ? prio[0].id : ''); metas.push(m); editando = m.id; RT.alterou(); redesenhar(); } }, RT.icone('mais'), 'Novo objetivo'),
        metas.length ? alt : null));
      if (prio.length) caixa.append(h('p', { class: 'dica' }, 'Áreas que você marcou como prioridade: ' + prio.map((a) => a.nome || 'Área sem nome').join(', ') + '.'));
      if (!metas.length) { caixa.append(h('div', { class: 'vazio' }, 'Nenhum objetivo ainda. Comece pelo que parece mais importante e possível neste momento.')); return; }
      if (modoVista === 'caminho') { caixa.append(h('div', { class: 'fluxo-lista' }, RT.agruparMetas().flatMap((g) => g.metas).map(fluxo))); return; }
      RT.agruparMetas().forEach((g) => caixa.append(h('div', { class: 'grupo-area' }, h('h3', {}, g.nome, g.prioritaria ? h('span', { class: 'prio' }, 'prioridade') : null), h('div', { class: 'metas-grade' }, g.metas.map((m) => cartao(m, redesenhar))))));
    };
    redesenhar();
    return RT.cena(t, caixa, { largo: true });
  };
})();
