/* =========================================================
   CONTEÚDO — Retrospectiva 2026 | Construindo 2027
   Versão enxuta (2026-12-10): uma pergunta central por tela,
   com pistas para aprofundar. As pistas são sugestões de
   reflexão, não campos obrigatórios.
   Palavras entre **asteriscos** aparecem em negrito no título.
   Para mudar um texto, edite só este arquivo.
   ========================================================= */
window.RT = window.RT || {};

RT.textos = {
  titulo: 'Retrospectiva 2026',
  subtitulo: 'Um olhar para o que vivi, quem me tornei e o que desejo construir.',
  boasVindas: [
    'Antes de começar um novo ano, quero convidar você a olhar com atenção e carinho para tudo aquilo que viveu até aqui.',
    'Nem todos os anos são marcados apenas por conquistas. Alguns nos desafiam, nos transformam, exigem mudanças e nos ensinam coisas que jamais imaginávamos precisar aprender.',
    'Este é um espaço para reconhecer sua trajetória, compreender quem você é hoje e refletir sobre a vida que deseja continuar construindo.',
    'Não existem respostas certas ou erradas. Existe a sua história, com todas as suas particularidades.'
  ],
  avisoCasa: 'Responda no seu tempo, em quantos dias precisar: suas respostas ficam guardadas neste aparelho. Quando quiser, toque em "Enviar para a psicóloga" (no menu Capítulos ou no final) e mande o arquivo para ela. Na consulta, vocês revisam tudo.',
  aviso: 'Este é um recurso complementar de reflexão, utilizado no contexto do processo terapêutico. Ele não faz avaliações, diagnósticos nem interpretações das suas respostas.',
  encerramento: [
    'Você não precisa ter vivido um ano perfeito para reconhecer o valor da sua trajetória.',
    'Existem conquistas que ninguém vê, mudanças que acontecem silenciosamente e desafios que exigem muito mais de nós do que conseguimos expressar.',
    'Que você consiga levar consigo aquilo que aprendeu, reconhecer os caminhos que percorreu e construir um novo ano respeitando suas necessidades, seus valores e suas possibilidades.',
    'Que 2027 não seja apenas sobre aquilo que você deseja alcançar, mas também sobre a maneira como deseja viver.'
  ],
  assinatura: ['Com carinho,', 'Samara Junges', 'Psicóloga | CRP 12/22289'],
  rodape: 'Samara Junges | Psicóloga | CRP 12/22289',
  cartaIntro: [
    'Antes de encerrar este momento, quero convidar você a escrever uma carta para a pessoa que estará lendo estas palavras daqui a um ano.',
    'Conte a ela quem você é hoje, o que está vivendo, quais são seus sonhos, seus medos e suas expectativas.',
    'Escreva sobre aquilo que deseja construir, mas também sobre como espera se tratar ao longo dessa jornada.',
    'O que você deseja que ela tenha vivido? O que espera que tenha aprendido? O que gostaria que ela nunca esquecesse, independentemente de como tenha sido o ano?'
  ],
  cartaInicio: 'Querida eu de dezembro de 2027...',
  cartaFim: ['Com carinho,', 'minha versão de dezembro de 2026.'],
  dicaPistas: 'As perguntas menores são só pistas. Responda do seu jeito, no seu tempo, e pule o que não fizer sentido.'
};

RT.valoresBase = ['Autonomia', 'Liberdade', 'Segurança', 'Família', 'Amor', 'Amizade', 'Honestidade', 'Respeito', 'Responsabilidade', 'Lealdade', 'Autenticidade', 'Coragem', 'Conhecimento', 'Aprendizado', 'Criatividade', 'Saúde', 'Autocuidado', 'Equilíbrio', 'Compaixão', 'Espiritualidade', 'Justiça', 'Generosidade', 'Independência', 'Conexão', 'Estabilidade', 'Desenvolvimento pessoal', 'Diversão', 'Tranquilidade', 'Cooperação', 'Perseverança'];

RT.areasBase = ['Saúde física', 'Saúde mental e emocional', 'Relacionamento amoroso', 'Relações familiares', 'Amizades e vida social', 'Vida profissional ou acadêmica', 'Vida financeira', 'Lazer e descanso', 'Desenvolvimento pessoal', 'Autocuidado e relação consigo mesma'];

RT.rotinaMomentos = [
  { id: 'manhas', rot: 'Manhãs' },
  { id: 'trabalho', rot: 'Trabalho ou estudo' },
  { id: 'descanso', rot: 'Descanso' },
  { id: 'relacionamentos', rot: 'Relacionamentos' },
  { id: 'lazer', rot: 'Lazer' },
  { id: 'autocuidado', rot: 'Autocuidado' },
  { id: 'finsDeSemana', rot: 'Finais de semana' }
];

RT.cartoesC7 = [
  { id: 'levar', titulo: 'O que quero levar comigo', pergunta: 'Aprendizados, hábitos, experiências e relações que desejo preservar.' },
  { id: 'deixar', titulo: 'O que quero deixar para trás', pergunta: 'Padrões, cobranças ou expectativas que não desejo continuar alimentando.' },
  { id: 'repetir', titulo: 'O que quero que se repita', pergunta: 'Momentos, escolhas e acontecimentos de 2026 que desejo viver de novo.' },
  { id: 'transformar', titulo: 'O que quero transformar', pergunta: 'O que ainda desejo desenvolver ou fazer de maneira diferente.' }
];

RT.colunasAntesAgora = [
  { k: 'antes', r: 'Como eu costumava pensar, sentir ou agir' },
  { k: 'agora', r: 'Como percebo e lido com isso hoje' },
  { k: 'contribuiu', r: 'O que contribuiu para essa mudança' },
  { k: 'desenvolver', r: 'O que ainda desejo desenvolver' }
];

// Ficha do objetivo (capítulo 9), enxuta
RT.camposMeta = [
  { id: 'area', rot: 'Área da vida', tipo: 'area' },
  { id: 'nome', rot: 'Meu objetivo', tipo: 'curto' },
  { id: 'hoje', rot: 'Onde estou hoje', tipo: 'longo' },
  { id: 'chegar', rot: 'Onde desejo chegar', tipo: 'longo' },
  { id: 'porque', rot: 'Por que isso importa para mim', tipo: 'longo' },
  { id: 'valores', rot: 'Valores ligados a esse objetivo', tipo: 'valores' },
  { id: 'passos', rot: 'Como vou caminhar: primeiro passo e ações concretas', tipo: 'longo', dica: 'O que depende de mim? De que apoio ou recursos posso precisar?' },
  { id: 'obstaculos', rot: 'Obstáculos possíveis e como posso lidar com eles', tipo: 'longo' },
  { id: 'progresso', rot: 'Como vou saber que estou avançando', tipo: 'longo' },
  { id: 'prazo', rot: 'Prazo estimado', tipo: 'curto' }
];

RT.capitulos = [
  {
    id: 'c1', num: 1, titulo: 'Meu 2026',
    intro: 'Antes de pensar no que vem pela frente, reserve um momento para reconhecer tudo aquilo que fez parte da sua história neste ano.',
    telas: [
      { tipo: 'notaPalavras', idNota: 'c1.nota', idPalavras: 'c1.palavras', q: 'Que **nota** você daria para o seu 2026?', pistas: ['De 0 a 10. Não existe nota certa.', 'Por que essa nota?'] },
      { tipo: 'reflexao', id: 'c1.conquistas', q: 'O que você **conquistou** em 2026?', pistas: ['Pense nas metas que planejou e também no que conquistou sem ter planejado.', 'Qual dessas conquistas foi a mais significativa?', 'Por que ela foi importante para você?'] },
      { tipo: 'reflexao', id: 'c1.memorias', q: 'Que **momentos** você quer guardar deste ano?', pistas: ['Qual momento você gostaria de viver novamente?', 'Do que você mais deseja se lembrar quando pensar em 2026?'] },
      { tipo: 'reflexao', id: 'c1.desafios', q: 'Qual foi o seu maior **desafio** em 2026?', pistas: ['O que aconteceu que você jamais imaginou?', 'O que você esperava que acontecesse, mas não aconteceu?'] },
      { tipo: 'reflexao', id: 'c1.controle', q: 'O que estava sob o seu **controle**, e o que não dependia só de você?', pistas: ['O que dificultou a realização das suas expectativas?', 'O que você pôde escolher, e o que precisou aceitar?'] }
    ]
  },
  {
    id: 'c2', num: 2, titulo: 'Minha relação comigo mesma',
    intro: 'Para além daquilo que aconteceu ao seu redor, como foi estar consigo mesma ao longo deste ano?',
    telas: [
      { tipo: 'reflexao', id: 'c2.orgulho', q: 'Do que você se **orgulha** em si mesma este ano?', pistas: ['Qual foi a coisa mais importante que você fez por si?', 'Em quais aspectos percebe que amadureceu?', 'O que conseguiu melhorar em você?'] },
      { tipo: 'reflexao', id: 'c2.limites', q: 'Como você cuidou das suas **necessidades** e dos seus **limites**?', pistas: ['Em quais momentos conseguiu se respeitar?', 'O que gostaria de ter feito de maneira diferente?'] },
      { tipo: 'bilhete', id: 'c2.carta', q: 'Um **bilhete** para você mesma', saudacao: 'Querida eu,', pistas: ['Se pudesse pedir desculpas a si mesma por algo que fez ou pela forma como se tratou, o que diria?', 'Pelo que gostaria de se agradecer?', 'O que diria à sua versão de janeiro de 2026?'] }
    ]
  },
  {
    id: 'c3', num: 3, titulo: 'As relações da minha história',
    intro: 'As pessoas que fazem parte da nossa vida também influenciam a maneira como vivemos, sentimos e atravessamos nossas experiências.',
    telas: [
      { tipo: 'reflexao', id: 'c3.pessoas', q: 'Quem esteve **presente** no seu 2026?', pistas: ['Quem tornou o seu ano mais leve ou mais significativo?', 'Em quais relações você se sentiu acolhida, respeitada e apoiada?'], dica: 'Se preferir, use nomes fictícios, iniciais ou referências como “minha irmã” ou “uma amiga do trabalho”.' },
      { tipo: 'reflexao', id: 'c3.aprendizados', q: 'O que você **aprendeu** sobre as suas relações?', pistas: ['O que conseguiu melhorar na forma de se relacionar?', 'O que gostaria de fazer diferente?', 'Quais relações deseja cultivar e fortalecer em 2027?'] }
    ]
  },
  {
    id: 'c4', num: 4, titulo: 'Minha jornada na terapia', especial: true,
    intro: 'Algumas mudanças acontecem de maneira tão gradual que nem sempre conseguimos perceber o quanto evoluímos. Este é um espaço para reconhecer os passos que você deu ao longo do seu processo terapêutico.',
    telas: [
      { tipo: 'reflexao', id: 'c4.compreende', q: 'O que você **compreende** sobre si hoje que não compreendia antes?', pistas: ['Quais foram os aprendizados mais importantes da terapia em 2026?', 'Qual deles você deseja levar consigo para a vida?'] },
      { tipo: 'reflexao', id: 'c4.mudancas', q: 'O que você consegue **enfrentar** de um jeito diferente?', pistas: ['Situações que antes pareciam muito difíceis.', 'Pensamentos, comportamentos ou padrões que se modificaram.', 'A forma como você lida com as suas emoções.', 'Ferramentas da terapia que você aplica no dia a dia.'] },
      { tipo: 'antesAgora', q: '**Antes** e agora', sub: 'Se quiser, registre situações em que percebe alguma diferença, seja ela grande, pequena ou ainda em construção. Nem toda mudança acontece no mesmo ritmo, e algumas situações podem continuar parecidas.' },
      { tipo: 'reflexao', id: 'c4.trabalhar', q: 'O que você ainda deseja **trabalhar** no seu processo?', pistas: ['Aspectos que ainda pedem cuidado e atenção.', 'O que gostaria de levar para as próximas sessões?'] }
    ]
  },
  {
    id: 'c5', num: 5, titulo: 'Meus valores',
    intro: 'Valores são direções que orientam nossas escolhas e nos ajudam a compreender o que torna a vida significativa. Mais do que alcançar determinados objetivos, importa refletir sobre a maneira como desejamos viver.',
    telas: [
      { tipo: 'valores', q: 'Com quais **valores** você se identifica?', sub: 'Toque para selecionar todos os que fizerem sentido. Depois, se quiser, marque com a estrela até cinco que são prioridade neste momento.' },
      { tipo: 'reflexao', id: 'c5.porque', q: 'Por que esses valores **importam** para você?', pistas: ['O que realmente importa neste momento da sua vida?', 'Quando, em 2026, você sentiu que vivia de acordo com eles?', 'O que recebeu mais da sua atenção, e o que ficou em segundo plano?'] },
      { tipo: 'reflexao', id: 'c5.viver', q: 'Como você deseja **viver** os seus valores em 2027?', pistas: ['Que tipo de pessoa você deseja ser, independentemente das suas conquistas?'] }
    ]
  },
  {
    id: 'c6', num: 6, titulo: 'Minha Roda da Vida',
    intro: 'Avalie, de 0 a 10, o quanto você se sente satisfeita hoje em cada área da sua vida. A roda é um retrato deste momento, não um julgamento.',
    telas: [
      { tipo: 'roda', q: 'Como está a sua **Roda da Vida** hoje?' },
      { tipo: 'reflexao', id: 'c6.satisfacao', q: 'O que **sustenta** as áreas em que você está mais satisfeita?', pistas: ['Quais áreas receberam mais da sua dedicação em 2026?', 'O que contribuiu para essa satisfação?'] },
      { tipo: 'reflexao', id: 'c6.priorizar', chipsRoda: true, q: 'O que você deseja **priorizar** em 2027?', pistas: ['Quais áreas precisam de mais atenção?', 'O que representaria uma melhora significativa e realista nelas?'] }
    ]
  },
  {
    id: 'c7', num: 7, titulo: 'O que levo e o que deixo',
    intro: 'Quatro cartões para olhar o ano por ângulos diferentes. Acrescente quantos itens quiser em cada um.',
    telas: [{ tipo: 'quatroCartoes', q: 'O que **levo** e o que **deixo**' }]
  },
  {
    id: 'c8', num: 8, titulo: 'A vida que desejo construir',
    intro: 'Pensar no próximo ano não significa ter controle sobre tudo aquilo que irá acontecer. Significa reconhecer o que importa para você e escolher, dentro das suas possibilidades, quais direções deseja seguir.',
    telas: [
      { tipo: 'reflexao', id: 'c8.sentir', q: 'Como você deseja se **sentir** ao longo de 2027?', pistas: ['Que tipo de pessoa deseja ser neste próximo ano?'] },
      { tipo: 'rotina', q: 'Como seria a sua **rotina** desejada?', sub: 'Não é uma agenda rígida: é um jeito de imaginar um cotidiano mais alinhado ao que importa para você.' },
      { tipo: 'reflexao', id: 'c8.viver', q: 'O que você deseja **viver** em 2027?', pistas: ['Quais experiências deseja viver?', 'Quais serão as suas principais prioridades?', 'Quais hábitos deseja construir ou fortalecer?'] },
      { tipo: 'reflexao', id: 'c8.cuidar', q: 'Como você vai **cuidar** de si nessa caminhada?', pistas: ['O que deseja fazer por si mesma?', 'Quais limites deseja estabelecer ou preservar?', 'Como poderá se cuidar quando as coisas não saírem conforme o planejado?'] },
      { tipo: 'palavraGuia', id: 'c8.palavra', q: 'Uma **palavra** para orientar o seu 2027.' }
    ]
  },
  {
    id: 'c9', num: 9, titulo: 'Meu plano de ação',
    intro: 'Objetivos possíveis, ligados ao que importa para você. Não é preciso ter muitos: um ou dois caminhos bem cuidados costumam fazer mais sentido do que uma lista longa.',
    telas: [{ tipo: 'metas', q: 'Meus **caminhos** para 2027' }]
  },
  {
    id: 'c10', num: 10, titulo: 'Carta para dezembro de 2027',
    intro: '',
    telas: [{ tipo: 'carta', q: 'Uma carta para a sua versão de **dezembro de 2027**' }]
  }
];
