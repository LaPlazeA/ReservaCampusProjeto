// ReservaCampus — funções da aplicação (3ª entrega)

// ---------- Dados dos ambientes ----------
const AMBIENTES = [
  { id: "lab1", nome: "Laboratório de Informática 1", tipo: "Laboratório", capacidade: 30, local: "Bloco A, 1º andar" },
  { id: "lab2", nome: "Laboratório de Informática 2", tipo: "Laboratório", capacidade: 25, local: "Bloco A, 1º andar" },
  { id: "lab3", nome: "Laboratório de Redes", tipo: "Laboratório", capacidade: 20, local: "Bloco B, térreo" },
  { id: "sala1", nome: "Sala de Reunião 1", tipo: "Sala de reunião", capacidade: 10, local: "Bloco C, 2º andar" },
  { id: "sala2", nome: "Sala de Reunião 2", tipo: "Sala de reunião", capacidade: 6, local: "Bloco C, 2º andar" },
  { id: "aud1", nome: "Auditório Principal", tipo: "Auditório", capacidade: 200, local: "Bloco Central" }
];

const CHAVE = "reservacampus_reservas";

// ---------- Funções de apoio ----------
function hojeTexto() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function somarDias(dias) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function horaAgora() {
  const d = new Date();
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

function formatarData(texto) {
  const [ano, mes, dia] = texto.split("-");
  return `${dia}/${mes}/${ano}`;
}

function nomeAmbiente(id) {
  const amb = AMBIENTES.find(a => a.id === id);
  return amb ? amb.nome : "Ambiente removido";
}

// Evita que texto digitado pelo usuário vire HTML
function seguro(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

// ---------- Salvar e carregar (localStorage) ----------
let reservas = [];

function carregar() {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo) {
      reservas = JSON.parse(salvo);
      return;
    }
  } catch (e) { /* se o navegador bloquear, segue com exemplos */ }

  // Primeira vez: alguns exemplos para a tela não ficar vazia.
  // A reserva de hoje pega a hora atual (assim aparece "Ocupado até..." em qualquer horário);
  // as outras ficam nos próximos dias, para dar para testar conflito de horário.
  const hAgora = new Date().getHours();
  const doisDig = n => String(n).padStart(2, "0");
  reservas = [
    { id: 1, solicitante: "Prof. Ana Lima", ambiente: "lab1", data: hojeTexto(), inicio: doisDig(Math.max(0, hAgora - 1)) + ":00", fim: hAgora >= 23 ? "23:55" : doisDig(hAgora + 1) + ":00", finalidade: "Aula prática de Programação", status: "reservado" },
    { id: 2, solicitante: "Coord. Bruno Melo", ambiente: "sala1", data: somarDias(1), inicio: "14:00", fim: "15:00", finalidade: "Reunião de coordenação", status: "reservado" },
    { id: 3, solicitante: "Prof. Carla Souza", ambiente: "aud1", data: somarDias(2), inicio: "19:00", fim: "21:00", finalidade: "Palestra de abertura da semana acadêmica", status: "reservado" },
    { id: 4, solicitante: "Prof. Diego Rocha", ambiente: "lab3", data: somarDias(1), inicio: "10:00", fim: "12:00", finalidade: "Configuração de roteadores", status: "cancelado" }
  ];
  salvar();
}

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(reservas));
  } catch (e) { /* sem armazenamento: os dados ficam só enquanto a página estiver aberta */ }
}

// ---------- Conflito de horário ----------
// Dois horários batem quando um começa antes do outro terminar
function temConflito(nova) {
  return reservas.find(r =>
    r.status === "reservado" &&
    r.id !== nova.id &&
    r.ambiente === nova.ambiente &&
    r.data === nova.data &&
    nova.inicio < r.fim &&
    r.inicio < nova.fim
  );
}

// ---------- Ambientes ----------
function estaOcupadoAgora(idAmbiente) {
  const agora = horaAgora();
  return reservas.find(r =>
    r.status === "reservado" &&
    r.ambiente === idAmbiente &&
    r.data === hojeTexto() &&
    r.inicio <= agora && agora < r.fim
  );
}

function mostrarAmbientes() {
  const lista = document.getElementById("lista-ambientes");
  if (!lista) return;
  lista.innerHTML = AMBIENTES.map(a => {
    const ocupado = estaOcupadoAgora(a.id);
    const qtdHoje = reservas.filter(r => r.status === "reservado" && r.ambiente === a.id && r.data === hojeTexto()).length;
    const status = ocupado
      ? `<span class="status reservado">Ocupado até ${ocupado.fim}</span>`
      : `<span class="status disponivel">Disponível agora</span>`;
    return `
      <article class="cartao">
        <span class="tipo">${a.tipo}</span>
        <h3>${a.nome}</h3>
        <p class="info">Capacidade: ${a.capacidade} pessoas<br>${a.local}</p>
        <p class="info">${qtdHoje} reserva(s) hoje</p>
        ${status}
        <a class="botao" href="nova.html?ambiente=${a.id}" aria-label="Reservar ${a.nome}">Reservar</a>
      </article>`;
  }).join("");
}

function preencherSelects() {
  const opcoes = AMBIENTES.map(a => `<option value="${a.id}">${a.nome}</option>`).join("");
  ["ambiente", "filtro-ambiente"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.insertAdjacentHTML("beforeend", opcoes);
  });
}

// ---------- Lista de reservas ----------
function mostrarReservas() {
  if (!document.getElementById("lista-reservas")) return;
  const fAmb = document.getElementById("filtro-ambiente").value;
  const fData = document.getElementById("filtro-data").value;
  const fStatus = document.getElementById("filtro-status").value;
  const fTexto = document.getElementById("filtro-texto").value.trim().toLowerCase();

  const filtradas = reservas
    .filter(r => !fAmb || r.ambiente === fAmb)
    .filter(r => !fData || r.data === fData)
    .filter(r => !fStatus || r.status === fStatus)
    .filter(r => !fTexto || (r.solicitante + " " + r.finalidade + " " + nomeAmbiente(r.ambiente)).toLowerCase().includes(fTexto))
    .sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio));

  // Totais
  const ativas = reservas.filter(r => r.status === "reservado");
  document.getElementById("total").textContent = ativas.length;
  document.getElementById("total-hoje").textContent = ativas.filter(r => r.data === hojeTexto()).length;
  document.getElementById("total-canceladas").textContent = reservas.length - ativas.length;
  document.getElementById("contagem-filtro").textContent =
    `Mostrando ${filtradas.length} de ${reservas.length} reserva(s).`;

  const lista = document.getElementById("lista-reservas");
  if (filtradas.length === 0) {
    lista.innerHTML = `<div class="vazio">Nenhuma reserva encontrada com esses filtros.</div>`;
    return;
  }

  lista.innerHTML = filtradas.map(r => {
    const cancelada = r.status === "cancelado";
    const acoes = cancelada ? "" : `
      <div class="acoes">
        <a class="botao sec pequeno" href="nova.html?editar=${r.id}" aria-label="Editar reserva de ${nomeAmbiente(r.ambiente)} em ${formatarData(r.data)}">Editar</a>
        <button type="button" class="botao perigo pequeno" data-cancelar="${r.id}">Cancelar reserva</button>
      </div>`;
    return `
      <article class="reserva ${cancelada ? "cancelada" : ""}">
        <div class="topo-res">
          <h3>${nomeAmbiente(r.ambiente)}</h3>
          <span class="status ${cancelada ? "cancelado" : "reservado"}">${cancelada ? "Cancelado" : "Reservado"}</span>
        </div>
        <p class="info"><strong>${formatarData(r.data)}</strong> · ${r.inicio} às ${r.fim}</p>
        <p class="info">Solicitante: ${seguro(r.solicitante)}</p>
        <p class="info">Finalidade: ${seguro(r.finalidade)}</p>
        ${acoes}
      </article>`;
  }).join("");
}

function atualizarTudo() {
  mostrarAmbientes();
  mostrarReservas();
}

// ---------- Página: Nova Reserva / Editar ----------
function iniciarFormulario() {
  const form = document.getElementById("form-reserva");
  if (!form) return;

  const msg = document.getElementById("mensagem");
  const campos = ["solicitante", "ambiente", "data", "inicio", "fim", "finalidade"];
  const horas = ["inicio", "fim"]; // campos de horário (24 horas: hora + minuto)
  const params = new URLSearchParams(location.search);
  let original = null; // reserva original, quando está editando

  // Monta os seletores de horário no formato 24 horas (00 a 23 e minutos de 5 em 5)
  horas.forEach(id => {
    let hs = '<option value="">--</option>';
    for (let i = 0; i < 24; i++) hs += `<option>${String(i).padStart(2, "0")}</option>`;
    let ms = '<option value="">--</option>';
    for (let i = 0; i < 60; i += 5) ms += `<option>${String(i).padStart(2, "0")}</option>`;
    document.getElementById(id + "-h").innerHTML = hs;
    document.getElementById(id + "-m").innerHTML = ms;
  });

  // Ler e escrever os campos (horário = "HH:MM")
  function ler(id) {
    if (horas.includes(id)) {
      const h = document.getElementById(id + "-h").value;
      const m = document.getElementById(id + "-m").value;
      return h && m ? h + ":" + m : "";
    }
    return document.getElementById(id).value.trim();
  }
  function escrever(id, valor) {
    if (horas.includes(id)) {
      const [h, m] = valor.split(":");
      document.getElementById(id + "-h").value = h;
      document.getElementById(id + "-m").value = m;
    } else {
      document.getElementById(id).value = valor;
    }
  }
  function elementos(id) {
    return horas.includes(id)
      ? [document.getElementById(id + "-h"), document.getElementById(id + "-m")]
      : [document.getElementById(id)];
  }

  function avisar(texto, ok) {
    msg.textContent = texto;
    msg.classList.toggle("ok", !!ok);
  }

  function marcarErro(id, temErro) {
    elementos(id).forEach(el => {
      el.classList.toggle("invalido", temErro);
      el.setAttribute("aria-invalid", temErro ? "true" : "false");
    });
  }

  function focar(id) { elementos(id)[0].focus(); }

  // ---- Horários já reservados no ambiente e dia escolhidos ----
  function atualizarOcupados() {
    const caixa = document.getElementById("ocupados");
    const amb = ler("ambiente");
    const data = ler("data");
    if (!amb || !data) {
      caixa.className = "ocupados";
      caixa.textContent = "Escolha o ambiente e a data para ver os horários que já estão reservados.";
      return;
    }
    const idAtual = Number(document.getElementById("editando-id").value) || null;
    const doDia = reservas
      .filter(r => r.status === "reservado" && r.ambiente === amb && r.data === data && r.id !== idAtual)
      .sort((x, y) => x.inicio.localeCompare(y.inicio));

    if (doDia.length === 0) {
      caixa.className = "ocupados livre";
      caixa.textContent = `Nenhum horário reservado em ${nomeAmbiente(amb)} no dia ${formatarData(data)}. Está tudo livre.`;
      return;
    }
    const ini = ler("inicio"), fim = ler("fim");
    const itens = doDia.map(r => {
      const bate = ini && fim && fim > ini && ini < r.fim && r.inicio < fim;
      return `<li class="${bate ? "bate" : ""}"><strong>${r.inicio} às ${r.fim}</strong> · ${seguro(r.solicitante)}${bate ? " — <em>bate com o horário escolhido</em>" : ""}</li>`;
    }).join("");
    const algumBate = doDia.some(r => ini && fim && fim > ini && ini < r.fim && r.inicio < fim);
    caixa.className = "ocupados" + (algumBate ? " alerta" : "");
    caixa.innerHTML = `<p>Já reservado em ${nomeAmbiente(amb)} no dia ${formatarData(data)}:</p><ul>${itens}</ul>`;
  }

  // Data mínima = hoje (o calendário não deixa escolher dia que já passou)
  document.getElementById("data").min = hojeTexto();

  // Veio de "Reservar" num cartão: já escolhe o ambiente
  const ambPedido = params.get("ambiente");
  if (ambPedido && AMBIENTES.some(a => a.id === ambPedido)) {
    escrever("ambiente", ambPedido);
    escrever("data", hojeTexto());
  }

  // Veio de "Editar": preenche com os dados da reserva
  const idEditar = params.get("editar");
  if (idEditar) {
    const r = reservas.find(x => x.id === Number(idEditar) && x.status === "reservado");
    if (r) {
      original = r;
      document.getElementById("editando-id").value = r.id;
      campos.forEach(c => escrever(c, r[c]));
      document.getElementById("titulo-form").textContent = "Editar Reserva";
      document.getElementById("sub-form").textContent = "Altere os campos que precisar e clique em Salvar alterações.";
      document.getElementById("btn-salvar").textContent = "Salvar alterações";
      document.getElementById("link-cancelar-edicao").hidden = false;
      document.title = "Editar Reserva · ReservaCampus";
    } else {
      avisar("Essa reserva não existe ou já foi cancelada. Você pode fazer uma nova reserva abaixo.");
    }
  }

  atualizarOcupados();

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const idEdit = document.getElementById("editando-id").value;
    const nova = {
      id: idEdit ? Number(idEdit) : Date.now(),
      solicitante: ler("solicitante"),
      ambiente: ler("ambiente"),
      data: ler("data"),
      inicio: ler("inicio"),
      fim: ler("fim"),
      finalidade: ler("finalidade"),
      status: "reservado"
    };

    // 1) Campos vazios
    let vazio = null;
    campos.forEach(c => {
      const faltando = !nova[c];
      marcarErro(c, faltando);
      if (faltando && !vazio) vazio = c;
    });
    if (vazio) {
      avisar("Preencha todos os campos obrigatórios.");
      focar(vazio);
      return;
    }

    // 2) Data que já passou
    if (nova.data < hojeTexto()) {
      marcarErro("data", true);
      avisar("Essa data já passou. Escolha a data de hoje ou uma data futura.");
      focar("data");
      return;
    }

    // 3) Horário final depois do inicial
    if (nova.fim <= nova.inicio) {
      marcarErro("fim", true);
      avisar("O horário final precisa ser depois do horário inicial.");
      focar("fim");
      return;
    }

    // 4) Horário de hoje que já passou (ao editar, só confere se mudou o dia ou o início)
    const mudouInicio = !original || original.data !== nova.data || original.inicio !== nova.inicio;
    if (mudouInicio && nova.data === hojeTexto() && nova.inicio < horaAgora()) {
      marcarErro("inicio", true);
      avisar(`Esse horário de hoje já passou (agora são ${horaAgora()}). Escolha um horário a partir de agora.`);
      focar("inicio");
      return;
    }

    // 5) Horário já reservado no mesmo ambiente
    const conflito = temConflito(nova);
    if (conflito) {
      marcarErro("inicio", true);
      marcarErro("fim", true);
      avisar(`Esse horário já está reservado: ${nomeAmbiente(conflito.ambiente)} em ${formatarData(conflito.data)} das ${conflito.inicio} às ${conflito.fim} (${conflito.solicitante}). Escolha outro horário, dia ou ambiente.`);
      atualizarOcupados();
      focar("inicio");
      return;
    }

    if (idEdit) {
      const i = reservas.findIndex(r => r.id === nova.id);
      reservas[i] = nova;
    } else {
      reservas.push(nova);
    }
    salvar();
    // Vai para a página de reservas mostrando um aviso de sucesso
    location.href = "reservas.html?aviso=" + (idEdit ? "atualizada" : "criada");
  });

  // Ao corrigir um campo: tira o vermelho e atualiza a lista de horários ocupados
  campos.forEach(c => {
    elementos(c).forEach(el => {
      el.addEventListener("input", () => { marcarErro(c, false); });
      el.addEventListener("change", atualizarOcupados);
    });
  });
}

// ---------- Página: Reservas ----------
function iniciarReservas() {
  if (!document.getElementById("lista-reservas")) return;

  // Aviso vindo de outra página (reserva criada/atualizada)
  const params = new URLSearchParams(location.search);
  const avisos = {
    criada: "Reserva feita com sucesso!",
    atualizada: "Reserva atualizada com sucesso!"
  };
  const aviso = document.getElementById("aviso-pagina");
  if (avisos[params.get("aviso")]) {
    aviso.textContent = avisos[params.get("aviso")];
    aviso.hidden = false;
    history.replaceState(null, "", "reservas.html"); // para o aviso não voltar ao recarregar
  }

  // ---- Janela de confirmação (feita na própria página, sem popup do navegador) ----
  const janela = document.getElementById("confirmar");
  let aoConfirmar = null;
  let botaoDeOrigem = null;

  function abrirConfirmacao(texto, quandoConfirmar) {
    document.getElementById("modal-texto").textContent = texto;
    aoConfirmar = quandoConfirmar;
    if (typeof janela.showModal === "function") {
      janela.showModal();
    } else if (confirm(texto)) { // navegador muito antigo: usa o popup padrão
      quandoConfirmar();
    }
  }

  function fecharConfirmacao() {
    if (janela.open) janela.close();
    aoConfirmar = null;
    if (botaoDeOrigem && document.contains(botaoDeOrigem)) botaoDeOrigem.focus();
    botaoDeOrigem = null;
  }

  document.getElementById("confirmar-nao").addEventListener("click", fecharConfirmacao);
  document.getElementById("confirmar-sim").addEventListener("click", function () {
    const executar = aoConfirmar;
    fecharConfirmacao();
    if (executar) executar();
  });
  janela.addEventListener("cancel", function (e) { // tecla Esc
    e.preventDefault();
    fecharConfirmacao();
  });
  janela.addEventListener("click", function (e) { // clique fora da caixa
    if (e.target === janela) fecharConfirmacao();
  });

  // Cancelar reserva
  document.getElementById("lista-reservas").addEventListener("click", function (e) {
    const botao = e.target.closest("[data-cancelar]");
    if (!botao) return;
    const r = reservas.find(x => x.id === Number(botao.dataset.cancelar));
    if (!r) return;
    botaoDeOrigem = botao;
    abrirConfirmacao(
      `${nomeAmbiente(r.ambiente)} · ${formatarData(r.data)} · ${r.inicio} às ${r.fim} · ${r.solicitante}`,
      function () {
        r.status = "cancelado";
        salvar();
        aviso.textContent = "Reserva cancelada. O horário ficou livre.";
        aviso.hidden = false;
        mostrarReservas();
      }
    );
  });

  // Filtros
  ["filtro-texto", "filtro-ambiente", "filtro-data", "filtro-status"].forEach(id => {
    document.getElementById(id).addEventListener("input", mostrarReservas);
  });

  document.getElementById("limpar-filtros").addEventListener("click", function () {
    ["filtro-texto", "filtro-ambiente", "filtro-data", "filtro-status"].forEach(id => {
      document.getElementById(id).value = "";
    });
    mostrarReservas();
  });
}

// ---------- Início (roda em todas as páginas) ----------
preencherSelects();
carregar();
mostrarAmbientes();
mostrarReservas();
iniciarFormulario();
iniciarReservas();
