// Funcoes de formatacao (reutilizadas pela tela e pelos testes)

(function (root) {
  function formatarMoeda(valor) {
    const numero = Number(valor);
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(numero);
  }

  function formatarData(dataIso) {
    if (!dataIso || typeof dataIso !== 'string') return '-';
    const partes = dataIso.split('-');
    if (partes.length !== 3) return dataIso;
    const [ano, mes, dia] = partes;
    return `${dia}/${mes}/${ano}`;
  }

  const api = { formatarMoeda, formatarData };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.Formato = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
