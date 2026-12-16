/* =========================================================
   PDF — gerado pelo próprio navegador (Imprimir → Salvar como PDF).
   Nada é enviado a terceiros. Só entra o que foi preenchido.
   ========================================================= */
window.RT = window.RT || {};
(function () {
  const h = RT.h;
  const tem = RT.temTexto;
  const P = (q) => RT.textoPlano(q);

  function qa(pergunta, ...resposta) {
    return h('div', { class: 'p-qa' }, h('div', { class: 'p-q' }, pergunta), h('div', { class: 'p-r' }, resposta));
  }
  const txt = (v) => h('p', {}, v);
  const listaUl = (arr) => h('ul', {}, arr.filter(tem).map((x) => h('li', {}, x)));

  function respostasTela(t, opts) {
    const e = RT.estado, r = e.r, out = [];
    switch (t.tipo) {
      case 'reflexao':
        if (t.chipsRoda) {
          const areas = e.roda.prioritarias.map((id) => e.roda.areas.find((a) => a.id === id)).filter(Boolean);
          if (areas.length || tem(r[t.id])) out.push(qa(P(t.q), areas.length ? h('div', { class: 'p-valores' }, areas.map((a) => h('span', { class: 'prio' }, a.nome || 'Área sem nome'))) : null, tem(r[t.id]) ? txt(r[t.id]) : null));
        } else if (tem(r[t.id])) out.push(qa(P(t.q), txt(r[t.id])));
        break;
      case 'notaPalavras': {
        const v = r[t.idNota], pal = r[t.idPalavras];
        if (v && (v.nota != null || tem(v.porque))) out.push(qa(P(t.q), v.nota != null ? h('div', { class: 'p-nota' }, String(v.nota), h('small', {}, ' / 10')) : null, tem(v.porque) ? txt(v.porque) : null));
        if (tem(pal)) out.push(qa('Meu ano em três palavras', h('div', { class: 'p-palavras' }, pal.filter(tem).map((p) => h('span', {}, p)))));
        break;
      }
      case 'bilhete': if (tem(r[t.id])) out.push(qa(P(t.q), h('div', { class: 'p-bilhete' }, h('div', { class: 'p-manus' }, t.saudacao), txt(r[t.id])))); break;
      case 'palavraGuia': if (tem(r[t.id])) out.push(qa(P(t.q), h('div', { class: 'p-palavra' }, r[t.id]))); break;
      case 'antesAgora': {
        const sits = e.antesAgora.filter(tem);
        if (sits.length) out.push(qa('Antes e agora', sits.map((s) => h('div', { class: 'p-sit' }, h('div', { class: 'p-sit-t' }, s.situacao || 'Situação'),
          RT.colunasAntesAgora.filter((c) => tem(s[c.k])).map((c) => h('div', {}, h('div', { class: 'p-sub' }, c.r), txt(s[c.k])))))));
        break;
      }
      case 'valores': {
        const V = e.valores;
        if (V.selecionados.length) out.push(qa('Valores com que me identifico', h('div', { class: 'p-valores' }, V.selecionados.map((v) => h('span', { class: V.prioritarios.includes(v) ? 'prio' : '' }, v))), V.prioritarios.length ? h('div', { class: 'p-sub' }, 'Em destaque: prioridades deste momento') : null));
        break;
      }
      case 'roda':
        if (e.roda.areas.some((a) => a.nota != null)) {
          const svg = RT.desenharRoda(e.roda.areas); svg.setAttribute('class', 'p-roda-svg');
          out.push(h('div', { class: 'p-roda' }, svg, h('ol', {}, e.roda.areas.map((a) => h('li', {}, h('span', {}, a.nome || 'Área sem nome'), h('b', {}, a.nota == null ? 'sem nota' : a.nota + '/10'))))));
        }
        break;
      case 'quatroCartoes': {
        const cs = RT.cartoesC7.filter((c) => tem(e.cartoes[c.id]));
        if (cs.length) out.push(h('div', { class: 'p-quatro' }, cs.map((c) => h('div', { class: 'p-cartao c-' + c.id }, h('div', { class: 'p-cartao-t' }, c.titulo), listaUl(e.cartoes[c.id])))));
        break;
      }
      case 'rotina': {
        const Ro = e.rotina;
        const ms = RT.rotinaMomentos.filter((m) => tem(Ro[m.id]));
        const extras = [['incluir', 'O que desejo incluir mais'], ['reduzir', 'O que desejo reduzir']].filter(([k]) => tem(Ro[k]));
        if (ms.length || extras.length) out.push(qa(P(t.q), h('div', { class: 'p-rotina' }, ms.map((m) => h('div', {}, h('div', { class: 'p-sub' }, m.rot), txt(Ro[m.id]))), extras.map(([k, rot]) => h('div', {}, h('div', { class: 'p-sub' }, rot), txt(Ro[k]))))));
        break;
      }
      case 'metas':
        RT.agruparMetas().forEach((g) => {
          out.push(h('div', { class: 'p-area-metas' }, g.nome, g.prioritaria ? h('small', {}, '  · prioridade') : null));
          g.metas.forEach((m) => {
            const det = RT.camposMeta.filter((c) => !['area', 'nome', 'hoje', 'chegar', 'passos'].includes(c.id) && tem(m[c.id]))
              .map((c) => h('div', { class: 'p-det' }, h('div', { class: 'p-sub' }, c.rot), txt(Array.isArray(m[c.id]) ? m[c.id].join(', ') : m[c.id])));
            const et = (m.etapas || []).filter((x) => tem(x.texto));
            out.push(h('div', { class: 'p-meta' }, h('div', { class: 'p-meta-t' }, m.nome || 'Objetivo sem nome'),
              h('div', { class: 'p-fluxo' },
                h('div', { class: 'f1' }, h('span', {}, 'Onde estou hoje'), tem(m.hoje) ? m.hoje : '—'), h('i', {}, '→'),
                h('div', { class: 'f2' }, h('span', {}, 'Como vou caminhar'), tem(m.passos) ? m.passos : '—'), h('i', {}, '→'),
                h('div', { class: 'f3' }, h('span', {}, 'Onde desejo chegar'), tem(m.chegar) ? m.chegar : '—')),
              det.length ? h('div', { class: 'p-dets' }, det) : null,
              et.length ? h('div', { class: 'p-det' }, h('div', { class: 'p-sub' }, 'Etapas'), h('ul', { class: 'p-etapas' }, et.map((x) => h('li', { class: x.feita ? 'feita' : '' }, x.texto)))) : null));
          });
        });
        break;
      case 'carta': if (opts.incluirCarta && tem(e.carta)) out.push(cartaImpressa()); break;
    }
    return out;
  }

  function cartaImpressa() {
    return h('div', { class: 'p-carta' },
      h('div', { class: 'p-carta-abre' }, RT.textos.cartaInicio),
      h('div', { class: 'p-carta-txt' }, RT.estado.carta),
      h('div', { class: 'p-carta-fecha' }, RT.textos.cartaFim[0], h('br'), RT.textos.cartaFim[1]));
  }

  // SJ em SVG (traços do símbolo oficial, sem alteração do desenho)
  const NS = 'http://www.w3.org/2000/svg';
  function svgSJ(cls, esticado, tracos) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', window.SIMBOLO_SJ.viewBox); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true');
    if (esticado) s.setAttribute('preserveAspectRatio', 'none');
    window.SIMBOLO_SJ.paths.forEach((d) => {
      if (tracos) ['sj-rastro', 'sj-traco'].forEach((c) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', c); s.append(p); });
      else { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); s.append(p); }
    });
    return s;
  }

  // Capa igual à abertura do app: fundo marrom, SJ esticado em linhas, 2026 —• 2027
  function capa(opts) {
    return h('section', { class: 'p-capa' },
      window.SIMBOLO_SJ ? svgSJ('p-capa-linhas', true, true) : null,
      h('div', { class: 'p-capa-miolo' },
        h('div', { class: 'p-capa-rot' }, 'Retrospectiva terapêutica'),
        h('h1', { class: 'p-titulo' },
          h('span', { class: 'l1' }, 'Retrospectiva'),
          h('span', { class: 'l2' }, h('b', {}, '2026'), h('span', { class: 'ligacao' }),
            h('span', { class: 'ano' }, h('span', { class: 'ano-n' }, '2027'), h('span', { class: 'ano-c' }, 'construindo'))))),
      h('div', { class: 'p-capa-pe' },
        opts.nome ? h('div', { class: 'p-capa-nome' }, opts.nome) : null,
        h('div', { class: 'p-capa-data' }, RT.dataPorExtenso())));
  }

  RT.montarImpressao = function (opts) {
    opts = Object.assign({ tipo: 'completo', incluirCarta: true, nome: '' }, opts || {});
    const raiz = h('div', { id: 'impressao', class: 'imp-' + opts.tipo });
    if (opts.tipo === 'carta') {
      raiz.append(h('section', { class: 'p-so-carta' },
        h('div', { class: 'p-env' }),
        h('div', { class: 'p-capa-rot' }, 'Para ser lida em dezembro de 2027'),
        opts.nome ? h('div', { class: 'p-carta-nome' }, opts.nome) : null,
        cartaImpressa(),
        h('div', { class: 'p-carta-data' }, 'Escrita em ' + RT.dataPorExtenso())));
      return raiz;
    }
    raiz.append(capa(opts));
    let algum = false;
    RT.capitulos.forEach((cap) => {
      if (cap.id === 'c10' && !opts.incluirCarta) return;
      const itens = cap.telas.flatMap((t) => respostasTela(t, opts));
      if (!itens.length) return;
      algum = true;
      raiz.append(h('section', { class: 'p-cap' + (cap.id === 'c10' ? ' p-cap-carta' : '') },
        h('header', { class: 'p-cap-cab' }, h('div', { class: 'p-cap-rot' }, 'Capítulo ' + cap.num), h('h2', {}, cap.titulo, h('span', { class: 'p-ponto' }, '.'))),
        itens));
    });
    if (!algum) raiz.append(h('section', { class: 'p-cap' }, h('p', { class: 'p-vazio' }, 'Ainda não há respostas preenchidas.')));
    raiz.append(h('section', { class: 'p-final' }, RT.textos.encerramento.map((p) => h('p', {}, p)),
      h('div', { class: 'p-final-assin' }, h('div', {}, RT.textos.assinatura[0]), h('div', { class: 'p-manus' }, RT.textos.assinatura[1]), h('div', { class: 'p-cap-rot' }, RT.textos.assinatura[2]))));
    return raiz;
  };

  function imprimir(opts) {
    const velho = document.getElementById('impressao'); if (velho) velho.remove();
    const el = RT.montarImpressao(opts);
    document.body.append(el);
    document.body.classList.add('imprimindo');
    const tituloOriginal = document.title;
    document.title = opts.tipo === 'carta' ? 'Carta para dezembro de 2027' : 'Retrospectiva 2026 - Construindo 2027';
    const limpar = () => { document.body.classList.remove('imprimindo'); el.remove(); document.title = tituloOriginal; window.removeEventListener('afterprint', limpar); };
    window.addEventListener('afterprint', limpar);
    // aguarda imagens e fontes antes de abrir a impressão
    const imgs = [...el.querySelectorAll('img')].map((i) => (i.complete ? null : new Promise((ok) => { i.onload = i.onerror = ok; })));
    Promise.all([document.fonts ? document.fonts.ready : null, ...imgs]).then(() => setTimeout(() => window.print(), 80));
  }

  RT.exportarPDF = async function (tipo) {
    tipo = tipo || 'completo';
    if (tipo === 'carta' && !tem(RT.estado.carta)) { RT.janela({ titulo: 'A carta ainda está em branco', corpo: h('p', {}, 'Escreva a carta no capítulo 10 para poder exportá-la.') }); return; }
    const nome = h('input', { class: 'escrita', type: 'text', maxlength: 60, placeholder: 'Nome, apelido ou iniciais (opcional)' });
    nome.value = RT.estado.nome || '';
    const ck = h('input', { type: 'checkbox' }); ck.checked = true;
    const ok = await RT.janela({
      titulo: tipo === 'carta' ? 'Exportar a carta em PDF' : 'Exportar a retrospectiva em PDF',
      corpo: h('div', {},
        h('p', {}, 'O PDF é criado pelo seu navegador, neste dispositivo. Na janela que vai abrir, escolha “Salvar como PDF” como destino.'),
        h('label', { class: 'opcao', style: { display: 'block' } }, h('span', { style: { display: 'block' } }, 'Identificação no PDF'), nome, h('span', { class: 'dica', style: { display: 'block', marginTop: '8px' } }, 'Se preferir, deixe em branco.')),
        tipo === 'completo' && tem(RT.estado.carta) ? h('label', { class: 'opcao' }, ck, h('span', {}, 'Incluir a carta para dezembro de 2027 neste PDF', h('br'), h('small', { class: 'suave' }, 'Você também pode exportá-la separadamente, com layout próprio.'))) : null,
        h('p', { class: 'dica', style: { marginTop: '14px' } }, 'Dica: para um resultado mais bonito, use o Chrome ou o Edge e deixe ativada a opção “Gráficos de plano de fundo”.')),
      botoes: [{ texto: 'Cancelar', valor: false }, { texto: 'Gerar PDF', valor: true, classe: 'bt-primario' }]
    });
    if (!ok) return;
    if (nome.value.trim() !== (RT.estado.nome || '')) { RT.estado.nome = nome.value.trim(); RT.alterou(); }
    imprimir({ tipo, incluirCarta: ck.checked, nome: nome.value.trim() });
  };
})();
