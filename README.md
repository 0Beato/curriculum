## Whoami

🔗 **[Visite a cidade](https://curriculum.beat0.workers.dev/)** · 🇺🇸 [English below](#english)

![A praça, o mural de visitas, e a Hebe](docs/praca.png)

Você escolhe o idioma, se cria e sai explorando um pouco da minha caminhada profissional.

## O que tem na cidade

- **Prédios prontos**: formação e experiências concluídas. O tamanho do prédio acompanha a importância.
- **Prédio atual**: onde trabalho hoje, com luzes acesas e chaminé fumegando.
- **Nova função**: quando ganho uma responsabilidade nova no mesmo emprego, o prédio ganha uma placa em seta e um destaque no painel.
- **Oficina de habilidades**: habilidades por categoria, cada uma com os certificados que a comprovam.
- **Laboratório**: sempre em obra. Lá eu mesmo estou trabalhando de martelo e furadeira, e desço para conversar quando alguém chega.
- **Computadorzinho** na praça: deixe um ♥ ou reporte um bug.
- **Hebe**, minha cachorra, correndo pela cidade (ela é assim mesmo na vida real).
- **Datas comemorativas**: a cidade se enfeita sozinha conforme o dia — Carnaval, Páscoa, festa junina, Halloween, meu aniversário (30/10), Natal e Réveillon. Pra ver um tema fora de época, abra com `?tema=natal` (ou `carnaval`, `pascoa`, `junina`, `halloween`, `aniversario`, `reveillon`).

![Trilha de experiência profissional](docs/exp.png)

![O Laboratório, sempre em construção](docs/lab.png)

## Porque?
Essa ideia nasceu há muito tempo. Durante boa parte da sua existência, pareceu impossível de realizar. Mas talvez seja justamente por isso que ela tenha se tornado tão importante para mim.

Mais do que uma pergunta, esse projeto representa um desafio: superar meus próprios limites e provar que nenhuma dificuldade deve ser motivo para desistir.

Foi por ele que me dediquei a aprender JavaScript, transformando uma ideia que antes parecia distante em algo real.

Hoje, finalmente, chegou o momento de compartilhar tudo isso com o mundo. Este projeto é o resultado de muita dedicação, aprendizado e, acima de tudo, da vontade de provar que somos capazes de ir além do que imaginamos.

## Editando o conteúdo

Todo o conteúdo fica em `data/curriculo.js`. O site é bilíngue: qualquer texto pode ser escrito como `{ pt: '...', en: '...' }`. Os textos da interface ficam em `js/i18n.js`.

- `status`: `"concluido"`, `"atual"`, `"em_obra"` ou `"terreno"`
- `progresso`: de 0 a 100 (se omitido, é calculado pelas `etapas` marcadas como `feito`)
- `materias`: matérias agrupadas por categoria (usado na faculdade)
- `quadros`: os quadros na parede de cada prédio (destaques)
- `novaFuncao`: função nova dentro do mesmo emprego (`nome`, `detalhe`, `desde`, `itens`), com placa em seta na fachada
- `listas`: blocos de tópicos (`titulo`, `itens`) mostrados no painel
- `habilidades` / `certificados` / `eventos`: conteúdo da oficina; `provas` liga uma habilidade aos certificados
- `continuo` / `explorando`: obra que nunca termina e a lista do que estou estudando
- `fala` / `falaRetorno`: o que o personagem diz nas obras, um balão por item
- `porte`: tamanho do prédio (`casinha`, `casa`, `sobrado`, `predio`, `campus`); a posição é calculada pela ordem na trilha

### Estágios da obra

| Progresso | O que aparece |
|---|---|
| 0–14% | laje e marcação no chão |
| 15% | estrutura de madeira |
| 15–60% | paredes de tijolo subindo |
| 20%+ | andaime e escada |
| 65% | caibros do telhado |
| 78% | manta no telhado |
| 80% | vidros nas janelas |
| 85% | pintura |
| 88% | telhas |
| 90% | porta |
| concluído | o prédio vira prédio pronto |

## Estrutura

```
index.html
css/estilo.css
data/curriculo.js   conteúdo
js/pixel.js         primitivas de desenho e projeção isométrica
js/personagem.js    personagens
js/predios.js       prédios e obras
js/mundo.js         mapa, cenário, colisão e caminhos
js/i18n.js          textos da interface em português e inglês
js/visitas.js       registro de visitas e curtidas ("amei")
js/hebe.js          a cachorra Hebe
js/tema.js          datas comemorativas
js/jogo.js          laço principal, controles e interface
js/config.js        endereço e chave pública do Supabase
supabase/esquema.sql tabelas, regras de acesso e contadores
fontes/             Pixelify Sans (SIL Open Font License)
_headers            cabeçalhos de segurança para a hospedagem
docs/               imagens deste README
```

## Visitas e curtidas

1. Se gostou do projeto por favor curta, e se achar que mereço me dê uma ⭐ *-*

## Segurança

- Política de segurança de conteúdo: só scripts, estilos e fontes do próprio site; conexões apenas com o Supabase.
- Sem dependências externas: a fonte é servida localmente.
- Textos do visitante são escapados antes de ir para a página; links do conteúdo só aceitam http/https.
- No banco: inserção só nas colunas necessárias, validação de campos, limite de inserções por minuto e por visitante, e nenhuma leitura pública das tabelas.

## Licença

O código está sob a licença MIT (veja `LICENSE`): fique à vontade para estudar e usar como base para o seu. Se fizer o seu currículo, me conta, vou adorar ver!
O conteúdo do currículo (`data/curriculo.js`) e os meus retratos (`img/`) são pessoais e não fazem parte da licença.

## English

For about two years I had this idea: what if my résumé were a little pixel-art town you could explore instead of a sheet of paper? Here it is. Visitors pick a language, create a character and walk around; every building is part of my career. Finished buildings are completed education and jobs, the current job has its lights on, and the Lab stays under construction on purpose, with me working on it. It is plain JavaScript on a `<canvas>`, with no framework, no build step and no image assets for the scenery: everything is procedural pixel art. Visit and like counters run on Supabase.

🔗 **[Visit the town](https://curriculum.beat0.workers.dev/)**

