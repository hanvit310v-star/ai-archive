import { useEffect } from 'react'
import { site } from '../config'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : site.name
  }, [title])
}
