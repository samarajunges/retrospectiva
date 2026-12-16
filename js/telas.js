/* =========================================================
   TELAS — cada tipo de tela (v2: uma pergunta central + pistas).
   Nenhuma pergunta é obrigatória e nada é interpretado.
   ========================================================= */
window.RT = window.RT || {};
(function () {
  const h = RT.h;
  const T = (RT.telas = {});
  const R = () => RT.estado.r;
  const pegar = (id, padrao) => { if (R()[id] === undefined) R()[id] = padrao; return R()[id]; };
  const guardar = (id, v) => { R()[id] = v; };

  // "Que **nota** você daria" → Lato Light com a palavra-chave em negrito
  RT.titulo = function (txt, cls) {
    const el = h('h2', { class: 'q' + (cls ? ' ' + cls : '') });
    String(txt).split(/(\*\*[^*]+\*\*)/).forEach((p) => { if (p.startsWith('**')) el.append(h('b', {}, p.slice(2, -2))); else if (p) el.append(p); });
    if (!/[?.!]$/.test(txt.replace(/\*/g, ''))) el.append(h('span', { class: 'ponto' }, '.'));
    return el;
  };
  RT.textoPlano = (txt) => String(txt || '').replace(/\*\*/g, '');

  RT.capRot = function (cap) {
    return h('div', { class: 'cap-rot' }, `Capítulo ${cap.num} · ${cap.titulo}`, cap.especial ? h('span', { class: 'especial' }, 'especial') : null);
  };
  // a introdução do capítulo aparece só na primeira tela dele
  const primeira = (t) => t.cap.telas[0] === t;

  // Estrutura inspirada no vídeo de referência: pergunta à esquerda, sobre o fundo
  // marrom; atividade numa folha clara à direita.
  RT.cena = function (t, conteudo, opts) {
    opts = opts || {};
    return h('section', { class: 'tela tela-r' + (opts.largo ? ' largo' : '') },
      h('div', { class: 'lado-q' },
        h('div', { class: 'parte' }, h('span', { class: 'num' }, String(t.cap.num)), h('span', { class: 'rotulo' }, `Parte ${t.cap.num} de ${RT.capitulos.length}`)),
        RT.capRot(t.cap),
        RT.titulo(t.q, opts.tituloMenor ? 'menor' : ''),
        h('div', { class: 'ornamento', 'aria-hidden': 'true' }, h('span')),
        primeira(t) && t.cap.intro ? h('p', { class: 'intro-cap' }, t.cap.intro) : null,
        t.sub ? h('p', { class: 'intro-cap' }, t.sub) : null,
        t.pistas && t.pistas.length ? h('ul', { class: 'pistas' }, t.pistas.map((p) => h('li', {}, p))) : null,
        t.dica ? h('p', { class: 'dica' }, t.dica) : null,
        opts.esquerda || null),
      h('div', { class: 'folha' }, conteudo));
  };
  const escrita = (valor, aoMudar, attrs) => RT.areaTexto(valor, aoMudar, Object.assign({ placeholder: 'Escreva no seu tempo…' }, attrs || {}));

  // -------- reflexão: pergunta central + pistas + um espaço de escrita --------
  T.reflexao = function (t) {
    const ta = escrita(pegar(t.id, ''), (v) => guardar(t.id, v), { 'aria-label': RT.textoPlano(t.q) });
    const chips = t.chipsRoda ? chipsRoda() : null;
    return RT.cena(t, [chips, h('div', { class: 'cartao' }, ta)]);
  };
  function chipsRoda() {
    const roda = RT.estado.roda;
    const box = h('div', { class: 'chips chips-roda', role: 'group', 'aria-label': 'Áreas prioritárias para 2027' });
    const desenhar = () => {
      box.innerHTML = '';
      roda.areas.forEach((a) => {
        const on = roda.prioritarias.includes(a.id);
        box.append(h('button', { type: 'button', class: 'chip' + (on ? ' marcado' : ''), 'aria-pressed': String(on), onClick: () => { roda.prioritarias = on ? roda.prioritarias.filter((x) => x !== a.id) : roda.prioritarias.concat(a.id); RT.alterou(); desenhar(); } }, a.nome || 'Área sem nome', a.nota != null ? h('small', {}, a.nota + '/10') : null));
      });
    };
    desenhar();
    return h('div', {}, h('p', { class: 'dica' }, 'Se quiser, marque as áreas que deseja priorizar. Elas aparecem em destaque no seu plano de ação.'), box);
  }

  // -------- nota de 0 a 10 + três palavras --------
  T.notaPalavras = function (t) {
    const v = pegar(t.idNota, { nota: null, porque: '' });
    const escala = h('div', { class: 'escala', role: 'radiogroup', 'aria-label': 'Nota de 0 a 10' });
    const pintar = () => [...escala.children].forEach((b, i) => { b.classList.toggle('marcado', v.nota === i); b.setAttribute('aria-checked', String(v.nota === i)); });
    for (let i = 0; i <= 10; i++) escala.append(h('button', { type: 'button', role: 'radio', 'aria-label': 'Nota ' + i, onClick: () => { v.nota = v.nota === i ? null : i; RT.alterou(); pintar(); } }, String(i)));
    pintar();
    const pal = pegar(t.idPalavras, ['', '', '']);
    const nomes = ['primeira', 'segunda', 'terceira'];
    return RT.cena(t, [
      escala,
      h('div', { class: 'cartao' }, escrita(v.porque, (x) => { v.porque = x; }, { 'aria-label': 'Por que essa nota?', placeholder: 'Por que essa nota?', class: 'escrita curta' })),
      h('p', { class: 'sub-titulo' }, 'E se pudesse definir o seu ano em ', h('b', {}, 'três palavras'), '?'),
      h('div', { class: 'palavras', style: { marginTop: 0 } }, nomes.map((n, i) => h('label', {}, h('span', {}, n), RT.campoCurto(pal[i], (x) => { pal[i] = x; }, { maxlength: 40, 'aria-label': `${n} palavra` }))))
    ]);
  };

  // -------- bilhete para si --------
  T.bilhete = function (t) {
    const ta = escrita(pegar(t.id, ''), (v) => guardar(t.id, v), { 'aria-label': RT.textoPlano(t.q), placeholder: '' });
    return RT.cena(t, h('div', { class: 'bilhete' }, h('div', { class: 'saudacao' }, t.saudacao), ta));
  };

  // -------- lista dinâmica (cartões do capítulo 7) --------
  function confirmarRemocao() {
    return RT.janela({ titulo: 'Remover este item?', corpo: h('p', {}, 'O texto escrito nele será apagado.'), botoes: [{ texto: 'Manter', valor: false }, { texto: 'Remover', valor: true, classe: 'bt-primario' }] });
  }
  RT.confirmarRemocao = confirmarRemocao;
  function listaDinamica(arr, { item, botao }) {
    const box = h('div', { class: 'lista-itens' });
    const desenhar = (focar) => {
      box.innerHTML = '';
      arr.forEach((txt, i) => {
        const ta = RT.areaTexto(txt, (x) => { arr[i] = x; }, { 'aria-label': `${item} ${i + 1}`, placeholder: 'Escreva aqui…', rows: 1 });
        box.append(h('div', { class: 'item-lista' }, ta,
          h('button', { type: 'button', class: 'bt-remover', title: 'Remover', 'aria-label': `Remover ${item.toLowerCase()} ${i + 1}`, onClick: async () => {
            if (arr[i] && arr[i].trim() && !(await confirmarRemocao())) return;
            arr.splice(i, 1); if (!arr.length) arr.push(''); RT.alterou(); desenhar();
          } }, RT.icone('fechar'))));
        if (focar && i === arr.length - 1) requestAnimationFrame(() => ta.focus());
      });
    };
    desenhar();
    return h('div', { style: { display: 'flex', flexDirection: 'column' } }, box, h('button', { type: 'button', class: 'bt-adicionar', onClick: () => { arr.push(''); desenhar(true); } }, RT.icone('mais'), botao));
  }
  RT.listaDinamica = listaDinamica;

  T.quatroCartoes = function (t) {
    const C = RT.estado.cartoes;
    return RT.cena(t, h('div', { class: 'quatro' }, RT.cartoesC7.map((c) => {
      if (!Array.isArray(C[c.id]) || !C[c.id].length) C[c.id] = [''];
      return h('div', { class: 'cartao-r c-' + c.id }, h('h3', {}, c.titulo), h('p', { class: 'p-cartao' }, c.pergunta), listaDinamica(C[c.id], { item: 'Item', botao: 'Adicionar' }));
    })), { largo: true });
  };

  // -------- antes e agora --------
  T.antesAgora = function (t) {
    const lista = RT.estado.antesAgora;
    const box = h('div', { class: 'situacoes' });
    const desenhar = (focar) => {
      box.innerHTML = '';
      if (!lista.length) box.append(h('div', { class: 'vazio' }, 'Nenhuma situação registrada ainda.'));
      lista.forEach((s, i) => {
        const nome = RT.campoCurto(s.situacao, (x) => (s.situacao = x), { placeholder: 'Situação (ex.: “quando recebo uma crítica”)', 'aria-label': 'Situação ' + (i + 1) });
        nome.className = '';
        box.append(h('div', { class: 'cartao situacao' },
          h('div', { class: 'cab-sit' }, h('span', { class: 'n' }, String(i + 1)), nome,
            h('button', { type: 'button', class: 'bt-remover', 'aria-label': 'Remover situação', title: 'Remover situação', onClick: async () => { if (RT.temTexto(s) && !(await confirmarRemocao())) return; lista.splice(i, 1); RT.alterou(); desenhar(); } }, RT.icone('fechar'))),
          h('div', { class: 'grade-sit' }, RT.colunasAntesAgora.map((c) => h('div', {}, h('span', { class: 'rotulo' }, c.r), RT.areaTexto(s[c.k], (x) => (s[c.k] = x), { 'aria-label': c.r, placeholder: '' }))))));
        if (focar && i === lista.length - 1) requestAnimationFrame(() => nome.focus());
      });
    };
    desenhar();
    return RT.cena(t, [box, h('div', { class: 'acoes-linha' }, h('button', { class: 'bt bt-contorno', onClick: () => { lista.push({ id: RT.id(), situacao: '', antes: '', agora: '', contribuiu: '', desenvolver: '' }); RT.alterou(); desenhar(true); } }, RT.icone('mais'), 'Adicionar situação'))], { largo: true });
  };

  // -------- valores: selecionar e priorizar na mesma tela --------
  const ESTRELA = '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>';
  T.valores = function (t) {
    const V = RT.estado.valores;
    const todos = () => RT.valoresBase.concat(V.personalizados);
    const grade = h('div', { class: 'grade-valores' });
    const cont = h('div', { class: 'contador', 'aria-live': 'polite' });
    const aviso = h('p', { class: 'aviso-suave', 'aria-live': 'polite' });
    const desenhar = () => {
      grade.innerHTML = '';
      todos().forEach((nome) => {
        const sel = V.selecionados.includes(nome), pr = V.prioritarios.includes(nome);
        const est = h('button', { type: 'button', class: 'estrela', title: pr ? 'Tirar da prioridade' : 'Marcar como prioridade', 'aria-label': (pr ? 'Tirar da prioridade: ' : 'Marcar como prioridade: ') + nome, 'aria-pressed': String(pr), tabindex: sel ? 0 : -1 });
        est.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ESTRELA}</svg>`;
        est.addEventListener('click', () => {
          if (pr) V.prioritarios = V.prioritarios.filter((x) => x !== nome);
          else if (V.prioritarios.length >= 5) { aviso.textContent = 'Você pode marcar até cinco prioridades. Para trocar, desmarque uma estrela.'; return; }
          else V.prioritarios.push(nome);
          aviso.textContent = ''; RT.alterou(); desenhar();
        });
        const nm = h('button', { type: 'button', class: 'nome-v', 'aria-pressed': String(sel), onClick: () => {
          if (sel) { V.selecionados = V.selecionados.filter((x) => x !== nome); V.prioritarios = V.prioritarios.filter((x) => x !== nome); }
          else V.selecionados.push(nome);
          RT.alterou(); desenhar();
        } }, nome);
        const pers = V.personalizados.includes(nome);
        grade.append(h('span', { class: 'valor' + (sel ? ' marcado' : '') + (pr ? ' prioritario' : '') }, nm, est,
          pers ? h('button', { type: 'button', class: 'estrela', style: { opacity: .6, width: 'auto' }, title: 'Remover este valor', 'aria-label': 'Remover o valor ' + nome, onClick: () => { V.personalizados = V.personalizados.filter((x) => x !== nome); V.selecionados = V.selecionados.filter((x) => x !== nome); V.prioritarios = V.prioritarios.filter((x) => x !== nome); RT.alterou(); desenhar(); } }, RT.icone('fechar')) : null));
      });
      const s = V.selecionados.length, p = V.prioritarios.length;
      cont.textContent = s ? `${s} selecionado${s > 1 ? 's' : ''}${p ? ` · ${p} prioridade${p > 1 ? 's' : ''}` : ''}` : '';
    };
    desenhar();
    const novo = RT.h('input', { class: 'escrita', type: 'text', placeholder: 'Acrescentar um valor seu', maxlength: 40, 'aria-label': 'Novo valor' });
    const adicionar = () => {
      const n = novo.value.trim(); if (!n) return;
      if (todos().some((x) => x.toLowerCase() === n.toLowerCase())) { aviso.textContent = 'Esse valor já está na lista.'; return; }
      V.personalizados.push(n); V.selecionados.push(n); novo.value = ''; RT.alterou(); desenhar();
    };
    novo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); adicionar(); } });
    return RT.cena(t, [grade, cont, h('div', { class: 'add-valor' }, novo, h('button', { type: 'button', class: 'bt bt-contorno', onClick: adicionar }, RT.icone('mais'), 'Acrescentar')), aviso], { largo: true });
  };

  // -------- rotina desejada --------
  T.rotina = function (t) {
    const Ro = RT.estado.rotina;
    return RT.cena(t, [
      h('div', { class: 'rotina' }, RT.rotinaMomentos.map((m) => h('div', { class: 'cartao momento' }, h('h4', {}, m.rot), RT.areaTexto(Ro[m.id] || '', (v) => (Ro[m.id] = v), { 'aria-label': m.rot, placeholder: 'Como gostaria que fosse?' })))),
      h('div', { class: 'duas' },
        h('div', { class: 'cartao' }, h('h4', {}, 'O que desejo incluir mais'), RT.areaTexto(Ro.incluir || '', (v) => (Ro.incluir = v), { 'aria-label': 'O que desejo incluir mais no cotidiano', placeholder: '' })),
        h('div', { class: 'cartao' }, h('h4', {}, 'O que desejo reduzir'), RT.areaTexto(Ro.reduzir || '', (v) => (Ro.reduzir = v), { 'aria-label': 'O que desejo reduzir no cotidiano', placeholder: '' })))
    ], { largo: true });
  };

  // -------- palavra guia --------
  T.palavraGuia = function (t) {
    const i = RT.h('input', { type: 'text', maxlength: 40, 'aria-label': RT.textoPlano(t.q), placeholder: 'sua palavra' });
    i.value = pegar(t.id, '');
    i.addEventListener('input', () => { guardar(t.id, i.value); RT.alterou(); });
    return RT.cena(t, [h('div', { class: 'palavra-guia' }, i), h('p', { class: 'dica', style: { marginTop: '18px' } }, 'Uma palavra para lembrar a direção, não uma meta a cumprir.')]);
  };

  // -------- carta --------
  T.carta = function (t) {
    const ta = RT.areaTexto(RT.estado.carta, (v) => (RT.estado.carta = v), { class: 'escrita', 'aria-label': 'Carta para minha versão de dezembro de 2027', placeholder: '' });
    return RT.cena(t, [
      h('div', { class: 'envelope' }, h('div', { class: 'aba', 'aria-hidden': 'true' }),
        h('div', { class: 'papel-carta' }, h('div', { class: 'selo-carta', 'aria-hidden': 'true' }, h('img', { src: 'marca/simbolo-musgo.svg', alt: '' })),
          h('div', { class: 'abre' }, RT.textos.cartaInicio), ta, h('div', { class: 'fecha' }, RT.textos.cartaFim[0], h('br'), RT.textos.cartaFim[1]))),
      RT.paciente ? null : h('div', { class: 'acoes-linha' }, h('button', { class: 'bt bt-contorno', onClick: () => RT.exportarPDF('carta') }, RT.icone('pdf'), 'Exportar a carta em PDF'))
    ], { tituloMenor: true, largo: true, esquerda: h('div', { class: 'carta-intro' }, RT.textos.cartaIntro.map((p) => h('p', {}, p))) });
  };

  // -------- encerramento --------
  T.encerramento = function () {
    return h('section', { class: 'tela tela-r encerramento' },
      h('div', { class: 'lado-q' },
        h('div', { class: 'cap-rot' }, 'Para encerrar'),
        h('h2', { class: 'q' }, 'Com ', h('b', {}, 'carinho'), h('span', { class: 'ponto' }, '.')),
        h('div', { class: 'ornamento', 'aria-hidden': 'true' }, h('span')),
        h('div', { class: 'assin' }, h('span', { class: 'manus' }, RT.textos.assinatura[1]), h('p', { class: 'rotulo', style: { marginTop: '6px', opacity: .75 } }, RT.textos.assinatura[2]))),
      h('div', { class: 'folha' },
        RT.textos.encerramento.map((p) => h('p', { class: 'texto-folha' }, p)),
        h('p', { class: 'texto-folha', style: { marginTop: '22px' } }, RT.textos.assinatura[0], h('br'), h('span', { class: 'manus', style: { fontSize: '28px', color: 'var(--terracota)' } }, RT.textos.assinatura[1]), h('br'), h('span', { class: 'rotulo suave' }, RT.textos.assinatura[2])),
        h('div', { class: 'acoes-linha', style: { marginTop: '30px' } },
          h('button', { class: 'bt bt-primario', onClick: () => RT.irPara(RT.indiceDe('resumo')) }, 'Ver minha história', RT.icone('seta')),
          RT.paciente
            ? h('button', { class: 'bt bt-contorno', onClick: RT.enviarParaPsicologa }, 'Enviar para a psicóloga')
            : h('button', { class: 'bt bt-contorno', onClick: () => RT.exportarPDF() }, RT.icone('pdf'), 'Exportar em PDF'))));
  };
})();
