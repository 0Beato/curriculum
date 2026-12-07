'use strict';

// Textos da interface em português e inglês.
// Campos de conteúdo podem ser texto simples ou { pt: '...', en: '...' }.

const TEXTOS = {
  pt: {
    titulo_pagina: '{nome} · Currículo',
    idioma: 'Idioma',
    boas_vindas: 'Bem-vindo(a)!',
    intro: 'Este é o meu currículo. Sinta-se à vontade para explorar a minha cidade.',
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
    ver_perfil_github: 'Ver perfil no GitHub ↗',
    ver_no_github: 'Abrir no GitHub ↗',
    ver_site: 'Ver site ↗',
    repositorios: 'Repositórios',
    materias_destaque: 'Matérias em destaque',
    rot_repos: '{n} repositórios',
    terreo: 'térreo',
    andar_n: '{n}º andar',
    sem_linguagem: 'Nenhuma linguagem detectada',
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
    codigo: 'Código aberto',
    codigo_texto: 'Este currículo é de código aberto. Se quiser ver como funciona, ou personalizar para fazer o seu, deixei tudo disponível no meu GitHub. Me deixa uma estrelinha, vai <3',
    codigo_link: '⭐ Ver no GitHub ↗',
    codigo_curto: 'Código ⭐',
    nova_funcao: 'Nova função',
    nova_funcao_balao: 'Nova função!',
    enfeite_natal: 'Feliz Natal!',
    enfeite_natal_sub: 'e um ótimo Ano Novo',
    enfeite_reveillon: 'Feliz Ano Novo!',
    enfeite_reveillon_sub: 'que venha muita coisa boa',
    enfeite_junina: 'Arraiá!',
    enfeite_junina_sub: 'tem quentão e pé de moleque',
    enfeite_halloween: 'Gostosuras ou travessuras!',
    enfeite_halloween_sub: 'feliz Dia das Bruxas',
    enfeite_pascoa: 'Feliz Páscoa!',
    enfeite_pascoa_sub: 'tem ovinho escondido pela cidade',
    enfeite_carnaval: 'Bloco do Currículo',
    enfeite_carnaval_sub: 'bora pra folia!',
    enfeite_aniversario: 'Hoje é aniversário do {dono}!',
    enfeite_aniversario_sub: 'deixa um ♥ de presente no computador',
    fala_natal: 'Ah, e feliz Natal, {nome}! Que o ano que vem venha cheio de coisa nova.',
    fala_reveillon: 'Ah, e feliz Ano Novo, {nome}! Que seja um ano cheio de obra entregue.',
    fala_junina: 'Ah, e depois passa lá na fogueira da praça, {nome}! Arraiá bom é arraiá cheio.',
    fala_halloween: 'Ah, e cuidado com as abóboras, {nome}… dizem que elas piscam sozinhas.',
    fala_pascoa: 'Ah, e feliz Páscoa, {nome}! Tem ovinho escondido nas moitas, viu?',
    fala_carnaval: 'Ah, e bom Carnaval, {nome}! O bloco sai da praça, tá?',
    fala_aniversario: 'Ah, e hoje é meu aniversário! Se quiser me dar um presente, deixa um ♥ no computador da praça.',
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
    intro: 'This is my résumé. Feel free to explore my town.',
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
    ver_perfil_github: 'View GitHub profile ↗',
    ver_no_github: 'Open on GitHub ↗',
    ver_site: 'Visit site ↗',
    repositorios: 'Repositories',
    materias_destaque: 'Standout courses',
    rot_repos: '{n} repositories',
    terreo: 'ground floor',
    andar_n: 'floor {n}',
    sem_linguagem: 'No languages detected',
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
    codigo: 'Open source',
    codigo_texto: 'This résumé is open source. If you want to see how it works, or customize it to make your own, everything is on my GitHub. Leave me a little star, come on <3',
    codigo_link: '⭐ View on GitHub ↗',
    codigo_curto: 'Code ⭐',
    nova_funcao: 'New role',
    nova_funcao_balao: 'New role!',
    enfeite_natal: 'Merry Christmas!',
    enfeite_natal_sub: 'and a happy New Year',
    enfeite_reveillon: 'Happy New Year!',
    enfeite_reveillon_sub: 'here’s to good things ahead',
    enfeite_junina: 'Festa Junina!',
    enfeite_junina_sub: 'Brazil’s June festival',
    enfeite_halloween: 'Trick or treat!',
    enfeite_halloween_sub: 'happy Halloween',
    enfeite_pascoa: 'Happy Easter!',
    enfeite_pascoa_sub: 'there are eggs hidden around town',
    enfeite_carnaval: 'Résumé Carnival Parade',
    enfeite_carnaval_sub: 'let’s party!',
    enfeite_aniversario: 'It’s {dono}’s birthday today!',
    enfeite_aniversario_sub: 'leave a ♥ on the computer as a gift',
    fala_natal: 'Oh, and merry Christmas, {nome}! May next year be full of new things.',
    fala_reveillon: 'Oh, and happy New Year, {nome}! Here’s to a year full of finished builds.',
    fala_junina: 'Oh, and swing by the bonfire in the square, {nome}! It’s June festival season in Brazil.',
    fala_halloween: 'Oh, and watch out for the pumpkins, {nome}… they say they blink on their own.',
    fala_pascoa: 'Oh, and happy Easter, {nome}! There are eggs hidden in the bushes.',
    fala_carnaval: 'Oh, and happy Carnival, {nome}! The parade leaves from the square.',
    fala_aniversario: 'Oh, and today is my birthday! If you want to give me a gift, leave a ♥ on the computer in the square.',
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
