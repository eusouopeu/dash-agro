import { useEffect, useState } from 'react'
import { MoonIcon, SunIcon } from '@heroicons/react/24/outline'

type Tema = 'claro' | 'escuro'

const CHAVE = 'dash-agro:theme'

/* O tema claro é o padrão (não segue o sistema); a escolha feita no botão fica salva. */
function temaSalvo(): Tema {
  try {
    return localStorage.getItem(CHAVE) === 'dark' ? 'escuro' : 'claro'
  } catch {
    return 'claro'
  }
}

/* Botão-ícone de tema: redondo, com fundo e borda, fixo no canto superior direito (ver Layout). */
export function ThemeToggle() {
  const [tema, setTema] = useState<Tema>(temaSalvo)

  useEffect(() => {
    document.documentElement.setAttribute('data-tema', tema)
  }, [tema])

  function alternar() {
    const proximo: Tema = tema === 'escuro' ? 'claro' : 'escuro'
    setTema(proximo)
    try {
      localStorage.setItem(CHAVE, proximo === 'escuro' ? 'dark' : 'light')
    } catch {
      /* navegação privada */
    }
  }

  const escuro = tema === 'escuro'
  const rotulo = escuro ? 'Mudar para tema claro' : 'Mudar para tema escuro'
  const Icone = escuro ? SunIcon : MoonIcon
  const classe =
    'toque flex h-controle w-controle shrink-0 cursor-pointer items-center justify-center rounded-full border border-borda-forte bg-superficie text-texto-2 shadow-camada transition-colors hover:border-primaria hover:bg-primaria-suave hover:text-primaria'

  return (
    <button type="button" onClick={alternar} aria-label={rotulo} title={rotulo} style={{ transform: 'none' }} className={classe}>
      <Icone className="h-5 w-5" aria-hidden />
    </button>
  )
}
