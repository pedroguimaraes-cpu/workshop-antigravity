// Conecta a interface (index.html) com as regras em src/

const { formatarMoeda, formatarData } = window.Formato;
const { criarDespesa, alterarStatus, filtrarDespesas } = window.Despesas;
const { calcularResumo, categoriaMaiorGasto } = window.Resumo;

let despesas = [
  { id: 1, descricao: 'Licenca editor de codigo', categoria: 'Software', valor: 120.0, status: 'aprovada', data: '2026-12-10' },
  { id: 2, descricao: 'Passagem visita cliente', categoria: 'Viagem', valor: 850.5, status: 'pendente', data: '2026-12-12' },
  { id: 3, descricao: 'Almoco de alinhamento', categoria: 'Alimentacao', valor: 165.0, status: 'aprovada', data: '2026-12-15' },
  { id: 4, descricao: 'Servico de hospedagem', categoria: 'Software', valor: 310.0, status: 'pendente', data: '2026-12-18' },
  { id: 5, descricao: 'Brindes evento interno', categoria: 'Outros', valor: 220.0, status: 'rejeitada', data: '2026-12-19' }
];

const form = document.getElementById('form-despesa');
const campoDescricao = document.getElementById('campo-descricao');
const campoCategoria = document.getElementById('campo-categoria');
const campoValor = document.getElementById('campo-valor');
const campoData = document.getElementById('campo-data');
const mensagemErro = document.getElementById('mensagem-erro');

const filtroBusca = document.getElementById('filtro-busca');
const filtroCategoria = document.getElementById('filtro-categoria');
const filtroStatus = document.getElementById('filtro-status');
const tabelaCorpo = document.getElementById('tabela-corpo');
const destaqueCategoria = document.getElementById('destaque-categoria');

campoData.value = new Date().toISOString().slice(0, 10);

function mostrarErro(texto) {
  if (!texto) {
    mensagemErro.hidden = true;
    mensagemErro.textContent = '';
    return;
  }
  mensagemErro.hidden = false;
  mensagemErro.textContent = texto;
}

function atualizarStatusDespesa(id, status) {
  const resultado = alterarStatus(despesas, id, status);
  if (!resultado.erro) {
    despesas = resultado.lista;
    renderizar();
  }
}

function criarBotao(texto, classe, onClick) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = classe;
  botao.textContent = texto;
  botao.addEventListener('click', onClick);
  return botao;
}

function renderizar() {
  const filtradas = filtrarDespesas(despesas, {
    busca: filtroBusca.value,
    categoria: filtroCategoria.value,
    status: filtroStatus.value
  });

  const resumo = calcularResumo(filtradas);
  document.getElementById('kpi-total').textContent = formatarMoeda(resumo.totalGeral);
  document.getElementById('kpi-aprovado').textContent = formatarMoeda(resumo.totalAprovado);
  document.getElementById('kpi-pendentes').textContent = String(resumo.pendentes);
  document.getElementById('kpi-media').textContent = formatarMoeda(resumo.media);

  tabelaCorpo.textContent = '';

  if (filtradas.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 6;
    td.className = 'vazio';
    td.textContent = 'Nenhuma despesa encontrada para os filtros selecionados.';
    tr.appendChild(td);
    tabelaCorpo.appendChild(tr);
    destaqueCategoria.textContent = '';
    return;
  }

  for (const item of filtradas) {
    const tr = document.createElement('tr');

    const tdData = document.createElement('td');
    tdData.textContent = formatarData(item.data);

    const tdDesc = document.createElement('td');
    tdDesc.textContent = item.descricao;

    const tdCat = document.createElement('td');
    tdCat.textContent = item.categoria;

    const tdValor = document.createElement('td');
    tdValor.className = 'col-valor';
    tdValor.textContent = formatarMoeda(item.valor);

    const tdStatus = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `badge badge-${item.status}`;
    badge.textContent = item.status.charAt(0).toUpperCase() + item.status.slice(1);
    tdStatus.appendChild(badge);

    const tdAcoes = document.createElement('td');
    const wrap = document.createElement('div');
    wrap.className = 'acoes';
    if (item.status !== 'aprovada') {
      wrap.appendChild(criarBotao('Aprovar', 'btn-aprovar', () => atualizarStatusDespesa(item.id, 'aprovada')));
    }
    if (item.status !== 'rejeitada') {
      wrap.appendChild(criarBotao('Rejeitar', 'btn-rejeitar', () => atualizarStatusDespesa(item.id, 'rejeitada')));
    }
    tdAcoes.appendChild(wrap);

    tr.append(tdData, tdDesc, tdCat, tdValor, tdStatus, tdAcoes);
    tabelaCorpo.appendChild(tr);
  }

  const maior = categoriaMaiorGasto(filtradas);
  destaqueCategoria.textContent = maior
    ? `Categoria com maior gasto no filtro atual: ${maior.categoria} (${formatarMoeda(maior.valor)}).`
    : '';
}

form.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const resultado = criarDespesa(despesas, {
    descricao: campoDescricao.value,
    categoria: campoCategoria.value,
    valor: campoValor.value,
    data: campoData.value
  });

  if (resultado.erro) {
    mostrarErro(resultado.erro);
    return;
  }

  mostrarErro('');
  despesas = resultado.lista;
  campoDescricao.value = '';
  campoValor.value = '';
  renderizar();
});

filtroBusca.addEventListener('input', renderizar);
filtroCategoria.addEventListener('change', renderizar);
filtroStatus.addEventListener('change', renderizar);

renderizar();
