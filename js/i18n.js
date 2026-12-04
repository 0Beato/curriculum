'use strict';

// Textos da interface em português e inglês.
// Campos de conteúdo podem ser texto simples ou { pt: '...', en: '...' }.

const TEXTOS = {
  pt: {
    titulo_pagina: '{nome} · Currículo',
    idioma: 'Idioma',
    boas_vindas: 'Bem-vindo(a)!',
    intro: 'Este é o currículo de <b>{nome}</b> em forma de cidade. Crie seu personagem para explorar.',
    seu_nome: 'Seu nome',
    nome_placeholder: 'Como quer ser chamado(a)',
    origem: 'De onde você vem?',
    origem_nao_dizer: 'Prefiro não dizer',
    origem_recrutamento: 'Recrutamento / RH',
    origem_trabalho: 'Colega de trabalho',
    origem_faculdade: 'Faculdade',
    origem_linkedin: 'Vim pelo LinkedIn',
    origem_amigo: 'Amigo(a)',
    origem_curioso: 'Só curiosidade',
    pele: 'Pele',
    cabelo: 'Cabelo',
    cor_cabelo: 'Cor do cabelo',
    camisa: 'Camisa',
    calca: 'Calça',
    oculos: 'Óculos',
    tatuagem: 'Tatuagem no braço',
    barba: 'Barba',
    cabelo_curto: 'Curto', cabelo_longo: 'Longo', cabelo_cacheado: 'Cacheado', cabelo_coque: 'Coque', cabelo_careca: 'Careca',
    girar_esq: 'Girar para a esquerda',
    girar_dir: 'Girar para a direita',
    cabelo_ant: 'Cabelo anterior',
    cabelo_prox: 'Próximo cabelo',
    opcao: 'Opção {n}',
    aviso: 'Seu nome e a resposta “de onde você vem” ficam registrados para o dono deste currículo saber quem visitou. Para apagar, é só pedir pelo LinkedIn.',
    entrar: 'Entrar no mundo',
    lista: 'Currículo em lista',
    trocar_avatar: 'Trocar avatar',
    zoom_mais: 'Aproximar',
    zoom_menos: 'Afastar',
    fechar: 'Fechar',
    mapa_aria: 'Mundo do currículo. Use o botão Currículo em lista para ver todo o conteúdo em texto.',
    dica: 'Setas/WASD ou clique para andar · roda do mouse ou +/− para zoom',
    dica_toque: 'Toque no chão para andar · pinça para zoom',
    dica_perto: 'E · ver {nome}',
    dica_perto_toque: 'Toque em {nome} para ver',
    selo_obra: 'Em obra · {p}%',
    selo_terreno: 'Terreno reservado',
    selo_atual: 'Atual',
    selo_pronto: 'Concluído',
    selo_trilha: 'Trilha',
    rot_obra: 'em obra · {p}%',
    rot_terreno: 'terreno reservado',
    rot_atual: 'atual',
    rot_pronto: 'concluído',
    rot_trilha: 'trilha',
    etapas: 'Etapas',
    na_parede: 'Na parede',
    concluida: ' (concluída)',
    pendente: ' (pendente)',
    ver_certificado: 'Ver certificado ↗',
    contato: 'Contato',
    contato_breve: 'Os contatos aparecem aqui em breve.',
    mural: 'Mural de visitas',
    mural_pessoas: 'pessoas já passaram por aqui.',
    mural_visitas: 'visitas',
    mural_amores: 'amaram',
    mural_resumo: '{v} visitas · {c} ♥',
    mural_obrigado: 'Obrigado pela visita, {nome}!',
    em_breve: 'em breve',
    visitantes: '{n} visitantes',
    computador: 'Computador',
    amei: 'Amei!',
    amei_aria: 'Amei este currículo',
    amaram: '{n} pessoas amaram',
    amaram_1: '1 pessoa amou',
    visitantes_1: '1 visitante',
    voce_amou: 'você amou ♥',
    deixe_amor: 'deixe seu ♥',
    computador_titulo: 'O computadorzinho',
    computador_intro: 'Gostou do passeio? Deixa um coração aqui, ele aparece na tela do computador.',
    ja_amou: 'Você já amou este currículo. Obrigado, {nome}! ♥',
    bug: 'Achou um bug?',
    bug_botao: 'Reportar um bug',
    bug_texto: 'Me manda uma mensagem no LinkedIn contando o que aconteceu, em que tela e em qual navegador.',
    bug_link: 'Abrir o LinkedIn ↗',
    obrigado_amor: 'Obrigado! ♥',
    codigo: 'Curioso com o código?',
    codigo_texto: 'Este currículo é código aberto: dá pra ver como a cidade, as obras e a Hebe foram feitas. Se curtir, deixa uma estrela no GitHub!',
    codigo_link: '⭐ Ver no GitHub ↗',
    codigo_curto: 'Código ⭐',
    nova_funcao: 'Nova função',
    nova_funcao_balao: 'Nova função!',
    feliz_natal: 'Feliz Natal!',
    feliz_natal_sub: 'e um ótimo Ano Novo',
    fala_natal: 'Ah, e feliz Natal, {nome}! Que o ano que vem venha cheio de coisa nova.',
    rot_lab: 'sempre em construção',
    selo_lab: 'Sempre em construção',
    selo_novo: 'Novo',
    ultimamente: 'Ultimamente estou mexendo com',
    habilidades: 'Habilidades',
    certificados: 'Certificados e cursos',
    comprovado_por: 'Comprovado por',
    eventos: 'Palestras',
    sobre: 'Sobre mim',
    ver_progresso: 'Ver o progresso',
    ate_logo: 'Até a próxima!',
    continuar: 'Continuar',
    // conversa padrão nas obras ({nome} = visitante, {obra} = prédio, {p} = progresso)
    fala_primeira: [
      'Opa, {nome}! Peraí que eu já desço daqui…',
      'Essa é a minha obra de {obra}. Tô levantando ela tijolo por tijolo, no meu tempo.',
      'Ainda falta bastante parede, mas a base tá ficando firme. E cada dia aparece uma coisinha nova.',
      'Volta daqui um tempo? Aposto que vai ter andar novo pra te mostrar!'
    ],
    fala_retorno: [
      'Olha quem voltou! Que bom te ver de novo, {nome}.',
      'A obra de {obra} tá em {p}% agora. Devagar, mas sem parar.',
      'Fica à vontade pra dar uma olhada. E aparece sempre!'
    ]
  },

  en: {
    titulo_pagina: '{nome} · Résumé',
    idioma: 'Language',
    boas_vindas: 'Welcome!',
    intro: 'This is <b>{nome}</b>’s résumé, built as a little town. Create your character to explore.',
    seu_nome: 'Your name',
    nome_placeholder: 'What should we call you?',
    origem: 'Where are you coming from?',
    origem_nao_dizer: 'Rather not say',
    origem_recrutamento: 'Recruiting / HR',
    origem_trabalho: 'Coworker',
    origem_faculdade: 'College',
    origem_linkedin: 'Came from LinkedIn',
    origem_amigo: 'Friend',
    origem_curioso: 'Just curious',
    pele: 'Skin',
    cabelo: 'Hair',
    cor_cabelo: 'Hair color',
    camisa: 'Shirt',
    calca: 'Pants',
    oculos: 'Glasses',
    tatuagem: 'Arm tattoo',
    barba: 'Beard',
    cabelo_curto: 'Short', cabelo_longo: 'Long', cabelo_cacheado: 'Curly', cabelo_coque: 'Bun', cabelo_careca: 'Bald',
    girar_esq: 'Turn left',
    girar_dir: 'Turn right',
    cabelo_ant: 'Previous hairstyle',
    cabelo_prox: 'Next hairstyle',
    opcao: 'Option {n}',
    aviso: 'Your name and where you came from are recorded so the owner of this résumé knows who visited. To have them deleted, just ask on LinkedIn.',
    entrar: 'Enter the world',
    lista: 'Résumé as a list',
    trocar_avatar: 'Change avatar',
    zoom_mais: 'Zoom in',
    zoom_menos: 'Zoom out',
    fechar: 'Close',
    mapa_aria: 'Résumé world. Use the Résumé as a list button to read all the content as text.',
    dica: 'Arrows/WASD or click to walk · mouse wheel or +/− to zoom',
    dica_toque: 'Tap the ground to walk · pinch to zoom',
    dica_perto: 'E · view {nome}',
    dica_perto_toque: 'Tap {nome} to view',
    selo_obra: 'Under construction · {p}%',
    selo_terreno: 'Reserved lot',
    selo_atual: 'Current',
    selo_pronto: 'Completed',
    selo_trilha: 'Trail',
    rot_obra: 'under construction · {p}%',
    rot_terreno: 'reserved lot',
    rot_atual: 'current',
    rot_pronto: 'completed',
    rot_trilha: 'trail',
    etapas: 'Milestones',
    na_parede: 'On the wall',
    concluida: ' (done)',
    pendente: ' (pending)',
    ver_certificado: 'View certificate ↗',
    contato: 'Contact',
    contato_breve: 'Contact links coming soon.',
    mural: 'Guest board',
    mural_pessoas: 'people have stopped by.',
    mural_visitas: 'visits',
    mural_amores: 'loved it',
    mural_resumo: '{v} visits · {c} ♥',
    mural_obrigado: 'Thanks for visiting, {nome}!',
    em_breve: 'coming soon',
    visitantes: '{n} visitors',
    computador: 'Computer',
    amei: 'Love it!',
    amei_aria: 'I love this résumé',
    amaram: '{n} people loved it',
    amaram_1: '1 person loved it',
    visitantes_1: '1 visitor',
    voce_amou: 'you loved it ♥',
    deixe_amor: 'leave a ♥',
    computador_titulo: 'The little computer',
    computador_intro: 'Enjoyed the walk? Leave a heart here, it shows up on the computer screen.',
    ja_amou: 'You already loved this résumé. Thank you, {nome}! ♥',
    bug: 'Found a bug?',
    bug_botao: 'Report a bug',
    bug_texto: 'Send me a message on LinkedIn telling me what happened, on which screen and in which browser.',
    bug_link: 'Open LinkedIn ↗',
    obrigado_amor: 'Thank you! ♥',
    codigo: 'Curious about the code?',
    codigo_texto: 'This résumé is open source: you can see how the town, the construction sites and Hebe were built. If you like it, leave a star on GitHub!',
    codigo_link: '⭐ View on GitHub ↗',
    codigo_curto: 'Code ⭐',
    nova_funcao: 'New role',
    nova_funcao_balao: 'New role!',
    feliz_natal: 'Merry Christmas!',
    feliz_natal_sub: 'and a happy New Year',
    fala_natal: 'Oh, and merry Christmas, {nome}! May next year be full of new things.',
    rot_lab: 'always under construction',
    selo_lab: 'Always under construction',
    selo_novo: 'New',
    ultimamente: 'Lately I’ve been digging into',
    habilidades: 'Skills',
    certificados: 'Certificates and courses',
    comprovado_por: 'Backed by',
    eventos: 'Talks attended',
    sobre: 'About me',
    ver_progresso: 'See the progress',
    ate_logo: 'See you soon!',
    continuar: 'Continue',
    fala_primeira: [
      'Hey, {nome}! Hang on, I’m coming down…',
      'This is my {obra} build. I’m putting it up brick by brick, at my own pace.',
      'There are still plenty of walls to go, but the foundation is getting solid. Something new shows up every day.',
      'Come back in a while? I bet there’ll be a new floor to show you!'
    ],
    fala_retorno: [
      'Look who’s back! Good to see you again, {nome}.',
      'The {obra} build is at {p}% now. Slowly, but never stopping.',
      'Feel free to look around. And come by anytime!'
    ]
  }
};

const Idioma = {
  atual: (function () {
    try {
      const salvo = localStorage.getItem('idioma');
      if (salvo === 'pt' || salvo === 'en') return salvo;
    } catch (e) { /* navegação privada */ }
    return /^pt/i.test(navigator.language || '') ? 'pt' : 'en';
  })()
};

function preencher(s, vars) {
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s;
}

function tl(chave, vars) {
  const v = TEXTOS[Idioma.atual][chave] ?? TEXTOS.pt[chave] ?? chave;
  return Array.isArray(v) ? v.map(s => preencher(s, vars)) : preencher(v, vars);
}

// Texto de conteúdo: aceita string ou { pt, en }.
function tx(v) {
  if (v == null) return '';
  if (typeof v === 'object' && !Array.isArray(v)) return v[Idioma.atual] ?? v.pt ?? '';
  return v;
}

function aplicarIdiomaHTML(vars) {
  document.documentElement.lang = Idioma.atual === 'pt' ? 'pt-BR' : 'en';
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = tl(el.dataset.t, vars); });
  document.querySelectorAll('[data-t-html]').forEach(el => { el.innerHTML = tl(el.dataset.tHtml, vars); });
  document.querySelectorAll('[data-t-attr]').forEach(el => {
    for (const par of el.dataset.tAttr.split(';')) {
      const [attr, chave] = par.split(':');
      el.setAttribute(attr, tl(chave, vars));
    }
  });
  document.querySelectorAll('[data-idioma]').forEach(b => b.setAttribute('aria-pressed', b.dataset.idioma === Idioma.atual ? 'true' : 'false'));
}

function mudarIdioma(lang) {
  Idioma.atual = lang;
  try { localStorage.setItem('idioma', lang); } catch (e) { /* navegação privada */ }
  document.dispatchEvent(new CustomEvent('idioma'));
}
