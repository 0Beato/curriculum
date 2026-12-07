// Conteúdo do currículo. Todo o mundo é montado a partir deste arquivo.
//
// Textos podem ser simples ('texto') ou bilíngues ({ pt: 'texto', en: 'text' }).
//
// O mapa é organizado em trilhas (ruas). Os itens de cada trilha são construídos
// em sequência ao longo da rua, na ordem em que aparecem aqui.
//
// status:
//   "concluido" -> prédio pronto
//   "atual"     -> prédio pronto e em funcionamento (luzes acesas, chaminé)
//   "em_obra"   -> em construção ("continuo: true" = sempre em obra, sem porcentagem)
//   "terreno"   -> terreno reservado para algo futuro
//
// porte (tamanho do prédio): "casinha" | "casa" | "sobrado" | "predio" | "campus"
// novaFuncao: função nova no mesmo emprego ({ nome, detalhe, desde, itens }); ganha placa em seta na fachada
// repositorios: um andar por repositório ({ nome, url, site, descricao, linguagens }); ver o prédio do GitHub
// listas: blocos de tópicos ({ titulo, itens }) mostrados no painel do prédio
// fala / falaRetorno: o que o dono diz nas obras, um balão por item.
//   Use {nome} para o nome do visitante, {obra} para o nome do prédio.

window.CURRICULO = {
  dono: {
    nome: 'Gabriel',
    nomeCompleto: 'Gabriel Magalhães Beato',
    titulo: {
      pt: 'Tester QA · Automação de Testes com Python e Playwright',
      en: 'QA Tester · Test Automation with Python and Playwright'
    },
    resumo: {
      pt: 'Trabalho com testes manuais e automação de testes web com Python e Playwright, em times ágeis (Scrum). Desenvolvi a automação de testes de um sistema web de RH, resolvendo desafios reais como IDs gerados dinamicamente, componentes carregados via AJAX, geração de massa de dados e registro automático de evidências. Atuo em todo o ciclo de qualidade: critérios de aceite, testes funcionais e de regressão, validação de banco de dados (SQL), documentação de evidências e liberação de entregas.',
      en: 'I work with manual testing and web test automation with Python and Playwright, in agile (Scrum) teams. I built the test automation for an HR web system, solving real-world challenges such as dynamically generated IDs, AJAX-loaded components, test data generation and automatic evidence capture. I work across the whole quality cycle: acceptance criteria, functional and regression testing, database validation (SQL), evidence documentation and release sign-off.'
    },
    local: 'Araçatuba, SP',
    visual: {
      pele: '#d9a07a',
      cabelo: 'longo',
      cabeloCor: '#3b2416',
      camisa: '#232327',
      calca: '#1d1d22',
      oculos: true,
      tatuagem: true,
      barba: true
    },
    // Retratos usados na caixa de diálogo; quando há mais de um, eles se alternam.
    retrato: ['img/retrato-1.png', 'img/retrato-2.png'],
    contato: {
      linkedin: 'https://www.linkedin.com/in/beat0',
      github: 'https://github.com/0Beato',
      // repositório deste projeto (aparece no computadorzinho e no currículo em lista)
      repositorio: 'https://github.com/0Beato/curriculum',
      email: ''
    }
  },

  trilhas: [
    {
      id: 'ensino',
      nome: { pt: 'Ensino e habilidades', en: 'Education and skills' },
      itens: [
        {
          id: 'faculdade',
          nome: 'UniSalesiano',
          subtitulo: { pt: 'Análise e Desenvolvimento de Sistemas', en: 'Systems Analysis and Development' },
          status: 'concluido',
          porte: 'campus',
          estilo: { parede: '#eadcb8', telhado: '#b5483a', textura: 'reboco', bandeira: true },
          local: { pt: 'Centro Universitário UniSalesiano', en: 'UniSalesiano University Center' },
          periodo: { pt: '2023 – 2026', en: '2023 – 2026' },
          descricao: {
            pt: 'Graduação em Análise e Desenvolvimento de Sistemas, com conclusão prevista para dezembro de 2026. Estas são algumas das matérias em destaque que eu aprendi.',
            en: 'Degree in Systems Analysis and Development, expected to be completed in December 2026. These are some of the standout courses I took.'
          },
          materias: [
            {
              grupo: { pt: 'Qualidade', en: 'Quality' },
              itens: [
                { pt: 'Teste e Validação de Software I e II', en: 'Software Testing and Validation I & II' },
                { pt: 'Modelo de Qualidade para Gestão de TI', en: 'Quality Models for IT Management' },
                { pt: 'Engenharia de Software', en: 'Software Engineering' },
                { pt: 'Análise de Requisitos', en: 'Requirements Analysis' }
              ]
            },
            {
              grupo: { pt: 'Metodologias', en: 'Methodologies' },
              itens: [
                { pt: 'Ferramentas Ágeis I e II', en: 'Agile Tools I & II' },
                { pt: 'Modelagem de Sistemas', en: 'Systems Modeling' },
                { pt: 'Análise e Projeto Orientado a Objetos', en: 'Object-Oriented Analysis and Design' }
              ]
            },
            {
              grupo: { pt: 'Desenvolvimento', en: 'Development' },
              itens: [
                { pt: 'Programação Avançada I e II', en: 'Advanced Programming I & II' },
                { pt: 'Estrutura de Dados', en: 'Data Structures' },
                { pt: 'Desenvolvimento Web I e II', en: 'Web Development I & II' },
                { pt: 'Linguagem para Aplicações Internet I, II e III', en: 'Internet Application Languages I, II & III' },
                { pt: 'Programação para Dispositivos Móveis I, II e III', en: 'Mobile Device Programming I, II & III' }
              ]
            },
            {
              grupo: { pt: 'Dados', en: 'Data' },
              itens: [
                { pt: 'Banco de Dados I e II', en: 'Databases I & II' },
                { pt: 'Ciência dos Dados', en: 'Data Science' },
                { pt: 'Programação para Ciência dos Dados', en: 'Programming for Data Science' }
              ]
            },
            {
              grupo: { pt: 'Infraestrutura', en: 'Infrastructure' },
              itens: [
                { pt: 'Redes de Computadores', en: 'Computer Networks' },
                { pt: 'Técnicas de Segurança em Redes', en: 'Network Security Techniques' },
                { pt: 'Sistemas Operacionais', en: 'Operating Systems' },
                { pt: 'Internet das Coisas', en: 'Internet of Things' }
              ]
            }
          ]
        },

        {
          id: 'oficina',
          nome: { pt: 'Oficina de habilidades', en: 'Skills workshop' },
          subtitulo: { pt: 'Habilidades e certificados', en: 'Skills and certificates' },
          status: 'concluido',
          porte: 'sobrado',
          estilo: { parede: '#c9a27a', telhado: '#5b6b3a', textura: 'madeira', mural: true },
          descricao: {
            pt: 'Cursos, certificações e habilidades.',
            en: 'Courses, certifications and skills.'
          },
          habilidades: [
            {
              grupo: { pt: 'Automação', en: 'Automation' },
              itens: [
                { nome: 'Python' }, { nome: 'Playwright' }, { nome: 'Faker' }, { nome: 'Playwright Tracing' },
                { nome: { pt: 'Testes E2E', en: 'E2E testing' } },
                { nome: { pt: 'Seletores resilientes', en: 'Resilient selectors' } },
                { nome: { pt: 'Conteúdo assíncrono', en: 'Asynchronous content' } }
              ]
            },
            {
              grupo: { pt: 'Testes', en: 'Testing' },
              itens: [
                { nome: { pt: 'Testes funcionais', en: 'Functional testing' }, provas: ['udemy-testes'] },
                { nome: { pt: 'Regressão', en: 'Regression testing' } },
                { nome: { pt: 'Banco de dados (SQL)', en: 'Database testing (SQL)' }, provas: ['alura-bd'] },
                { nome: { pt: 'Performance', en: 'Performance' } },
                { nome: { pt: 'Usabilidade', en: 'Usability' } },
                { nome: { pt: 'Casos de teste e evidências', en: 'Test cases and evidence' }, provas: ['udemy-testes'] }
              ]
            },
            {
              grupo: { pt: 'Metodologias', en: 'Methodologies' },
              itens: [
                { nome: 'Scrum / Agile' },
                { nome: { pt: 'Planejamento de sprint', en: 'Sprint planning' } },
                { nome: { pt: 'Critérios de aceite', en: 'Acceptance criteria' } },
                { nome: { pt: 'Homologação', en: 'User acceptance testing' } }
              ]
            },
            {
              grupo: { pt: 'Linguagens', en: 'Languages' },
              itens: [
                { nome: 'Python' },
                { nome: 'SQL', provas: ['alura-bd'] },
                { nome: 'JavaScript', provas: ['alura-js'] },
                { nome: 'HTML' }, { nome: 'CSS' },
                { nome: 'C / C++', provas: ['alura-c'] }
              ]
            },
            {
              grupo: { pt: 'Ferramentas', en: 'Tools' },
              itens: [
                { nome: 'Git / GitHub' }, { nome: 'VS Code' },
                { nome: { pt: 'Quadro kanban', en: 'Kanban board' } },
                { nome: 'GeneXus', provas: ['genexus'] }
              ]
            },
            {
              grupo: { pt: 'Idiomas', en: 'Spoken languages' },
              itens: [
                { nome: { pt: 'Português (nativo)', en: 'Portuguese (native)' } },
                { nome: { pt: 'Inglês (bilíngue)', en: 'English (bilingual)' } }
              ]
            }
          ],
          certificados: [
            { id: 'genexus', nome: { pt: 'GeneXus Analista Júnior', en: 'GeneXus Junior Analyst' }, emissor: 'GeneXus', link: '' },
            { id: 'udemy-testes', nome: { pt: 'Testes de Software', en: 'Software Testing' }, emissor: 'Udemy', link: '' },
            { id: 'alura-bd', nome: { pt: 'Modelagem de Banco de Dados: Entidades, Relacionamentos e Atributos', en: 'Database Modeling: Entities, Relationships and Attributes' }, emissor: 'Alura', link: '' },
            { id: 'alura-js', nome: { pt: 'Lógica de Programação com JavaScript', en: 'Programming Logic with JavaScript' }, emissor: 'Alura', link: '' },
            { id: 'alura-c', nome: { pt: 'C: Conhecendo a Linguagem das Linguagens', en: 'C: Getting to Know the Language of Languages' }, emissor: 'Alura', link: '' }
          ],
          eventos: [
            { pt: 'Inteligência Artificial e Segurança da Internet', en: 'Artificial Intelligence and Internet Security' },
            { pt: 'Mercado de T.I.', en: 'The IT Job Market' },
            'SEBRAE for Startups'
          ]
        },

        {
          id: 'pos',
          nome: { pt: 'Pós-graduação', en: 'Postgraduate' },
          status: 'terreno',
          descricao: { pt: 'Terreno reservado para uma futura pós-graduação.', en: 'Lot reserved for a future postgraduate degree.' }
        },
        {
          id: 'especializacao',
          nome: { pt: 'Especialização', en: 'Specialization' },
          status: 'terreno',
          descricao: { pt: 'Terreno reservado para uma futura especialização.', en: 'Lot reserved for a future specialization.' }
        }
      ]
    },

    {
      id: 'experiencia',
      nome: { pt: 'Experiência profissional', en: 'Work experience' },
      itens: [
        {
          id: 'bastos',
          nome: 'Bastos Negócios Imobiliários',
          subtitulo: { pt: 'Recepcionista / Atendimento', en: 'Receptionist / Customer service' },
          status: 'concluido',
          porte: 'casa',
          estilo: { parede: '#e7c9a0', telhado: '#8a4b2a', textura: 'madeira' },
          periodo: '2022 – 2024',
          descricao: {
            pt: 'Recepção e atendimento numa imobiliária, cuidando do contato com os clientes e da rotina administrativa. Foi aqui que eu me encontrei com a programação: fiz o meu primeiro sistema, em VBA no Excel, para controlar os aluguéis.',
            en: 'Reception and customer service at a real estate agency, handling client contact and administrative routines. This is where I found programming: I built my first system, in Excel VBA, to manage the rentals.'
          },
          listas: [
            {
              titulo: { pt: 'O que eu fazia', en: 'What I did' },
              itens: [
                { pt: 'Atendimento ao cliente.', en: 'Customer service.' },
                { pt: 'Organização de processos administrativos.', en: 'Organizing administrative processes.' },
                { pt: 'Suporte à equipe interna.', en: 'Supporting the internal team.' },
                { pt: 'Criação de um sistema em VBA (Excel) para controle de aluguéis.', en: 'Building an Excel VBA system to manage rentals.' }
              ]
            }
          ]
        },
        {
          id: 'softata',
          nome: 'Softata',
          subtitulo: { pt: 'Suporte Técnico · N1 → N2', en: 'Technical Support · Tier 1 → Tier 2' },
          status: 'concluido',
          porte: 'sobrado',
          estilo: { parede: '#b9d98f', telhado: '#3f7a4a', textura: 'madeira' },
          periodo: '2024 – 2025',
          descricao: {
            pt: 'Suporte técnico a clientes de software. Comecei no N1 e fui promovido a N2, resolvendo chamados e levando os bugs encontrados para o time de desenvolvimento.',
            en: 'Technical support for software customers. I started in Tier 1 and was promoted to Tier 2, solving tickets and taking the bugs I found to the development team.'
          },
          listas: [
            {
              titulo: { pt: 'O que eu fazia', en: 'What I did' },
              itens: [
                { pt: 'Atendimento e resolução de chamados.', en: 'Handling and resolving support tickets.' },
                { pt: 'Diagnóstico de problemas.', en: 'Troubleshooting issues.' },
                { pt: 'Reporte de bugs às equipes de desenvolvimento.', en: 'Reporting bugs to the development teams.' }
              ]
            }
          ]
        },
        {
          id: 'assessor',
          nome: 'Grupo Assessor',
          subtitulo: { pt: 'Homologador Júnior', en: 'Junior Software Tester' },
          status: 'atual',
          porte: 'predio',
          estilo: { parede: '#9cc3d6', telhado: '#4e6a8a', textura: 'madeira', antena: true },
          periodo: { pt: '2025 – atual', en: '2025 – present' },
          descricao: {
            pt: 'Qualidade de software em time ágil (Scrum), do critério de aceite à liberação da entrega.',
            en: 'Software quality in an agile (Scrum) team, from acceptance criteria to release sign-off.'
          },
          listas: [
            {
              titulo: { pt: 'O que eu faço', en: 'What I do' },
              itens: [
                { pt: 'Planejamento de sprints e definição de critérios de aceite com o time.', en: 'Sprint planning and defining acceptance criteria with the team.' },
                { pt: 'Testes funcionais, de regressão e de banco de dados (SQL).', en: 'Functional, regression and database (SQL) testing.' },
                { pt: 'Documentação de evidências e liberação das entregas.', en: 'Evidence documentation and release sign-off.' }
              ]
            }
          ],
          // função nova no mesmo emprego: aparece como seta na fachada e destaque no painel
          novaFuncao: {
            nome: { pt: 'Automação de testes', en: 'Test automation' },
            detalhe: 'Python + Playwright',
            desde: { pt: 'desde 2025', en: 'since 2025' },
            itens: [
              { pt: 'Testes end-to-end de um sistema web de RH.', en: 'End-to-end tests for an HR web system.' },
              { pt: 'Seletores estáveis para IDs dinâmicos e conteúdo via AJAX.', en: 'Stable selectors for dynamic IDs and AJAX content.' },
              { pt: 'Massa de dados com Faker e evidências com Playwright Tracing.', en: 'Test data with Faker and evidence with Playwright Tracing.' }
            ]
          }
        }
      ]
    },

    {
      id: 'estudos',
      nome: { pt: 'Projetos e laboratório', en: 'Projects and lab' },
      itens: [
        {
          id: 'github',
          nome: 'GitHub',
          subtitulo: { pt: 'Projetos publicados', en: 'Published projects' },
          status: 'concluido',
          porte: 'predio',
          estilo: { parede: '#3d4451', telhado: '#22272e', textura: 'reboco', antena: true },
          link: 'https://github.com/0Beato',
          descricao: {
            pt: 'Alguns dos meus projetos mais recentes. Os próximos também vão ganhar um andar aqui no prédio.',
            en: 'Some of my most recent projects. The next ones will get a floor in this building too.'
          },
          // linguagens: bytes por linguagem, como a API do GitHub devolve (gh api repos/<dono>/<repo>/languages)
          // A ordem é fixa: o primeiro da lista é o térreo, o último é o andar de cima (o painel lista de cima para baixo).
          repositorios: [
            {
              nome: 'Keyra',
              url: 'https://github.com/0Beato/Keyra',
              site: 'https://keyras.netlify.app/',
              descricao: {
                pt: 'Gerenciador de senhas pessoal, feito para aprender criptografia e autenticação na prática.',
                en: 'A personal password manager, built to learn cryptography and authentication hands-on.'
              },
              linguagens: {}
            },
            {
              nome: 'agenda',
              url: 'https://github.com/0Beato/agenda',
              descricao: {
                pt: 'Calendário com lembretes para o Omarchy.',
                en: 'A calendar with reminders for Omarchy.'
              },
              linguagens: { 'C++': 77655, QML: 35244, Shell: 1709, C: 1577, QMake: 956 }
            },
            {
              nome: 'curriculum',
              url: 'https://github.com/0Beato/curriculum',
              descricao: {
                pt: 'Este currículo: uma cidadezinha isométrica em pixel art, feita do zero com JavaScript e canvas.',
                en: 'This very résumé: a little isometric pixel-art town, built from scratch with JavaScript and canvas.'
              },
              linguagens: { JavaScript: 167356, CSS: 15751, HTML: 6708, PLpgSQL: 3987 }
            },
            {
              nome: 'flowpad',
              url: 'https://github.com/0Beato/flowpad',
              descricao: {
                pt: 'Plugin para o LearnHarness: quadro infinito com cartões e setas para organizar o raciocínio enquanto estuda.',
                en: 'A LearnHarness plugin: an infinite board with cards and arrows to organize your thinking while you study.'
              },
              linguagens: { TypeScript: 39081, CSS: 8463, JavaScript: 1676 }
            }
          ]
        },
        {
          id: 'laboratorio',
          nome: { pt: 'Laboratório', en: 'The Lab' },
          subtitulo: { pt: 'Estudos por conta própria', en: 'Self-directed learning' },
          status: 'em_obra',
          continuo: true,
          porte: 'predio',
          progresso: 55,
          guindaste: true,
          estilo: { parede: '#6f7f8f', telhado: '#2b3a4a', textura: 'reboco' },
          descricao: {
            pt: 'Um prédio que fica em obra de propósito: aqui eu exploro o que me dá curiosidade, por conta própria.',
            en: 'A building that stays under construction on purpose: this is where I explore whatever sparks my curiosity, on my own.'
          },
          explorando: [
            { pt: 'Cibersegurança', en: 'Cybersecurity' }
          ],
          fala: {
            pt: [
              'Opa, {nome}! Peraí que eu já desço daqui…',
              'Esse é o meu laboratório. É aqui que eu fuço o que me dá curiosidade, por conta própria.',
              'Ultimamente tem sido muito de cibersegurança. Segurança é um prédio que não tem último andar, sempre aparece algo novo pra entender.',
              'Por isso essa obra nunca termina, e eu gosto que seja assim. Volta de vez em quando pra ver o que mudou?'
            ],
            en: [
              'Hey, {nome}! Hang on, I’m coming down…',
              'This is my lab. It’s where I dig into whatever sparks my curiosity, on my own.',
              'Lately it’s been a lot of cybersecurity. Security is a building with no top floor, there’s always something new to understand.',
              'That’s why this build never ends, and I like it that way. Drop by now and then to see what changed?'
            ]
          },
          falaRetorno: {
            pt: [
              'Olha quem voltou! Que bom te ver de novo, {nome}.',
              'Sempre tem uma parede nova subindo por aqui. Dá uma olhada no que eu ando estudando!'
            ],
            en: [
              'Look who’s back! Good to see you again, {nome}.',
              'There’s always a new wall going up around here. Take a look at what I’ve been studying!'
            ]
          }
        }
      ]
    }
  ]
};
