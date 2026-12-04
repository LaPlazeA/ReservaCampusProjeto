# ReservaCampus

Site para **reservar laboratórios, salas de reunião e auditórios** da faculdade, sem choque de horários.

Trabalho de fim de período da faculdade (Bacharelado em Ciência da Computação, UNINASSAU), para a disciplina de Coding (2ª avaliação).

**Aluna:** Aisha Gabriella de Souza La Plaze

![Página de reservas no computador](evidencias/desktop-1920x1080-3-reservas.png)

## O problema

Quando as reservas são feitas em papel, conversa ou planilha solta, duas pessoas podem pegar o mesmo espaço no mesmo horário. O ReservaCampus junta tudo em um só lugar e **avisa na hora** quando o horário já está ocupado.

**Quem usa:** professores (laboratórios e auditório), coordenadores e funcionários (salas de reunião) e a secretaria (acompanha todas as reservas).

## O que o site faz

- Mostra os **ambientes** com tipo, capacidade, local e se estão livres agora.
- Faz **reservas** com solicitante, ambiente, data, horário inicial e final e finalidade.
- **Impede reservas incompletas** (campos vazios ficam vermelhos).
- **Não aceita data nem horário que já passaram.**
- **Não deixa reservar horário já ocupado** no mesmo ambiente: mostra os horários já reservados do dia e avisa na hora se o escolhido bate.
- Horários em **formato 24 horas**.
- **Edita e cancela** reservas (o cancelamento pede confirmação em uma janela própria do site).
- **Pesquisa e filtra** por texto, ambiente, data e status (Reservado ou Cancelado).
- Mostra os **totais**: reservas ativas, para hoje e canceladas.
- Guarda tudo no navegador (`localStorage`): as reservas continuam ali depois de recarregar a página.

## Páginas

| Página | Arquivo | O que tem |
|---|---|---|
| Ambientes | `index.html` | Cartões dos espaços e botão "Reservar" |
| Nova Reserva | `nova.html` | Formulário (também usado para editar) |
| Reservas | `reservas.html` | Totais, pesquisa, filtros e lista com editar e cancelar |

## Como executar

1. Baixe ou clone o repositório.
2. Dê dois cliques em `index.html` (abre no navegador).
3. Pronto. Não precisa instalar nada nem ter servidor.

```bash
git clone https://github.com/SEU-USUARIO/reservacampus.git
cd reservacampus
# abra o index.html no navegador
```

Na primeira vez, o site já vem com 4 reservas de exemplo. Para voltar ao início, limpe os dados do site no navegador (F12 → Application → Local Storage → apague `reservacampus_reservas`).

## Responsividade e acessibilidade

O site se adapta a computador, tablet e celular. Foi testado em **360, 414, 768, 1024 e 1920 px**, sem rolagem para os lados e sem conteúdo cortado.

| Computador | Celular |
|---|---|
| ![Nova reserva no computador](evidencias/desktop-1920x1080-2-nova-reserva.png) | ![Nova reserva no celular](evidencias/celular-360x740-2-nova-reserva.png) |

- Todos os campos têm `label`; erros ficam em vermelho e são lidos por leitor de tela.
- Dá para usar só com o teclado, com contorno visível no foco e link "Pular para o conteúdo".
- Janela de confirmação com foco preso dentro, fecha com Esc.
- Campos e botões com 44 px de altura (bom para tocar no celular).
- Contraste de cores revisado e menu com a página atual destacada.

Todos os prints estão na pasta [`evidencias/`](evidencias/).

![Aviso de conflito de horário no celular](evidencias/conflito-de-horario-360px.png)

## Estrutura do projeto

```
reservacampus/
├── index.html                página Ambientes
├── nova.html                 página Nova Reserva (e Editar)
├── reservas.html             página Reservas
├── style.css                 visual e responsividade
├── script.js                 funções usadas pelas 3 páginas
├── planejamento.md           documentação resumida
├── roteiro-apresentacao.md   passo a passo da demonstração
└── evidencias/               prints em vários tamanhos de tela
```

## Tecnologias

HTML, CSS e JavaScript puro (sem bibliotecas e sem servidor).

## Documentação

- [`planejamento.md`](planejamento.md): objetivo, escopo, regras, visual, responsividade e acessibilidade.
- [`roteiro-apresentacao.md`](roteiro-apresentacao.md): roteiro de 5 minutos para a demonstração.

## Limitações e próximos passos

- Os dados ficam só no navegador de quem usa. Para várias pessoas verem as mesmas reservas, seria preciso um servidor e um banco de dados.
- Não tem login. Uma próxima versão pode ter perfis (professor e secretaria).
