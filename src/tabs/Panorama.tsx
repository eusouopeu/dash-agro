import { useState } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from 'recharts'
import {
  brf,
  copacol,
  cvale,
  empresas,
  anosComuns,
  indicadorPorAno,
  comBaseCalculo,
  type Empresa,
  type AnnualIndicators,
  type BaseCalculo,
} from '../data'
import { formatDias, formatX, formatBi, formatPct } from '../format'
import { grupos } from '../painel'
import { CicloWaterfall, dominioCiclo } from '../components/CicloWaterfall'
import { ComparativoBarras } from '../components/ComparativoBarras'
import { Pilulas } from '../components/padrao'
import { Card, TituloSecao, MolduraGrafico, TooltipCartao, SeletorBaseCalculo, EIXO, GRADE } from '../components/ui'

const ANOS_SERIE = Array.from(
  new Set(empresas.flatMap((e) => e.indicadores.map((i) => i.ano))),
).sort()

const LEGENDA = empresas.map((e) => ({ rotulo: e.nomeCurto, cor: e.cor }))

/** Série anual de um indicador para as três empresas, com buraco onde falta dado. */
function serie(key: keyof AnnualIndicators, base: BaseCalculo, escala = 1) {
  return ANOS_SERIE.map((a) => {
    const linha: Record<string, number | undefined> = { ano: a }
    for (const e of empresas) {
      const i = e.indicadores.find((x) => x.ano === a)
      const valor = i ? (comBaseCalculo(i, base)[key] as number) : undefined
      linha[e.nomeCurto] = valor === undefined ? undefined : valor * escala
    }
    return linha
  })
}

const AJUDA_CICLO = {
  titulo: 'Ciclo financeiro',
  formula: 'PME + PMR − PMP',
  explicacao: 'Quanto menor o ciclo financeiro, menos dias de caixa próprio a operação prende entre pagar o fornecedor e receber do cliente — negativo significa que o fornecedor financia o giro.',
}
const AJUDA_GIRO_ESTOQUE = {
  titulo: 'Giro do estoque',
  formula: 'CMV ÷ Estoques',
  explicacao: 'Quanto maior o giro do estoque, mais vezes por ano o estoque é vendido e reposto.',
}
const AJUDA_NCG = {
  titulo: 'NCG sobre receita',
  formula: '(Contas a Receber + Estoques − Fornecedores) ÷ Receita Líquida',
  explicacao: 'Quanto menor a NCG sobre receita, menos capital de giro a operação prende — negativa significa que o fornecedor financia o giro, não o caixa próprio da empresa.',
}
const AJUDA_CONVERSAO_CAIXA = {
  titulo: 'Conversão de caixa',
  formula: 'Fluxo de Caixa Operacional ÷ EBITDA',
  explicacao: 'Quanto maior a conversão de caixa, maior a proporção do EBITDA que de fato vira caixa — bem abaixo de 1,0x sinaliza lucro que ainda não virou dinheiro.',
}

export function Panorama({
  ano,
  setAno,
  base,
  setBase,
}: {
  ano: number
  setAno: (a: number) => void
  base: BaseCalculo
  setBase: (b: BaseCalculo) => void
}) {
  const [empresaCicloId, setEmpresaCicloId] = useState<Empresa['id']>(brf.id)

  const atuais = empresas.map((empresa) => ({
    empresa,
    indicador: comBaseCalculo(indicadorPorAno(empresa, ano), base),
  }))
  const brfAtual = comBaseCalculo(indicadorPorAno(brf, ano), base)
  const copacolAtual = comBaseCalculo(indicadorPorAno(copacol, ano), base)
  const cvaleAtual = comBaseCalculo(indicadorPorAno(cvale, ano), base)

  const dominio = dominioCiclo(atuais.map((a) => a.indicador))

  const participantes = atuais

  const receitaCresc = (empresa: Empresa) => {
    const atual = indicadorPorAno(empresa, ano)
    const anterior = empresa.indicadores.find((i) => i.ano === ano - 1)
    if (!anterior) return null
    return (atual.receitaLiquida - anterior.receitaLiquida) / anterior.receitaLiquida
  }

  // A cooperativa com o ciclo mais longo, para nomear o extremo oposto da BRF.
  const cicloMaisLongo = [copacolAtual, cvaleAtual].reduce((a, b) =>
    a.cicloFinanceiroDias >= b.cicloFinanceiroDias ? a : b,
  )
  const empresaCicloMaisLongo = cicloMaisLongo === copacolAtual ? copacol : cvale
  const diferencaCiclo = cicloMaisLongo.cicloFinanceiroDias - brfAtual.cicloFinanceiroDias

  return (
    <div className="space-y-12">
      {/* ---------------------------------------------------------------- */}
      {/* Abertura: a tese                                                  */}
      {/* ---------------------------------------------------------------- */}
      <section>
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <p className="rotulo">
              Setor de proteína animal · exercícios {anosComuns[0]}–{anosComuns[anosComuns.length - 1]}
            </p>
            <h1 className="mt-3 text-titulo-pagina font-bold text-texto">
              Quem financia
              <br />
              o giro do outro?
            </h1>
            <p className="mt-4 text-corpo text-texto-sub">
              Em {ano}, a BRF fecha o ciclo financeiro em{' '}
              <strong className="font-semibold text-texto">{formatDias(brfAtual.cicloFinanceiroDias)}</strong> e a{' '}
              {empresaCicloMaisLongo.nomeCurto} em{' '}
              <strong className="font-semibold text-texto">{formatDias(cicloMaisLongo.cicloFinanceiroDias)}</strong>
              {' — '}
              uma distância de {formatDias(Math.abs(diferencaCiclo))}. Mais abaixo, as cascatas mostram de onde ela
              vem: prazo com fornecedor.
            </p>
            <p className="mt-3 text-corpo text-texto-sub">
              Em capital de giro isso equivale a NCG de{' '}
              <strong className="font-semibold text-texto">{formatPct(brfAtual.ncgSobreReceita)}</strong> da receita
              para a BRF (negativa: o fornecedor financia o giro) contra{' '}
              <strong className="font-semibold text-texto">{formatPct(cicloMaisLongo.ncgSobreReceita)}</strong> da
              receita presos na operação da {empresaCicloMaisLongo.nomeCurto}.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-start gap-4">
            <label className="flex shrink-0 flex-col gap-2">
              <span className="text-apoio font-semibold text-texto-sub">Ano de referência</span>
              <select
                value={ano}
                onChange={(e) => setAno(Number(e.target.value))}
                className="h-controle cursor-pointer rounded-controle border border-borda-forte bg-superficie px-controle-x text-campo font-semibold text-texto hover:border-primaria"
              >
                {anosComuns.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
            <SeletorBaseCalculo valor={base} onChange={setBase} />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* 1. Identificação das três empresas                                */}
      {/* ---------------------------------------------------------------- */}
      <section>
        <TituloSecao titulo="As três empresas" descricao={`Porte e crescimento em ${ano}.`} />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {empresas.map((empresa, i) => {
            const atual = indicadorPorAno(empresa, ano)
            const cresc = receitaCresc(empresa)
            return (
              <Card key={empresa.id} textura={i === 0 ? 'pontos-a' : undefined}>
                <div className="p-6">
                  <p className="rotulo flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: empresa.cor }} aria-hidden="true" />
                    {empresa.subtitulo}
                  </p>
                  <h3 className="mt-2 text-subtitulo font-semibold text-texto">{empresa.nome}</h3>

                  <p className="mt-4 text-apoio font-semibold text-texto-sub">Receita líquida</p>
                  <p className="mt-1 text-numero-chave font-bold text-texto">{formatBi(atual.receitaLiquida)}</p>
                  <p className="mt-1 text-apoio text-texto-sub">
                    {cresc !== null && (
                      <span className="text-texto">
                        <span className="font-semibold">
                          {cresc >= 0 ? '+' : '−'}
                          {Math.abs(cresc * 100).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
                        </span>{' '}
                        vs. {ano - 1}
                      </span>
                    )}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-4 border-t border-borda pt-4">
                    <div>
                      <p className="text-apoio text-texto-sub">Ativo total</p>
                      <p className="mt-1 text-subtitulo font-semibold text-texto">{formatBi(atual.ativoTotal)}</p>
                    </div>
                    <div>
                      <p className="text-apoio text-texto-sub">Patrimônio líquido</p>
                      <p className="mt-1 text-subtitulo font-semibold text-texto">{formatBi(atual.patrimonioLiquido)}</p>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* 2. Recorte do ano, por bloco temático                             */}
      {/* ---------------------------------------------------------------- */}
      <section>
        <TituloSecao
          titulo={`Indicadores de ${ano}`}
          descricao="Quatro blocos temáticos. Indicadores que dependem de dados operacionais fora das demonstrações financeiras aparecem marcados como sem dado."
        />
        <div className="grid gap-6 xl:grid-cols-2">
          {/* Textura: um cartão por linha da grade, alternando lado e variação. */}
          {grupos.map((grupo, i) => (
            <ComparativoBarras key={grupo.id} grupo={grupo} participantes={participantes} ano={ano} textura={i === 0 ? 'pontos-b' : i === 3 ? 'pontos-c' : undefined} />
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* 3. Cascata do ciclo financeiro, por empresa                       */}
      {/* ---------------------------------------------------------------- */}
      <section>
        <TituloSecao
          titulo="Ciclo financeiro por empresa"
          descricao={`Cascata de PME + PMR − PMP em ${ano}, a origem dos dias de ciclo de cada empresa.`}
        />
        <Card className="overflow-hidden">
          <div className="flex flex-wrap gap-2 border-b border-borda p-4">
            <Pilulas
              rotulo="Empresa"
              valor={empresaCicloId}
              aoMudar={setEmpresaCicloId}
              opcoes={atuais.map(({ empresa }) => ({ valor: empresa.id, rotulo: empresa.nomeCurto }))}
            />
          </div>
          <div className="p-6 sm:p-8">
            {(() => {
              const selecionada = atuais.find(({ empresa }) => empresa.id === empresaCicloId) ?? atuais[0]
              return (
                <div className="mx-auto max-w-sm">
                  <CicloWaterfall empresa={selecionada.empresa} indicador={selecionada.indicador} dominio={dominio} />
                </div>
              )
            })()}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-borda bg-fundo px-6 py-3 sm:px-8">
            <span className="flex items-center gap-1.5 text-apoio text-texto-sub">
              <span className="inline-block h-2.5 w-2.5 rounded-marca bg-serie-3" aria-hidden="true" />
              soma dias ao ciclo
            </span>
            <span className="flex items-center gap-1.5 text-apoio text-texto-sub">
              <span className="inline-block h-2.5 w-2.5 rounded-marca border-[1.5px] border-borda-forte" aria-hidden="true" />
              subtrai dias do ciclo
            </span>
            <span className="flex items-center gap-1.5 text-apoio text-texto-sub">
              <span className="inline-block h-2.5 w-2.5 rounded-marca bg-selo" aria-hidden="true" />
              ciclo resultante
            </span>
            <span className="ml-auto text-apoio text-texto-sub">
              base de cálculo: {base === 'final' ? 'saldo final' : 'saldo médio'}
            </span>
          </div>
        </Card>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* 4. Séries e comparativos                                          */}
      {/* ---------------------------------------------------------------- */}
      <section>
        <TituloSecao
          titulo="Séries e comparativos"
          descricao="Evolução no tempo. As três empresas mantêm a mesma cor em todos os gráficos."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <MolduraGrafico titulo="Ciclo financeiro" unidade="dias" legenda={LEGENDA} ajuda={[AJUDA_CICLO]}>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={serie('cicloFinanceiroDias', base)} margin={{ top: 6, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid {...GRADE} vertical={false} />
                <XAxis dataKey="ano" {...EIXO} />
                <YAxis {...EIXO} width={46} />
                <ReferenceLine y={0} stroke="var(--texto-sub)" strokeWidth={1.25} />
                <Tooltip cursor={{ stroke: 'var(--borda-forte)', strokeWidth: 1 }} content={<TooltipCartao format={formatDias} />} />
                {empresas.map((e) => (
                  <Line key={e.id} type="monotone" dataKey={e.nomeCurto} stroke={e.cor} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: 'var(--superficie)' }} connectNulls isAnimationActive={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </MolduraGrafico>

          <MolduraGrafico titulo="Giro do estoque" unidade="x ao ano" legenda={LEGENDA} ajuda={[AJUDA_GIRO_ESTOQUE]}>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={serie('giroEstoque', base)} margin={{ top: 6, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid {...GRADE} vertical={false} />
                <XAxis dataKey="ano" {...EIXO} />
                <YAxis {...EIXO} width={46} domain={[0, 'auto']} />
                <Tooltip cursor={{ stroke: 'var(--borda-forte)', strokeWidth: 1 }} content={<TooltipCartao format={formatX} />} />
                {empresas.map((e) => (
                  <Line key={e.id} type="monotone" dataKey={e.nomeCurto} stroke={e.cor} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: 'var(--superficie)' }} connectNulls isAnimationActive={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </MolduraGrafico>

          <MolduraGrafico titulo="NCG sobre receita" unidade="% da receita" legenda={LEGENDA} ajuda={[AJUDA_NCG]}>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={serie('ncgSobreReceita', base, 100)} margin={{ top: 6, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid {...GRADE} vertical={false} />
                <XAxis dataKey="ano" {...EIXO} />
                <YAxis {...EIXO} width={46} tickFormatter={(v) => `${v}%`} />
                <ReferenceLine y={0} stroke="var(--texto-sub)" strokeWidth={1.25} />
                <Tooltip cursor={{ stroke: 'var(--borda-forte)', strokeWidth: 1 }} content={<TooltipCartao format={(v) => `${v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`} />} />
                {empresas.map((e) => (
                  <Line key={e.id} type="monotone" dataKey={e.nomeCurto} stroke={e.cor} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: 'var(--superficie)' }} connectNulls isAnimationActive={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </MolduraGrafico>

          <MolduraGrafico titulo="Conversão de caixa" unidade="x EBITDA" legenda={LEGENDA} ajuda={[AJUDA_CONVERSAO_CAIXA]}>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={serie('conversaoCaixa', base)} margin={{ top: 6, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid {...GRADE} vertical={false} />
                <XAxis dataKey="ano" {...EIXO} />
                <YAxis {...EIXO} width={46} />
                <ReferenceLine y={1} stroke="var(--texto-sub)" strokeWidth={1.25} strokeDasharray="4 3" />
                <Tooltip cursor={{ stroke: 'var(--borda-forte)', strokeWidth: 1 }} content={<TooltipCartao format={formatX} />} />
                {empresas.map((e) => (
                  <Line key={e.id} type="monotone" dataKey={e.nomeCurto} stroke={e.cor} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: 'var(--superficie)' }} connectNulls isAnimationActive={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </MolduraGrafico>
        </div>
      </section>
    </div>
  )
}
