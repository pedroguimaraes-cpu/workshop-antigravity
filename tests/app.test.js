const test = require('node:test');
const assert = require('node:assert/strict');
const { formatarData, formatarMoeda } = require('../src/formato');
const { criarDespesa, alterarStatus, filtrarDespesas } = require('../src/despesas');
const { calcularResumo, categoriaMaiorGasto } = require('../src/resumo');

const BASE = [
  { id: 1, descricao: 'Licenca editor', categoria: 'Software', valor: 100, status: 'aprovada', data: '2026-12-10' },
  { id: 2, descricao: 'Passagem cliente', categoria: 'Viagem', valor: 300, status: 'aprovada', data: '2026-12-12' },
  { id: 3, descricao: 'Cafe equipe', categoria: 'Alimentacao', valor: 50, status: 'rejeitada', data: '2026-12-14' }
];

test('formata data ISO para DD/MM/AAAA', () => {
  assert.equal(formatarData('2026-12-10'), '10/12/2026');
});

test('formata moeda em reais', () => {
  const texto = formatarMoeda(125.5);
  assert.match(texto, /125,50/);
});

test('cria uma nova despesa valida com status pendente', () => {
  const res = criarDespesa(BASE, { descricao: 'Hotel', categoria: 'Viagem', valor: 400, data: '2026-12-20' });
  assert.equal(res.erro, undefined);
  assert.equal(res.lista.length, 4);
  assert.equal(res.despesa.status, 'pendente');
});

test('altera status de uma despesa existente', () => {
  const res = alterarStatus(BASE, 1, 'rejeitada');
  assert.equal(res.erro, undefined);
  assert.equal(res.lista.find((d) => d.id === 1).status, 'rejeitada');
});

test('filtra despesas por categoria exatamente escrita', () => {
  const res = filtrarDespesas(BASE, { categoria: 'Viagem' });
  assert.equal(res.length, 1);
  assert.equal(res[0].descricao, 'Passagem cliente');
});

test('calcula resumo quando nao ha despesas pendentes', () => {
  const resumo = calcularResumo(BASE);
  assert.equal(resumo.totalItens, 3);
  assert.equal(resumo.totalGeral, 450);
  assert.equal(resumo.totalAprovado, 400);
  assert.equal(resumo.media, 150);
});

test('identifica a categoria com maior gasto', () => {
  const maior = categoriaMaiorGasto(BASE);
  assert.deepEqual(maior, { categoria: 'Viagem', valor: 300 });
});
