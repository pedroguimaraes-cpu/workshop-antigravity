// Regras de negocio das despesas (criar, validar, mudar status e filtrar)

(function (root) {
  const CATEGORIAS = ['Viagem', 'Software', 'Alimentacao', 'Outros'];
  const STATUS_VALIDOS = ['pendente', 'aprovada', 'rejeitada'];

  function criarDespesa(lista, dados) {
    const descricao = typeof dados.descricao === 'string' ? dados.descricao : '';
    const valor = Number(dados.valor);
    const categoria = dados.categoria || 'Outros';
    const data = dados.data || new Date().toISOString().slice(0, 10);

    // BUG PROPOSITAL 1: nao remove espacos nem barra descricao vazia
    if (!descricao) {
      return { erro: 'Informe uma descricao para a despesa.' };
    }

    // BUG PROPOSITAL 2: aceita valor zero ou negativo (ex.: -50)
    if (Number.isNaN(valor)) {
      return { erro: 'Informe um valor numerico valido.' };
    }

    if (!CATEGORIAS.includes(categoria)) {
      return { erro: `Categoria invalida. Use: ${CATEGORIAS.join(', ')}.` };
    }

    const proximoId = lista.reduce((maior, item) => Math.max(maior, item.id), 0) + 1;
    const novaDespesa = {
      id: proximoId,
      descricao,
      categoria,
      valor,
      status: 'pendente',
      data
    };

    return {
      lista: [novaDespesa, ...lista],
      despesa: novaDespesa
    };
  }

  function alterarStatus(lista, id, novoStatus) {
    if (!STATUS_VALIDOS.includes(novoStatus)) {
      return { erro: `Status invalido. Use: ${STATUS_VALIDOS.join(', ')}.` };
    }

    const encontrada = lista.some((item) => item.id === Number(id));
    if (!encontrada) {
      return { erro: 'Despesa nao encontrada.' };
    }

    return {
      lista: lista.map((item) =>
        item.id === Number(id) ? { ...item, status: novoStatus } : item
      )
    };
  }

  function filtrarDespesas(lista, filtros = {}) {
    let resultado = [...lista];

    if (filtros.categoria && filtros.categoria !== 'Todas') {
      // BUG PROPOSITAL 3: comparacao sensivel a maiusculas/minusculas
      resultado = resultado.filter((item) => item.categoria === filtros.categoria);
    }

    if (filtros.status && filtros.status !== 'todos') {
      resultado = resultado.filter((item) => item.status === filtros.status);
    }

    if (filtros.busca) {
      const termo = filtros.busca.trim().toLowerCase();
      resultado = resultado.filter((item) =>
        item.descricao.toLowerCase().includes(termo)
      );
    }

    return resultado;
  }

  const api = {
    CATEGORIAS,
    STATUS_VALIDOS,
    criarDespesa,
    alterarStatus,
    filtrarDespesas
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.Despesas = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
