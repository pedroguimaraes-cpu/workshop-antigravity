// Calculos de resumo e indicadores do painel

(function (root) {
  function calcularResumo(lista) {
    const totalItens = lista.length;
    const totalGeral = lista.reduce((soma, item) => soma + item.valor, 0);

    // BUG PROPOSITAL 4: soma "pendente" junto com "aprovada" no total aprovado!
    const totalAprovado = lista
      .filter((item) => item.status === 'aprovada' || item.status === 'pendente')
      .reduce((soma, item) => soma + item.valor, 0);

    const pendentes = lista.filter((item) => item.status === 'pendente').length;

    // BUG PROPOSITAL 5: divisao por zero quando a lista esta vazia (gera NaN)
    const media = totalGeral / totalItens;

    return {
      totalItens,
      totalGeral,
      totalAprovado,
      pendentes,
      media
    };
  }

  function totalPorCategoria(lista) {
    const mapa = {};
    for (const item of lista) {
      mapa[item.categoria] = (mapa[item.categoria] || 0) + item.valor;
    }
    return mapa;
  }

  function categoriaMaiorGasto(lista) {
    const porCategoria = totalPorCategoria(lista);
    let maiorCategoria = null;
    let maiorValor = 0;

    for (const [categoria, valor] of Object.entries(porCategoria)) {
      if (valor > maiorValor) {
        maiorValor = valor;
        maiorCategoria = categoria;
      }
    }

    return maiorCategoria ? { categoria: maiorCategoria, valor: maiorValor } : null;
  }

  const api = {
    calcularResumo,
    totalPorCategoria,
    categoriaMaiorGasto
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.Resumo = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
