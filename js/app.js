/* =========================================================
   APP — sequência de telas, fundo "traço da jornada",
   navegação, menu, tela inicial, privacidade, resumo e exclusão.
   ========================================================= */
window.RT = window.RT || {};
(function () {
  const h = RT.h;
  const tem = RT.temTexto;

  // ---------- sequência ----------
  const SEQ = [{ tipo: 'inicio' }];
  RT.capitulos.forEach((cap) => {
    cap.inicioSeq = SEQ.length;
    cap.telas.forEach((t) => SEQ.push(Object.assign({ cap }, t)));
    cap.fimSeq = SEQ.length - 1;
  });
  SEQ.push({ tipo: 'encerramento' });
  SEQ.push({ tipo: 'resumo' });
  RT.seq = SEQ;
  RT.indiceDe = (tipo) => SEQ.findIndex((t) => t.tipo === tipo);

  let atual = 0;
  const palco = () => document.getElementById('palco');

  // ---------- fundo: o traço da jornada ----------
  const NS = 'http://www.w3.org/2000/svg';
  let caminho, ponta, halo, comprimento = 1;
  let tracosSJ = [];
  function montarFundo() {
    const f = document.getElementById('fundo'); f.innerHTML = '';
    const W = innerWidth, H = innerHeight;
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'linha'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none');
    const d = W < 700
      ? `M ${W * -0.05} ${H * .96} C ${W * .5} ${H * .9}, ${W * 1.05} ${H * .78}, ${W * .9} ${H * .55} S ${W * -0.1} ${H * .42}, ${W * .2} ${H * .2} S ${W * .9} ${H * .1}, ${W * 1.05} ${H * .04}`
      : `M ${W * .02} ${H * .94} C ${W * .2} ${H * .62}, ${W * .1} ${H * .22}, ${W * .36} ${H * .16} S ${W * .55} ${H * .72}, ${W * .72} ${H * .58} S ${W * .82} ${H * .08}, ${W * 1.02} ${H * .1}`;
    const rastro = document.createElementNS(NS, 'path'); rastro.setAttribute('d', d); rastro.setAttribute('class', 'rastro'); svg.append(rastro);
    caminho = document.createElementNS(NS, 'path'); caminho.setAttribute('d', d); caminho.setAttribute('class', 'caminho'); svg.append(caminho);
    halo = document.createElementNS(NS, 'circle'); halo.setAttribute('r', 12); halo.setAttribute('class', 'halo'); svg.append(halo);
    ponta = document.createElementNS(NS, 'circle'); ponta.setAttribute('r', 5); ponta.setAttribute('class', 'ponta'); svg.append(ponta);
    // símbolo SJ ocupando o fundo inteiro: contorno pontilhado (o caminho todo)
    // e contorno contínuo que vai sendo desenhado conforme a pessoa avança
    const sj = document.createElementNS(NS, 'svg'); sj.setAttribute('viewBox', window.SIMBOLO_SJ.viewBox); sj.setAttribute('class', 'simbolo'); sj.setAttribute('aria-hidden', 'true'); sj.setAttribute('preserveAspectRatio', 'none');
    tracosSJ = [];
    window.SIMBOLO_SJ.paths.forEach((pd) => {
      const preench = document.createElementNS(NS, 'path'); preench.setAttribute('d', pd); preench.setAttribute('class', 'sj-preench');
      const pont = document.createElementNS(NS, 'path'); pont.setAttribute('d', pd); pont.setAttribute('class', 'sj-rastro');
      const traco = document.createElementNS(NS, 'path'); traco.setAttribute('d', pd); traco.setAttribute('class', 'sj-traco');
      sj.append(preench, pont, traco); tracosSJ.push(traco);
    });
    f.append(sj, svg);
    comprimento = caminho.getTotalLength();
    tracosSJ.forEach((p) => { p._c = p.getTotalLength(); p.style.strokeDasharray = p._c; p.style.transition = 'none'; });
    caminho.style.strokeDasharray = comprimento;
    caminho.style.transition = 'none'; atualizarFundo(); caminho.getBoundingClientRect(); caminho.style.transition = '';
    tracosSJ.forEach((p) => { p.style.transition = ''; });
  }
  function atualizarFundo() {
    if (!caminho) return;
    const frac = atual === 0 ? 0.03 : Math.min(1, atual / (SEQ.length - 1));
    caminho.style.strokeDashoffset = comprimento * (1 - frac);
    tracosSJ.forEach((p) => { p.style.strokeDashoffset = p._c * (1 - frac); });
    const p = caminho.getPointAtLength(comprimento * frac);
    [ponta, halo].forEach((c) => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); });
    document.body.classList.toggle('no-inicio', atual === 0);
  }
  let tmRes;
  addEventListener('resize', () => { clearTimeout(tmRes); tmRes = setTimeout(montarFundo, 200); });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    document.documentElement.style.setProperty('--mx', ((e.clientX / innerWidth - .5) * -18) + 'px');
    document.documentElement.style.setProperty('--my', ((e.clientY / innerHeight - .5) * -14) + 'px');
  });

  // ---------- render ----------
  function render() {
    const t = SEQ[atual];
    document.body.classList.toggle('sem-moldura', t.tipo === 'inicio');
    const p = palco(); p.innerHTML = '';
    const fn = t.tipo === 'inicio' ? telaInicio : t.tipo === 'resumo' ? telaResumo : RT.telas[t.tipo];
    p.append(fn(t));
    atualizarMoldura(); atualizarFundo(); mostrarQuem();
    window.scrollTo(0, 0);
    const foco = p.querySelector('h1, h2'); if (foco) { foco.setAttribute('tabindex', '-1'); foco.focus({ preventScroll: true }); }
  }
  RT.irPara = function (i) {
    atual = Math.max(0, Math.min(SEQ.length - 1, i));
    if (atual > 0) { RT.estado.posicao = atual; if (RT.modo === 'local') RT.salvarAgora(); }
    fecharMenu(); render();
  };
  RT.avancar = () => RT.irPara(atual + 1);
  RT.voltar = () => RT.irPara(atual - 1);

  function atualizarMoldura() {
    const t = SEQ[atual];
    const onde = document.getElementById('onde');
    if (t.cap) onde.textContent = `${t.cap.num} de ${RT.capitulos.length}`;
    else onde.textContent = t.tipo === 'resumo' ? 'minha história' : t.tipo === 'encerramento' ? 'para encerrar' : '';
    document.getElementById('btVoltar').disabled = atual <= 1;
    const prox = document.getElementById('btAvancar');
    prox.classList.toggle('oculto', atual >= SEQ.length - 1);
    prox.querySelector('span').textContent = t.tipo === 'carta' ? 'Concluir' : 'Continuar';
    RT.avisarSalvo();
  }

  // ---------- menu ----------
  function preenchido(cap) {
    const e = RT.estado;
    const ids = [];
    cap.telas.forEach((t) => { ['id', 'idNota', 'idPalavras'].forEach((k) => t[k] && ids.push(t[k])); });
    let n = ids.some((id) => { const v = e.r[id]; return v && typeof v === 'object' && !Array.isArray(v) ? v.nota != null || tem(v.porque) : tem(v); });
    if (cap.id === 'c4') n = n || tem(e.antesAgora);
    if (cap.id === 'c5') n = n || e.valores.selecionados.length > 0;
    if (cap.id === 'c6') n = n || e.roda.areas.some((a) => a.nota != null);
    if (cap.id === 'c7') n = tem(e.cartoes);
    if (cap.id === 'c8') n = n || tem(e.rotina);
    if (cap.id === 'c9') n = e.metas.length > 0;
    if (cap.id === 'c10') n = tem(e.carta);
    return n;
  }
  function montarMenu() {
    const nav = document.getElementById('listaCapitulos'); nav.innerHTML = '';
    const t = SEQ[atual];
    RT.capitulos.forEach((cap) => nav.append(h('button', { type: 'button', class: 'item-cap' + (t.cap === cap ? ' atual' : ''), onClick: () => RT.irPara(cap.inicioSeq) },
      h('span', { class: 'n' }, String(cap.num)), h('span', { class: 't' }, cap.titulo), preenchido(cap) ? h('span', { class: 'feito', title: 'Com respostas' }) : h('span'))));
    nav.append(h('div', { class: 'separador' }));
    [['resumo', 'Minha história em 2026, meus caminhos para 2027'], ['encerramento', 'Mensagem de encerramento']].forEach(([k, r]) => nav.append(h('button', { type: 'button', class: 'item-cap', onClick: () => RT.irPara(RT.indiceDe(k)) }, h('span', { class: 'n' }, '·'), h('span', { class: 't' }, r), h('span'))));
    nav.append(h('button', { type: 'button', class: 'item-cap', onClick: () => RT.irPara(0) }, h('span', { class: 'n' }, '·'), h('span', { class: 't' }, 'Página inicial'), h('span')));
  }
  function abrirMenu() { montarMenu(); const g = document.getElementById('gaveta'); g.classList.add('aberta'); g.setAttribute('aria-hidden', 'false'); document.getElementById('veu').classList.add('aberto'); setTimeout(() => g.querySelector('.bt-fechar').focus(), 50); }
  function fecharMenu() { const g = document.getElementById('gaveta'); if (!g) return; g.classList.remove('aberta'); g.setAttribute('aria-hidden', 'true'); document.getElementById('veu').classList.remove('aberto'); }

  // ---------- privacidade e exclusão ----------
  RT.mostrarPrivacidade = function () {
    RT.janela({ titulo: 'Como suas respostas são guardadas', corpo: h('div', {},
      h('p', {}, 'Tudo o que você escreve fica apenas neste navegador, neste dispositivo. Nada é enviado automaticamente para servidores, para a psicóloga ou para qualquer outra pessoa. As respostas só saem deste dispositivo se você mesma(o) baixar o arquivo e enviá-lo. Não há rastreamento, análise de comportamento nem uso de inteligência artificial sobre o que você escreve.'),
      h('p', {}, h('b', {}, 'Sessão temporária: '), 'as respostas ficam só na memória desta aba. Ao fechar ou recarregar a página, elas são perdidas.'),
      h('p', {}, h('b', {}, 'Salvar neste dispositivo: '), 'as respostas ficam no armazenamento local do navegador, para você continuar depois. Esse armazenamento ', h('b', {}, 'não é criptografado'), ': qualquer pessoa que use este mesmo navegador, neste mesmo computador ou celular, pode conseguir ver o que foi escrito.'),
      h('p', {}, 'Por isso, evite salvar em dispositivos compartilhados ou públicos. Se precisar usar um deles, prefira a sessão temporária e, ao terminar, use “Apagar todos os meus dados”.'),
      h('p', {}, 'Limpar os dados de navegação, usar uma janela anônima ou trocar de navegador também pode apagar ou esconder as respostas salvas. Para guardar uma cópia, você pode baixar o arquivo das suas respostas ou exportar o PDF.'),
      h('p', {}, 'O PDF é gerado pelo próprio navegador, no seu dispositivo, sem envio a terceiros. Depois de salvo, é um arquivo comum: guarde-o em um lugar seguro.'),
      h('p', {}, 'Não é necessário informar nome, CPF, telefone ou e-mail. O nome no PDF é opcional.')) });
  };
  RT.confirmarApagar = async function () {
    const ok = await RT.janela({ titulo: 'Apagar todos os seus dados?', corpo: h('div', {}, h('p', {}, 'Todas as respostas, a Roda da Vida, os valores, os objetivos e a carta serão apagados deste dispositivo.'), h('p', {}, h('b', {}, 'Essa ação não pode ser desfeita.'), ' Se quiser guardar uma cópia antes, exporte o PDF ou baixe o arquivo das respostas.')),
      botoes: [{ texto: 'Cancelar', valor: false }, { texto: 'Apagar tudo', valor: true, classe: 'bt-primario' }] });
    if (!ok) return;
    RT.apagarTudo(); RT.modo = null; atual = 0; render();
    RT.aviso('Todos os dados foram apagados deste dispositivo.');
  };

  // ---------- tela inicial ----------
  function telaInicio() {
    const salvo = RT.temSalvo();
    let modo = RT.paciente && RT.armazenamentoDisponivel ? 'local' : 'temporario';
    const campoNome = h('input', { class: 'escrita campo-nome', type: 'text', maxlength: 60, autocomplete: 'off', 'aria-label': RT.paciente ? 'Seu nome' : 'Nome do paciente', placeholder: RT.paciente ? 'Seu nome ou como a psicóloga te chama' : 'Nome do paciente' });
    const opcao = (k, titulo, texto) => {
      const b = h('button', { type: 'button', class: 'modo' + (modo === k ? ' marcado' : ''), 'aria-pressed': String(modo === k), disabled: k === 'local' && !RT.armazenamentoDisponivel }, h('b', {}, titulo), h('span', {}, texto));
      b.addEventListener('click', () => { modo = k; [...b.parentNode.children].forEach((x) => { const on = x === b; x.classList.toggle('marcado', on); x.setAttribute('aria-pressed', String(on)); }); });
      return b;
    };
    const iniciar = () => {
      const nome = campoNome.value.trim();
      if (!nome) { RT.aviso(RT.paciente ? 'Escreva seu nome para a psicóloga saber de quem são as respostas.' : 'Escreva o nome do paciente.'); campoNome.focus(); return; }
      RT.iniciarNovo(modo); RT.estado.nome = nome; RT.alterou(); RT.irPara(1);
    };
    const continuar = () => { RT.carregarSalvo(); RT.irPara(RT.estado.posicao > 0 ? RT.estado.posicao : 1); };
    const arquivo = h('input', { type: 'file', accept: '.json,application/json', class: 'oculto' });
    arquivo.addEventListener('change', async () => {
      const f = arquivo.files[0]; if (!f) return;
      try { await RT.lerArquivo(f); RT.modo = modo; if (modo === 'local') RT.salvarAgora(); RT.aviso(RT.estado.nome ? `Respostas de ${RT.estado.nome} abertas.` : 'Respostas carregadas.'); RT.irPara(RT.estado.posicao > 0 ? RT.estado.posicao : 1); }
      catch (e) { RT.janela({ titulo: 'Não foi possível abrir o arquivo', corpo: h('p', {}, e.message && e.message.startsWith('Este arquivo') ? e.message : 'O arquivo escolhido não pôde ser lido.') }); }
      arquivo.value = '';
    });
    const emAndamento = RT.modo && RT.estado.atualizadoEm;
    let acoes;
    if (emAndamento) acoes = h('div', { class: 'retomar' }, h('p', {}, 'Você tem uma retrospectiva aberta nesta aba.'), h('button', { class: 'bt bt-primario', onClick: () => RT.irPara(RT.estado.posicao > 0 ? RT.estado.posicao : 1) }, 'Voltar para onde parei', RT.icone('seta')));
    else if (salvo) acoes = h('div', { class: 'retomar' }, h('p', {}, `Há uma retrospectiva salva neste dispositivo${salvo.estado.atualizadoEm ? ', atualizada em ' + RT.dataPorExtenso(salvo.estado.atualizadoEm) : ''}.`),
      h('div', { class: 'acoes-inicio' }, h('button', { class: 'bt bt-primario', onClick: continuar }, 'Continuar de onde parei', RT.icone('seta')), h('button', { class: 'bt-texto', onClick: RT.confirmarApagar }, 'Apagar e começar do zero')));
    else acoes = [
      h('div', { class: 'rotulo suave', style: { marginBottom: '10px' } }, 'Como prefere guardar suas respostas?'),
      h('div', { class: 'escolha-modo' },
        opcao('local', 'Salvar neste dispositivo', 'Para continuar depois. Fica no navegador, sem criptografia. Evite em aparelhos compartilhados.'),
        opcao('temporario', 'Sessão temporária', 'Nada fica guardado. Ao fechar a página, as respostas são apagadas.')),
      h('div', { class: 'acoes-inicio', style: { marginTop: '18px' } },
        h('button', { class: 'bt bt-primario', onClick: iniciar }, RT.paciente ? 'Começar' : 'Começar em branco', RT.icone('seta')),
        RT.paciente ? h('button', { class: 'bt-texto', onClick: () => arquivo.click() }, 'Abrir um arquivo de respostas') : null)];
    if (RT.encerrada() && !emAndamento && !salvo) acoes = h('div', { class: 'retomar' },
      h('p', {}, h('b', {}, 'A Retrospectiva 2026 foi encerrada em 1º de fevereiro de 2027.')),
      h('p', {}, 'Não é mais possível começar uma nova. Se você tem respostas para enviar, fale com a sua psicóloga.'));
    else if (!emAndamento && !salvo) acoes.unshift(
      h('label', { class: 'rotulo suave', style: { display: 'block', marginBottom: '8px' } }, RT.paciente ? 'Seu nome' : 'Paciente'), campoNome,
      h('p', { class: 'dica', style: { margin: '8px 0 22px' } }, RT.paciente ? 'Serve para a psicóloga saber de quem são as respostas. Pode ser o primeiro nome.' : 'Aparece no topo da tela e no nome do arquivo.'));
    if (!RT.paciente && !emAndamento) acoes = [
      h('div', { class: 'abrir-paciente' },
        h('p', { class: 'rotulo suave', style: { margin: '0 0 10px' } }, 'Respostas enviadas pelo paciente'),
        h('button', { class: 'bt bt-primario', onClick: () => { modo = 'temporario'; arquivo.click(); } }, 'Abrir respostas de um paciente', RT.icone('seta')),
        h('p', { class: 'dica', style: { margin: '10px 0 0' } }, 'Abre o arquivo .json que o paciente enviou. Nada fica gravado neste computador: ao terminar, gere o PDF e, se quiser guardar a revisão, use "Salvar arquivo revisado".')),
      h('div', { class: 'separador-inicio' }, h('span', {}, 'ou preencher aqui na consulta')),
      acoes];
    return h('section', { class: 'tela inicio', 'data-capa': 'c' },
      h('div', {},
        h('div', { class: 'cap-rot' }, 'Retrospectiva terapêutica'),
        h('h1', { class: 'titulo-capa' },
          h('span', { class: 'l1' }, 'Retrospectiva'),
          h('span', { class: 'l2' }, h('b', {}, '2026'),
            h('span', { class: 'ligacao', 'aria-hidden': 'true' }),
            h('span', { class: 'ano' }, h('span', { class: 'ano-c' }, 'construindo '), h('span', { class: 'ano-n' }, '2027')))),
      ),
      h('div', { class: 'folha' },
        h('div', { class: 'mensagem' }, RT.textos.boasVindas.map((p) => h('p', {}, p))),
        h('p', { class: 'aviso' }, RT.textos.aviso),
        RT.paciente && !RT.encerrada() ? h('p', { class: 'aviso aviso-casa' }, RT.textos.avisoCasa) : null,
        acoes, arquivo,
        h('div', { style: { marginTop: '14px' } }, h('button', { class: 'bt-texto', onClick: RT.mostrarPrivacidade }, 'Como e onde minhas respostas são guardadas'))));
  }

  // ---------- resumo final ----------
  function telaResumo() {
    const e = RT.estado, r = e.r;
    const blocos = [];
    const bloco = (cls, rot, ...conteudo) => blocos.push(h('div', { class: 'cartao bloco-r ' + cls }, h('span', { class: 'rotulo' }, rot), conteudo));
    const txt = (v) => (tem(v) ? h('p', {}, v) : null);
    const lista = (arr) => h('ul', {}, arr.filter(tem).map((x) => h('li', {}, x)));

    const nota = r['c1.nota'];
    if (nota && (nota.nota != null || tem(nota.porque))) bloco('b4 terra', 'Minha nota para 2026', nota.nota != null ? h('div', { class: 'nota-r' }, String(nota.nota), h('span', { style: { fontSize: '22px', opacity: .7 } }, ' / 10')) : null, tem(nota.porque) ? h('p', { style: { marginTop: '12px' } }, nota.porque) : null);
    if (tem(r['c1.palavras'])) bloco('b8', '2026 em três palavras', h('div', { class: 'palavras-r' }, r['c1.palavras'].filter(tem).map((p) => h('span', {}, p))));
    if (tem(r['c1.conquistas'])) bloco('', 'O que conquistei', txt(r['c1.conquistas']));
    if (tem(r['c1.desafios'])) bloco('', 'Meu maior desafio', txt(r['c1.desafios']));
    if (tem(r['c1.memorias'])) bloco('b12', 'Memórias de 2026', txt(r['c1.memorias']));
    if (tem(r['c2.orgulho'])) bloco('', 'Minha evolução pessoal', txt(r['c2.orgulho']));
    if (tem(r['c4.compreende']) || tem(r['c4.mudancas'])) bloco('escuro', 'Aprendizados da terapia', txt(r['c4.compreende']), txt(r['c4.mudancas']));
    const V = e.valores;
    if (V.prioritarios.length) bloco('b4', 'Valores prioritários', lista(V.prioritarios));
    else if (V.selecionados.length) bloco('b4', 'Valores com que me identifico', h('p', {}, V.selecionados.join(', ')));
    if (e.roda.areas.some((a) => a.nota != null)) {
      const svg = RT.desenharRoda(e.roda.areas); svg.style.maxWidth = '340px';
      bloco('b8', 'Minha Roda da Vida', h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px', alignItems: 'center' } }, svg,
        h('ol', { style: { margin: 0, paddingLeft: '20px', fontSize: '14.5px' } }, e.roda.areas.map((a) => h('li', {}, (a.nome || 'Área sem nome') + ': ' + (a.nota == null ? 'sem nota' : a.nota + '/10'))))));
    }
    RT.cartoesC7.forEach((c, i) => { const it = (e.cartoes[c.id] || []).filter(tem); if (it.length) bloco(['escuro', '', '', 'terra'][i], c.titulo, lista(it)); });
    const prioAreas = e.roda.prioritarias.map((id) => e.roda.areas.find((a) => a.id === id)).filter(Boolean).map((a) => a.nome || 'Área sem nome');
    if (prioAreas.length || tem(r['c6.priorizar']) || tem(r['c8.viver'])) bloco('b12', 'Prioridades para 2027', prioAreas.length ? h('p', {}, h('b', {}, 'Áreas: '), prioAreas.join(', ')) : null, txt(r['c6.priorizar']), txt(r['c8.viver']));
    if (e.metas.length) bloco('b12', 'Meus objetivos para 2027', h('div', { class: 'fluxo-lista' }, RT.agruparMetas().flatMap((g) => g.metas).map(RT.fluxoMeta)));
    if (tem(r['c8.palavra'])) bloco('b4 terra', 'Minha palavra para 2027', h('div', { class: 'palavra-r' }, r['c8.palavra']));
    if (tem(e.carta)) bloco(tem(r['c8.palavra']) ? 'b8' : 'b12', 'Carta para dezembro de 2027', h('p', { class: 'manus', style: { fontSize: '22px', color: 'var(--terracota)' } }, RT.textos.cartaInicio), h('p', {}, e.carta), h('p', { class: 'manus', style: { fontSize: '20px', color: 'var(--terracota)', textAlign: 'right' } }, RT.textos.cartaFim.join(' ')));

    return h('section', { class: 'tela resumo' },
      h('div', { class: 'resumo-capa' }, h('div', { class: 'cap-rot' }, '2026 · 2027'), h('h2', { class: 'q' }, 'Minha história em ', h('b', {}, '2026'), ', meus caminhos para ', h('b', {}, '2027'), h('span', { class: 'ponto' }, '.')),
        h('p', { class: 'intro-cap' }, 'Aqui aparece apenas o que você escreveu, do jeito que escreveu. Para mudar algo, use o menu de capítulos.'),
        RT.paciente
          ? h('div', { class: 'resumo-acoes' },
            h('button', { class: 'bt bt-primario', onClick: RT.enviarParaPsicologa }, 'Enviar para a psicóloga'),
            h('button', { class: 'bt-texto', onClick: RT.confirmarApagar }, 'Apagar todos os meus dados'))
          : h('div', { class: 'resumo-acoes' },
            h('button', { class: 'bt bt-primario', onClick: () => RT.exportarPDF() }, RT.icone('pdf'), 'PDF completo'),
            h('button', { class: 'bt bt-contorno', onClick: () => RT.exportarPDF('carta') }, RT.icone('pdf'), 'PDF da carta'),
            h('button', { class: 'bt bt-contorno', onClick: RT.baixarArquivo }, 'Salvar arquivo revisado'),
            h('button', { class: 'bt-texto', onClick: RT.confirmarApagar }, 'Apagar estes dados deste computador'))),
      blocos.length ? h('div', { class: 'mosaico' }, blocos) : h('div', { class: 'vazio' }, 'Ainda não há respostas para mostrar. Você pode voltar aos capítulos quando quiser.'));
  }

  // ---------- inicialização ----------
  async function trocarModo() {
    const local = RT.modo === 'local';
    const ok = await RT.janela({ titulo: local ? 'Passar para sessão temporária?' : 'Salvar neste dispositivo?',
      corpo: local ? h('p', {}, 'As respostas salvas neste navegador serão apagadas do armazenamento local. Elas continuam nesta aba até você fechá-la.') : h('div', {}, h('p', {}, 'As respostas passarão a ficar guardadas no armazenamento local deste navegador, sem criptografia, para você continuar depois.'), h('p', {}, 'Evite essa opção em dispositivos compartilhados.')),
      botoes: [{ texto: 'Cancelar', valor: false }, { texto: local ? 'Usar sessão temporária' : 'Salvar neste dispositivo', valor: true, classe: 'bt-primario' }] });
    if (!ok) return;
    RT.definirModo(local ? 'temporario' : 'local');
    RT.aviso(local ? 'Sessão temporária: nada fica salvo.' : 'Respostas salvas neste dispositivo.');
  }
  function atualizarRotuloModo() { const b = document.getElementById('mModo'); if (b) b.textContent = RT.modo === 'local' ? 'Mudar para sessão temporária' : 'Salvar neste dispositivo'; }
  const avisarOriginal = RT.avisarSalvo;
  RT.avisarSalvo = function (st) { avisarOriginal(st); atualizarRotuloModo(); };

  // ---------- envio para a psicóloga (versão do paciente) ----------
  // Data de encerramento da versão da paciente (mês 1 = fevereiro). Depois dela não dá para começar uma nova.
  RT.encerraEm = new Date(2027, 1, 1);
  RT.encerrada = () => RT.paciente && new Date() >= RT.encerraEm;

  RT.enviarParaPsicologa = async function () {
    // No celular, abre a tela de compartilhar (WhatsApp, e-mail...). Onde não houver, baixa o arquivo.
    const { blob, nome } = RT.arquivoRespostas();
    const file = typeof File === 'function' ? new File([blob], nome, { type: 'application/json' }) : null;
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Retrospectiva 2026' }); RT.aviso('Arquivo compartilhado. Confira se chegou para a psicóloga.'); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    RT.baixarArquivo();
    await RT.janela({ titulo: 'Arquivo salvo', corpo: h('div', {},
      h('p', {}, 'Suas respostas foram salvas em um arquivo que começa com ', h('b', {}, '"retrospectiva-2026"'), ' e termina em ', h('b', {}, '.json'), '. Ele fica na pasta de downloads (no celular, em Arquivos ou Downloads).'),
      h('p', {}, h('b', {}, 'Envie esse arquivo para a sua psicóloga'), ' pelo canal que vocês combinaram, como WhatsApp ou e-mail. Confira o contato antes de enviar.'),
      h('p', {}, 'Na consulta, vocês revisam e completam as respostas, e o PDF final é feito lá.'),
      h('p', { class: 'dica' }, 'Se mudar alguma resposta depois, envie de novo: o arquivo mais recente substitui o anterior.')) });
  };
  function mostrarQuem() {
    let el = document.getElementById('quem');
    if (!el) { el = h('span', { id: 'quem', class: 'quem' }); document.querySelector('.topo .espaco').after(el); }
    el.textContent = RT.estado.nome ? (RT.paciente ? RT.estado.nome : 'Paciente: ' + RT.estado.nome) : '';
  }

  document.addEventListener('DOMContentLoaded', () => {
    RT.paciente = window.RT_VERSAO === 'paciente'; RT.versao = RT.paciente ? 'paciente' : 'consultorio';
    document.body.classList.add('versao-' + RT.versao);
    if (RT.paciente) { const m = document.getElementById('mPdf'); m.textContent = 'Enviar para a psicóloga'; m.id = 'mEnviar'; m.addEventListener('click', () => { fecharMenu(); RT.enviarParaPsicologa(); }); document.getElementById('mArquivo').remove(); }
    else document.getElementById('mArquivo').textContent = 'Salvar arquivo revisado';
    const $ = (id) => document.getElementById(id);
    $('btMenu').addEventListener('click', abrirMenu);
    $('btFecharMenu').addEventListener('click', fecharMenu);
    $('veu').addEventListener('click', fecharMenu);
    $('btVoltar').addEventListener('click', RT.voltar);
    $('btAvancar').addEventListener('click', RT.avancar);
    $('btInicio').addEventListener('click', () => RT.irPara(0));
    $('mPrivacidade').addEventListener('click', () => { fecharMenu(); RT.mostrarPrivacidade(); });
    $('mModo').addEventListener('click', () => { fecharMenu(); trocarModo(); });
    if ($('mArquivo')) $('mArquivo').addEventListener('click', () => { fecharMenu(); RT.baixarArquivo(); });
    if ($('mPdf')) $('mPdf').addEventListener('click', () => { fecharMenu(); RT.exportarPDF(); });
    $('mApagar').addEventListener('click', () => { fecharMenu(); RT.confirmarApagar(); });
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') fecharMenu(); });
    window.addEventListener('beforeunload', (ev) => {
      if (RT.modo === 'temporario' && RT.estado.atualizadoEm) { ev.preventDefault(); ev.returnValue = ''; }
      if (RT.modo === 'local') RT.salvarAgora();
    });
    montarFundo(); render();
  });
})();
