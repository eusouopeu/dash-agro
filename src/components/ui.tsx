import type { ReactNode } from 'react'
import { ResponsiveContainer, LineChart, Line } from 'recharts'
import type { AnnualIndicators, Empresa } from '../data'
import { Balao, Cartao, GRAFICO, Info, Pilulas, type Textura } from './padrao'

/** Conteúdo de um popover de ajuda: fórmula e explicação do sentido do indicador. */
export interface AjudaIndicador {
  titulo: string
  formula: string
  explicacao: string
}

/** Dica "i" com a fórmula e o sentido do indicador ("quanto maior/menor, ..."). */
export function InfoPopover({ titulo, formula, explicacao }: AjudaIndicador) {
  return (
    <Info titulo={`O que é ${titulo}`}>
      <span className="block font-semibold text-texto">{titulo}</span>
      <span className="mt-1 block">{formula}</span>
      <span className="mt-2 block">{explicacao}</span>
    </Info>
  )
}

/** Dica "i" com várias fórmulas — usada quando um gráfico combina mais de um indicador. */
export function InfoPopoverMultiplo({ itens }: { itens: AjudaIndicador[] }) {
  return (
    <Info titulo="O que são estes indicadores">
      {itens.map((item, i) => (
        <span key={item.titulo} className={`block ${i > 0 ? 'mt-3' : ''}`}>
          <span className="block font-semibold text-texto">{item.titulo}</span>
          <span className="mt-1 block">{item.formula}</span>
          <span className="mt-2 block">{item.explicacao}</span>
        </span>
      ))}
    </Info>
  )
}

/** Alterna entre saldo final e saldo médio para os indicadores de capital de giro (pílulas em trilho). */
export function SeletorBaseCalculo({
  valor,
  onChange,
}: {
  valor: 'final' | 'medio'
  onChange: (v: 'final' | 'medio') => void
}) {
  return (
    <div className="flex shrink-0 flex-col gap-2">
      <span className="text-apoio font-semibold text-texto-sub">Base de cálculo</span>
      <Pilulas
        rotulo="Base de cálculo"
        valor={valor}
        aoMudar={onChange}
        opcoes={[
          { valor: 'final' as const, rotulo: 'Saldo final' },
          { valor: 'medio' as const, rotulo: 'Saldo médio' },
        ]}
      />
    </div>
  )
}

export function Card({ children, className = '', textura }: { children: ReactNode; className?: string; textura?: Textura }) {
  return <Cartao className={className} textura={textura}>{children}</Cartao>
}

/** Título de seção: número em roxo, título e subtítulo. */
export function TituloSecao({
  numero,
  titulo,
  descricao,
}: {
  numero?: string
  titulo: string
  descricao?: string
}) {
  return (
    <div className="mb-6">
      <h2 className="text-titulo font-bold text-texto">
        {numero && <span className="text-primaria">{numero}&nbsp;&nbsp;</span>}
        {titulo}
      </h2>
      {descricao && <p className="mt-2 max-w-(--largura-leitura) text-corpo text-texto-sub">{descricao}</p>}
    </div>
  )
}

/** Moldura de gráfico: título em semibold, subtítulo, fórmula atrás do "i" e legenda acima, centralizada. */
export function MolduraGrafico({
  titulo,
  descricao,
  unidade,
  legenda,
  ajuda,
  children,
}: {
  titulo: string
  descricao?: string
  /** Unidade do eixo — ex.: "% ao ano". */
  unidade?: string
  legenda?: { rotulo: string; cor: string; hachurada?: boolean }[]
  /** Fórmula(s) do(s) indicador(es) do gráfico, para a dica "i". */
  ajuda?: AjudaIndicador[]
  children: ReactNode
}) {
  return (
    <Cartao className="p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="flex items-center gap-2 text-corpo font-semibold text-texto">
          {titulo}
          {ajuda && ajuda.length > 0 && <InfoPopoverMultiplo itens={ajuda} />}
        </h3>
        {unidade && <span className="shrink-0 text-apoio text-texto-sub">{unidade}</span>}
      </div>
      {descricao && <p className="mt-1 text-apoio text-texto-sub">{descricao}</p>}
      {legenda && (
        <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          {legenda.map((l) => (
            <li key={l.rotulo} className="flex items-center gap-2 text-apoio text-texto-sub">
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={
                  l.hachurada
                    ? { border: `1.5px solid ${l.cor}`, backgroundColor: 'transparent' }
                    : { backgroundColor: l.cor }
                }
                aria-hidden="true"
              />
              {l.rotulo}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4">{children}</div>
    </Cartao>
  )
}

/** Tooltip do recharts no vocabulário visual da página. */
export function TooltipCartao({
  active,
  payload,
  label,
  format,
}: {
  active?: boolean
  payload?: { name?: string; value?: number; color?: string }[]
  label?: string | number
  format: (v: number) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <Balao
      titulo={label}
      linhas={payload.map((p) => ({ nome: p.name, cor: p.color, valor: p.value == null ? '—' : format(Number(p.value)) }))}
    />
  )
}

export function Sparkline({ empresa, dataKey }: { empresa: Empresa; dataKey: keyof AnnualIndicators }) {
  const data = empresa.indicadores.map((i) => ({ ano: i.ano, valor: i[dataKey] as number }))
  return (
    <div className="h-7 w-16 shrink-0" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 3, right: 2, left: 2, bottom: 3 }}>
          <Line type="monotone" dataKey="valor" stroke={empresa.cor} strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export const EIXO = {
  tick: GRAFICO.eixo,
  axisLine: { stroke: GRAFICO.grade },
  tickLine: false,
} as const

export const GRADE = { stroke: GRAFICO.grade, strokeDasharray: '0' } as const
