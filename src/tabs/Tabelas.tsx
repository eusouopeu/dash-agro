import { ArrowDownTrayIcon } from '@heroicons/react/24/outline'
import { empresas, todosAnos, indicadorOpcional, comBaseCalculo, type Empresa, type BaseCalculo } from '../data'
import { ROWS, type IndicatorRow } from '../format'
import { TituloSecao, InfoPopover, SeletorBaseCalculo } from '../components/ui'
import { Info, Tabela } from '../components/padrao'

interface Celula {
  row: IndicatorRow
  valor: number | null
}

interface Linha {
  empresa: Empresa
  celulas: Celula[]
}

/**
 * Ponto e vírgula como separador e BOM no início: é o que faz o Excel em português
 * abrir o arquivo já com as colunas separadas e os acentos corretos.
 */
function downloadCsv(ano: number, linhas: Linha[]) {
  const header = ['Instituição', ...ROWS.map((r) => `${r.label} (${r.unit})`)]
  const body = linhas.map((l) => [
    l.empresa.nomeCurto,
    ...l.celulas.map((c) => (c.valor === null ? '' : c.row.csv(c.valor))),
  ])
  const csv = [header, ...body].map((line) => line.join(';')).join('\r\n')

  const blob = new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `indicadores-${ano}.csv`
  link.click()
  // Revogar no mesmo tick cancela o download em alguns navegadores.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function TabelaAno({ ano, base }: { ano: number; base: BaseCalculo }) {
  const presentes = empresas.filter((e) => indicadorOpcional(e, ano) !== null)

  const linhas: Linha[] = empresas.map((empresa) => {
    const bruto = indicadorOpcional(empresa, ano)
    const atual = bruto ? comBaseCalculo(bruto, base) : null
    return {
      empresa,
      celulas: ROWS.map((row) => ({
        row,
        valor: atual ? (atual[row.key] as number) : null,
      })),
    }
  })

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-titulo font-bold text-texto">
          <span className="rotulo mr-3 align-middle">Exercício</span>
          {ano}
        </h3>
        <button
          type="button"
          onClick={() => downloadCsv(ano, linhas)}
          className="toque flex h-controle cursor-pointer items-center gap-2 rounded-controle border border-borda-forte bg-superficie px-controle-x text-apoio font-semibold text-texto-sub transition-colors hover:border-primaria hover:text-primaria"
        >
          <ArrowDownTrayIcon className="h-4 w-4" />
          Baixar CSV
        </button>
      </div>

      {presentes.length < empresas.length && (
        <p className="text-apoio text-texto-sub">Com dado neste exercício: {presentes.map((e) => e.nomeCurto).join(', ')}</p>
      )}

      <Tabela>
        <table className="tabela sm:min-w-[1100px]">
          <caption className="sr-only">Indicadores operacionais das três empresas no exercício de {ano}.</caption>
          <thead>
            <tr>
              <th scope="col">Instituição</th>
              {ROWS.map((row) => (
                <th key={row.key} scope="col" className="num">
                  <span className="inline-flex items-center justify-end gap-2 [&_button]:border-sobre-destaque-2 [&_button]:text-sobre-destaque">
                    {row.curto}
                    <InfoPopover titulo={row.label} formula={row.formula} explicacao={row.explicacao} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {linhas.map((l) => (
              <tr key={l.empresa.id}>
                <td className="whitespace-nowrap">
                  <span className="mr-2 inline-block h-2 w-2 rounded-full align-middle" style={{ backgroundColor: l.empresa.cor }} aria-hidden="true" />
                  {l.empresa.nomeCurto}
                </td>
                {l.celulas.map(({ row, valor }) => (
                  <td key={row.key} className="num" data-rotulo={row.label}>
                    {valor === null ? '—' : row.format(valor)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Tabela>
    </section>
  )
}

export function Tabelas({ base, setBase }: { base: BaseCalculo; setBase: (b: BaseCalculo) => void }) {
  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <TituloSecao
          titulo="Indicadores por exercício"
          descricao="Uma tabela por ano, com o valor de cada indicador para as três empresas."
        />
        <SeletorBaseCalculo valor={base} onChange={setBase} />
      </div>

      <p className="-mt-4 flex items-center gap-2 text-apoio font-semibold text-texto-sub">
        Sobre a base de cálculo
        <Info titulo="Sobre a base de cálculo">
          "Saldo final" usa o saldo de estoques, contas a receber e fornecedores no fim do próprio exercício; "saldo
          médio" usa a média com o saldo do exercício anterior, convenção mais comum para indicadores de prazo. No
          primeiro exercício de cada empresa não há saldo anterior na base, então a tabela mantém o saldo final mesmo com
          "saldo médio" selecionado.
        </Info>
      </p>

      {todosAnos.map((ano) => (
        <TabelaAno key={ano} ano={ano} base={base} />
      ))}
    </div>
  )
}
