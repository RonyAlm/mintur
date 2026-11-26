import { useEffect, useRef, useState } from "react"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { Input } from "@/components/ui/input"
import { georefApi } from "../../api/georef.api"

const DEBOUNCE_MS = 300
const MAX_RESULTS = 20
const CACHE_TTL_MS = 1000 * 60 * 60 * 24 // 24 horas

const memoryCache = new Map<string, string[]>()
const inflight = new Map<string, Promise<string[]>>()

function cacheKey(provinceId: string, query: string) {
  return `${provinceId}\u0000${query.trim().toLocaleLowerCase()}`
}

function readLocalCache(key: string): string[] | null {
  try {
    const raw = localStorage.getItem(`georef:localidad:${key}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { names: string[]; at: number }
    if (Date.now() - parsed.at > CACHE_TTL_MS) {
      localStorage.removeItem(`georef:localidad:${key}`)
      return null
    }
    return parsed.names
  } catch {
    return null
  }
}

function writeLocalCache(key: string, names: string[]) {
  try {
    localStorage.setItem(`georef:localidad:${key}`, JSON.stringify({ names, at: Date.now() }))
  } catch {
    // Ignorar errores de cuota o entornos sin localStorage.
  }
}

function loadLocalities(provinceId: string, query: string): Promise<string[]> {
  const key = cacheKey(provinceId, query)

  const cached = memoryCache.get(key) ?? readLocalCache(key)
  if (cached) return Promise.resolve(cached)

  const existing = inflight.get(key)
  if (existing) return existing

  const request = georefApi
    .listLocalities(provinceId, { nombre: query.trim() || undefined, max: MAX_RESULTS })
    .then((localities) => {
      const names = localities.map(({ nombre }) => nombre)
      memoryCache.set(key, names)
      writeLocalCache(key, names)
      return names
    })
    .catch((error) => {
      inflight.delete(key)
      throw error
    })

  inflight.set(key, request)
  return request
}

interface LocalityAutocompleteProps {
  provinceId: string
  value: string
  onValueChange: (value: string) => void
  ariaLabel: string
  placeholder?: string
}

/**
 * Selector de localidades con búsqueda server-side, debounce, cache en memoria
 * y en localStorage, y descarte de respuestas obsoletas. Si la API de Georef
 * devuelve un error (p. ej. 429 por rate limit), degrada a un campo de texto
 * libre para no bloquear la carga.
 */
export function LocalityAutocomplete({
  provinceId,
  value,
  onValueChange,
  ariaLabel,
  placeholder,
}: LocalityAutocompleteProps) {
  const [query, setQuery] = useState("")
  const [options, setOptions] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const requestIdRef = useRef(0)

  useEffect(() => {
    const requestId = ++requestIdRef.current

    const timeout = setTimeout(() => {
      loadLocalities(provinceId, query)
        .then((names) => {
          if (requestIdRef.current !== requestId) return
          setOptions(names)
          setLoading(false)
        })
        .catch(() => {
          if (requestIdRef.current !== requestId) return
          setOptions([])
          setLoading(false)
          setError(true)
        })
    }, DEBOUNCE_MS)

    return () => {
      clearTimeout(timeout)
    }
  }, [provinceId, query])

  function handleInputValueChange(nextQuery: string) {
    setQuery(nextQuery)
    setLoading(true)
    setError(false)
  }

  if (error) {
    return (
      <div className="grid gap-1">
        <Input
          aria-label={ariaLabel}
          value={value}
          placeholder="Ingresar localidad…"
          onChange={(event) => onValueChange(event.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          No se pudo consultar Georef. Ingresá la localidad manualmente.
        </p>
      </div>
    )
  }

  return (
    <Combobox
      items={options}
      value={value || null}
      onValueChange={(selected) => onValueChange(selected ?? "")}
      onInputValueChange={handleInputValueChange}
      filter={() => true}
    >
      <ComboboxInput
        aria-label={ariaLabel}
        placeholder={loading ? "Buscando localidades…" : placeholder}
        className="w-full"
      />
      <ComboboxContent>
        <ComboboxEmpty>{loading ? "Buscando localidades…" : "No se encontraron localidades."}</ComboboxEmpty>
        <ComboboxList>
          {(option) => <ComboboxItem key={option} value={option}>{option}</ComboboxItem>}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
