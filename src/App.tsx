import { useEffect, useState } from 'react'
import {
  PresentationChartLineIcon,
  TableCellsIcon,
  BookOpenIcon,
  VariableIcon,
} from '@heroicons/react/24/outline'
import { ThemeToggle } from './components/ThemeToggle'
import { anoPadrao, type BaseCalculo } from './data'
import { Panorama } from './tabs/Panorama'
import { Tabelas } from './tabs/Tabelas'
import { Fontes } from './tabs/Fontes'
import { Metodologia } from './tabs/Metodologia'

type AbaId = 'panorama' | 'indicadores' | 'fontes' | 'metodologia'

const ABAS: {
  id: AbaId
  rotulo: string
  rotuloCurto: string
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
}[] = [
  { id: 'panorama', rotulo: 'Panorama geral', rotuloCurto: 'Panorama', icon: PresentationChartLineIcon },
  { id: 'indicadores', rotulo: 'Tabela de indicadores', rotuloCurto: 'Indicadores', icon: TableCellsIcon },
  { id: 'fontes', rotulo: 'Fontes de dados', rotuloCurto: 'Fontes', icon: BookOpenIcon },
  { id: 'metodologia', rotulo: 'Metodologia', rotuloCurto: 'Metodologia', icon: VariableIcon },
]

function abaDaUrl(): AbaId {
  const h = window.location.hash.replace('#', '')
  return ABAS.some((a) => a.id === h) ? (h as AbaId) : 'panorama'
}

export default function App() {
  const [aba, setAba] = useState<AbaId>(abaDaUrl)
  const [ano, setAno] = useState<number>(anoPadrao)
  const [base, setBase] = useState<BaseCalculo>('final')

  // Cada aba é endereçável, então um link pode apontar direto para a metodologia.
  useEffect(() => {
    const sincronizar = () => setAba(abaDaUrl())
    window.addEventListener('hashchange', sincronizar)
    return () => window.removeEventListener('hashchange', sincronizar)
  }, [])

  const irPara = (id: AbaId) => {
    setAba(id)
    window.history.replaceState(null, '', `#${id}`)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="min-h-screen bg-fundo">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-controle focus:bg-selo focus:px-4 focus:py-2 focus:text-apoio focus:font-semibold focus:text-sobre-destaque"
      >
        Pular para o conteúdo
      </a>

      {/* ---------------------------------------------------------------- */}
      {/* Navegação lateral — desktop                                       */}
      {/* ---------------------------------------------------------------- */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-borda bg-barra lg:flex">
        <div className="flex items-start justify-between gap-2 px-6 pb-7 pt-8">
          <div>
          <p className="rotulo rotulo-barra">Análise setorial</p>
          <p className="mt-2 text-subtitulo font-bold leading-tight text-texto">
            BRF
            <span className="mx-1 font-normal text-texto-sub">·</span>
            Copacol
            <span className="mx-1 font-normal text-texto-sub">·</span>
            C.Vale
          </p>
          <p className="mt-1 text-apoio text-texto-sub">Proteína e grãos · 2021–2025</p>
          </div>
          <ThemeToggle />
        </div>

        <nav aria-label="Seções do painel" className="flex-1 px-3">
          <ul className="space-y-0.5">
            {ABAS.map((a) => {
              const ativa = aba === a.id
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => irPara(a.id)}
                    aria-current={ativa ? 'page' : undefined}
                    className={`flex min-h-controle w-full cursor-pointer items-center gap-3 rounded-controle border px-controle-x py-1 text-left text-apoio transition-colors ${
                      ativa
                        ? "relative border-transparent bg-aba-ativa font-semibold text-primaria-forte before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-full before:bg-primaria before:content-['']"
                        : 'border-transparent font-medium text-texto-2 hover:bg-borda/60 hover:text-texto'
                    }`}
                  >
                    <a.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    {a.rotulo}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-borda px-6 py-5">
          <p className="text-apoio text-texto-sub">
            Projeto pessoal de análise de dados públicos
          </p>
          <p className="mt-1 text-apoio font-semibold text-texto">Pedro Caio Feitosa Teles</p>
        </div>
      </aside>

      {/* ---------------------------------------------------------------- */}
      {/* Conteúdo                                                          */}
      {/* ---------------------------------------------------------------- */}
      <div className="lg:pl-64">
        <main id="conteudo" className="mx-auto max-w-6xl px-5 pb-28 pt-8 sm:px-8 sm:pt-12 lg:pb-20">
          {aba === 'panorama' && <Panorama ano={ano} setAno={setAno} base={base} setBase={setBase} />}
          {aba === 'indicadores' && <Tabelas base={base} setBase={setBase} />}
          {aba === 'fontes' && <Fontes />}
          {aba === 'metodologia' && <Metodologia />}

          <footer className="mt-16 border-t border-borda-card pt-6 lg:hidden">
            <p className="text-apoio leading-relaxed text-texto-sub">
              Projeto pessoal de análise de dados públicos — Pedro Caio Feitosa Teles
            </p>
          </footer>
        </main>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Navegação inferior — mobile, só ícones                            */}
      {/* ---------------------------------------------------------------- */}
      <nav
        aria-label="Seções do painel"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-borda bg-barra pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="flex">
          {ABAS.map((a) => {
            const ativa = aba === a.id
            return (
              <li key={a.id} className="flex-1">
                <button
                  type="button"
                  onClick={() => irPara(a.id)}
                  aria-current={ativa ? 'page' : undefined}
                  aria-label={a.rotulo}
                  title={a.rotulo}
                  className="relative flex h-16 w-full items-center justify-center"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-controle transition-colors ${
                      ativa ? 'bg-primaria-suave text-primaria' : 'text-texto-sub'
                    }`}
                  >
                    <a.icon className="h-[22px] w-[22px]" aria-hidden="true" />
                  </span>
                </button>
              </li>
            )
          })}
          <li className="flex flex-1">
            <ThemeToggle variante="barra" />
          </li>
        </ul>
      </nav>
    </div>
  )
}
