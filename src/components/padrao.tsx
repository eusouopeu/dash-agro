// Componentes do padrão visual do site do Interlúdio (~/Codigos/_shared/design-standards.md, "Componentes de painel",
// e tabelas-e-graficos.md). Cores, raios e tamanhos vêm das variáveis de src/tokens.css.
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export type Textura = 'pontos-a' | 'pontos-b' | 'pontos-c' | 'diagonal-a' | 'diagonal-b'

/* Cartão padrão: fundo de cartão, borda de 1 px, raio de 12 px, sem sombra. O roxo (destaque) leva a diagonal A
   salvo outra textura; as texturas seguem a regra de um cartão texturizado por linha (index.css, "Texturas"). */
export function Cartao({ children, className = '', destaque = false, textura }: { children: ReactNode; className?: string; destaque?: boolean; textura?: Textura }) {
  const tex = textura ?? (destaque ? 'diagonal-a' : undefined)
  return (
    <div
      className={`rounded-card border ${destaque ? 'border-destaque bg-destaque text-sobre-destaque' : 'border-borda-card bg-superficie'} ${tex ? `textura-${tex}` : ''} ${className}`}
    >
      {children}
    </div>
  )
}

/* Selo: forte (purple-700, texto branco), medio (purple-100, texto purple-800) ou neutro (gray-500, texto branco). */
export function Selo({ children, tom = 'forte', className = '' }: { children: ReactNode; tom?: 'forte' | 'medio' | 'neutro'; className?: string }) {
  const tons = {
    forte: 'bg-selo text-sobre-destaque',
    medio: 'bg-primaria-suave text-primaria-forte',
    neutro: 'bg-selo-neutro text-sobre-destaque',
  }
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 font-mono text-micro font-semibold leading-none ${tons[tom]} ${className}`}>
      {children}
    </span>
  )
}

/* Pílulas de alternância: trilho gray-100 arredondado, opções finas, a ativa em branco com borda gray-300 e semibold. */
export function Pilulas<T extends string | number>({
  opcoes,
  valor,
  aoMudar,
  rotulo,
}: {
  opcoes: readonly { valor: T; rotulo: ReactNode; titulo?: string }[]
  valor: T
  aoMudar: (v: T) => void
  rotulo: string
}) {
  return (
    <div role="group" aria-label={rotulo} className="inline-flex flex-wrap items-center gap-0.5 rounded-full bg-fundo p-0.5">
      {opcoes.map((o) => {
        const ativa = o.valor === valor
        return (
          <button
            key={String(o.valor)}
            type="button"
            aria-pressed={ativa}
            title={o.titulo}
            onClick={() => aoMudar(o.valor)}
            className={`toque inline-flex min-h-controle-pequeno cursor-pointer items-center rounded-full border px-controle-x text-apoio transition-colors ${
              ativa ? 'border-borda-forte bg-superficie font-semibold text-texto' : 'border-transparent text-texto-sub hover:text-texto'
            }`}
          >
            {o.rotulo}
          </button>
        )
      })}
    </div>
  )
}

/* Dica "i": o texto que explica (descrição, nota, "como ler") fica num popover ancorado no botão. */
export function Info({ children, titulo = 'Saiba mais', className = '' }: { children: ReactNode; titulo?: string; className?: string }) {
  const [aberto, setAberto] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  const id = useId()
  useEffect(() => {
    if (!aberto) return
    const fora = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false)
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false)
    document.addEventListener('pointerdown', fora)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', fora)
      document.removeEventListener('keydown', esc)
    }
  }, [aberto])
  return (
    <span ref={ref} className={`relative inline-flex align-middle ${className}`}>
      <button
        type="button"
        aria-label={titulo}
        title={titulo}
        aria-expanded={aberto}
        aria-controls={id}
        onClick={() => setAberto((v) => !v)}
        className="toque inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-full border border-borda-forte text-micro leading-none font-bold normal-case tracking-normal text-texto-sub transition-colors hover:border-primaria hover:text-primaria"
      >
        i
      </button>
      {aberto && (
        <span
          id={id}
          role="dialog"
          aria-label={titulo}
          className="absolute left-1/2 top-full z-50 mt-2 block w-72 max-w-[80vw] -translate-x-1/2 rounded-controle border border-borda-card bg-superficie p-4 text-left text-micro font-normal normal-case leading-normal tracking-normal text-texto-2 shadow-camada"
        >
          {children}
        </span>
      )}
    </span>
  )
}

/* Indicador (KPI): rótulo, número grande com a unidade em metade do tamanho e detalhe abaixo. */
export function Kpi({
  rotulo,
  valor,
  unidade,
  prefixo,
  detalhe,
  destaque = false,
  info,
  textura,
}: {
  rotulo: ReactNode
  valor: ReactNode
  unidade?: ReactNode
  prefixo?: ReactNode
  detalhe?: ReactNode
  destaque?: boolean
  info?: ReactNode
  textura?: Textura
}) {
  return (
    <Cartao destaque={destaque} textura={textura} className="flex flex-col p-6">
      <p className={`flex items-center gap-2 font-mono text-micro font-semibold uppercase ${destaque ? 'text-sobre-destaque-2' : 'text-texto-sub'}`}>
        {rotulo}
        {info && <Info titulo="Como ler">{info}</Info>}
      </p>
      <p className={`mt-2 text-numero-chave font-bold ${destaque ? 'text-sobre-destaque' : 'text-texto'}`}>
        {prefixo && <span className="text-unidade font-semibold">{prefixo}&nbsp;</span>}
        {valor}
        {unidade && <span className="text-unidade font-semibold">&nbsp;{unidade}</span>}
      </p>
      {detalhe && <div className={`mt-2 text-micro ${destaque ? 'text-sobre-destaque-2' : 'text-texto-sub'}`}>{detalhe}</div>}
    </Cartao>
  )
}

/* Caixa de tabela: borda de cartão e, no celular, um cartão por linha quando há três colunas ou mais.
   Os rótulos dos pares rótulo-valor saem do cabeçalho (data-rotulo em cada célula). */
export function Tabela({ children, className = '', cartoes = true }: { children: ReactNode; className?: string; cartoes?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [colunas, setColunas] = useState(0)
  useLayoutEffect(() => {
    const caixa = ref.current
    if (!caixa) return
    const rotular = () => {
      const ths = [...caixa.querySelectorAll('thead tr:last-child th')]
      const rotulos = ths.flatMap((th) => Array(Number(th.getAttribute('colspan') ?? 1)).fill(th.textContent?.trim() ?? ''))
      setColunas(rotulos.length)
      caixa.querySelectorAll('tbody tr').forEach((tr) => {
        let k = 0
        tr.querySelectorAll(':scope > td, :scope > th').forEach((td) => {
          if (!td.hasAttribute('data-rotulo')) td.setAttribute('data-rotulo', rotulos[k] ?? '')
          k += Number(td.getAttribute('colspan') ?? 1)
        })
      })
    }
    rotular()
    const obs = new MutationObserver(rotular)
    obs.observe(caixa, { childList: true, subtree: true })
    return () => obs.disconnect()
  }, [])
  return (
    <div ref={ref} className={`caixa-tabela ${cartoes && colunas >= 3 ? 'cartoes' : ''} ${className}`}>
      {children}
    </div>
  )
}

/* Barra dentro da célula: trilho gray-200, barra purple-400 (ou trechos em tons da escala), número semibold
   centrado por cima. `fracao` vai de 0 a 1; coluna em % usa a escala de 0 a 100. */
export function CelulaBarra({ children, fracao, segmentos }: { children: ReactNode; fracao?: number; segmentos?: { fracao: number; tom: number }[] }) {
  const trechos = segmentos ?? (fracao != null ? [{ fracao: Math.max(0.02, Math.min(1, fracao)), tom: 0 }] : [])
  const inicios = trechos.map((_, i) => trechos.slice(0, i).reduce((soma, t) => soma + t.fracao, 0))
  const tomMeio = trechos.find((t, i) => inicios[i] <= 0.5 && inicios[i] + t.fracao > 0.5)?.tom ?? 0
  return (
    <span className="relative block min-w-24 overflow-hidden rounded-marca bg-cinza-200">
      {trechos.map((t, i) => (
        <span
          key={i}
          aria-hidden
          className={`absolute inset-y-0 ${t.tom ? '' : 'bg-barra-celula'}`}
          style={{ left: `${inicios[i] * 100}%`, width: `${Math.min(t.fracao, 1 - inicios[i]) * 100}%`, background: t.tom ? `var(--purple-${t.tom})` : undefined }}
        />
      ))}
      <span className={`relative block px-2 py-1 text-center font-semibold ${tomMeio >= 500 ? 'text-sobre-destaque' : ''}`}>{children}</span>
    </span>
  )
}

/* Sanfona: cabeçalho purple-700 com texto branco, contagem num selo branco e chevron. O cabeçalho inteiro abre e
   fecha (camada ::after do botão, sem o scale de button:active); `acao` fica na linha do cabeçalho, por cima. */
export function Sanfona({ titulo, subtitulo, children, aberto = false, contagem, acao }: { titulo: ReactNode; subtitulo?: ReactNode; children: ReactNode; aberto?: boolean; contagem?: number; acao?: ReactNode }) {
  const [ativo, setAtivo] = useState(aberto)
  return (
    <div className="overflow-hidden rounded-card border border-borda-card bg-superficie">
      <div className="relative flex flex-wrap items-center gap-3 bg-selo px-6 py-4 transition-colors has-[>button:hover]:bg-destaque">
        <button
          type="button"
          onClick={() => setAtivo((v) => !v)}
          aria-expanded={ativo}
          style={{ transform: 'none' }}
          className="min-w-0 flex-1 cursor-pointer text-left after:absolute after:inset-0 after:content-['']"
        >
          <span className="block text-corpo font-semibold text-sobre-destaque">{titulo}</span>
          {subtitulo && <span className="mt-1 block text-apoio text-sobre-destaque-2">{subtitulo}</span>}
        </button>
        {acao && <div className="relative z-10 order-last w-full sm:order-none sm:w-auto">{acao}</div>}
        <span aria-hidden className="pointer-events-none flex shrink-0 items-center gap-3">
          {contagem != null && <span className="rounded-full bg-superficie px-3 py-1 text-apoio font-semibold text-texto-sub">{contagem}</span>}
          <svg viewBox="0 0 20 20" className={`h-5 w-5 text-sobre-destaque transition-transform ${ativo ? 'rotate-180' : ''}`} fill="currentColor">
            <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
          </svg>
        </span>
      </div>
      <div className="grid transition-[grid-template-rows]" style={{ gridTemplateRows: ativo ? '1fr' : '0fr' }}>
        <div className="sanfona-corpo overflow-hidden">{children}</div>
      </div>
    </div>
  )
}

/* Gráficos (Recharts): eixo e grade discretos em gray-200, rótulos em texto fraco, séries em degraus da primária,
   legenda acima e centralizada. */
export const GRAFICO = {
  grade: 'var(--cinza-200)',
  eixo: { fontSize: 14, fill: 'var(--texto-2)', fontFamily: 'IBM Plex Mono, ui-monospace, monospace' },
  series: ['var(--categoria-1)', 'var(--categoria-2)', 'var(--categoria-3)', 'var(--serie-2)'],
  primaria: 'var(--primaria)',
  legenda: { verticalAlign: 'top', align: 'center', iconType: 'circle', iconSize: 8, wrapperStyle: { fontSize: 14, paddingBottom: 8, color: 'var(--texto-2)' } },
} as const

/* Legenda própria, para gráficos que não usam a do Recharts: acima do gráfico e centralizada na linha. */
export function Legenda({ itens }: { itens: { nome: ReactNode; cor: string }[] }) {
  return (
    <ul className="mb-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
      {itens.map((it, i) => (
        <li key={i} className="flex items-center gap-2 text-apoio text-texto-sub">
          <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: it.cor }} />
          {it.nome}
        </li>
      ))}
    </ul>
  )
}

/* Balão de gráfico: camada real, então leva sombra. */
export function Balao({ titulo, linhas }: { titulo?: ReactNode; linhas: { nome: ReactNode; valor: ReactNode; cor?: string }[] }) {
  return (
    <div className="rounded-controle border border-borda-card bg-superficie px-3 py-2 text-micro shadow-camada">
      {titulo != null && <p className="mb-1 text-apoio font-semibold text-texto">{titulo}</p>}
      <ul className="space-y-1">
        {linhas.map((l, i) => (
          <li key={i} className="flex items-center gap-2">
            {l.cor && <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: l.cor }} />}
            <span className="text-texto-sub">{l.nome}</span>
            <span className="ml-auto pl-3 font-semibold text-texto">{l.valor}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* Cartão de gráfico: título em semibold, a conclusão como subtítulo e a explicação atrás do "i". */
export function CartaoGrafico({ titulo, conclusao, explicacao, rotulo, acao, children, className = '', textura }: { titulo: ReactNode; conclusao?: ReactNode; explicacao?: ReactNode; rotulo?: ReactNode; acao?: ReactNode; children: ReactNode; className?: string; textura?: Textura }) {
  return (
    <Cartao textura={textura} className={`p-6 ${className}`}>
      {rotulo && <p className="rotulo mb-2">{rotulo}</p>}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-corpo font-semibold text-texto">
            {titulo}
            {explicacao && <Info titulo="Como ler">{explicacao}</Info>}
          </h3>
          {conclusao && <p className="mt-1 text-apoio text-texto-sub">{conclusao}</p>}
        </div>
        {acao}
      </div>
      <div className="mt-4">{children}</div>
    </Cartao>
  )
}

/* Cabeçalho da página: título com o número da aba em roxo e o selo do objetivo na mesma linha. */
export function TituloPagina({ numero, titulo, selo, subtitulo, acoes }: { numero?: ReactNode; titulo: ReactNode; selo?: ReactNode; subtitulo?: ReactNode; acoes?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-titulo-pagina font-bold text-texto">
          {numero != null && <span className="text-primaria">{numero}&nbsp;&nbsp;</span>}
          {titulo}
          {selo && <Selo className="ml-3 align-middle">{selo}</Selo>}
        </h1>
        {subtitulo && <div className="mt-2 max-w-(--largura-leitura) text-corpo text-texto-sub">{subtitulo}</div>}
      </div>
      {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
    </header>
  )
}
