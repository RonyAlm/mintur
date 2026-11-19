import { useState } from "react"
import { CheckIcon, CirclePlusIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export interface FacetedFilterOption {
  value: string
  label: string
  count: number
}

interface AccommodationsFacetedFilterProps {
  title: string
  options: FacetedFilterOption[]
  selectedValues: string[]
  onSelectionChange: (values: string[]) => void
}

export function AccommodationsFacetedFilter({
  title,
  options,
  selectedValues,
  onSelectionChange,
}: AccommodationsFacetedFilterProps) {
  const [query, setQuery] = useState("")
  const selected = new Set(selectedValues)
  const visibleOptions = options.filter((option) =>
    option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  )

  function toggleOption(value: string) {
    const nextValues = new Set(selectedValues)
    if (nextValues.has(value)) nextValues.delete(value)
    else nextValues.add(value)
    onSelectionChange(Array.from(nextValues))
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 border-dashed"
            aria-label={`Filtrar por ${title.toLocaleLowerCase()}`}
          />
        }
      >
        <CirclePlusIcon className="size-4" aria-hidden="true" />
        {title}
        {selected.size > 0 && (
          <>
            <span aria-hidden className="mx-1 h-4 border-l" />
            <Badge
              variant="secondary"
              className="rounded-sm px-1 font-normal lg:hidden"
            >
              {selected.size}
            </Badge>
            <span className="hidden gap-1 lg:flex">
              {selected.size > 2 ? (
                <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                  {selected.size} seleccionados
                </Badge>
              ) : (
                options
                  .filter((option) => selected.has(option.value))
                  .map((option) => (
                    <Badge
                      variant="secondary"
                      key={option.value}
                      className="rounded-sm px-1 font-normal"
                    >
                      {option.label}
                    </Badge>
                  ))
              )}
            </span>
          </>
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-0">
        <div className="border-b p-2">
          <Input
            aria-label={`Buscar ${title.toLocaleLowerCase()}`}
            placeholder={title}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div
          role="group"
          aria-label={`Opciones de ${title.toLocaleLowerCase()}`}
          className="max-h-60 overflow-y-auto p-1"
        >
          {visibleOptions.length === 0 ? (
            <p className="px-2 py-3 text-center text-sm text-muted-foreground">
              No se encontraron opciones.
            </p>
          ) : (
            visibleOptions.map((option) => {
              const isSelected = selected.has(option.value)
              return (
                <button
                  key={option.value}
                  type="button"
                  role="checkbox"
                  aria-checked={isSelected}
                  onClick={() => toggleOption(option.value)}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none hover:bg-accent focus-visible:bg-accent"
                >
                  <span
                    aria-hidden="true"
                    className={`flex size-4 items-center justify-center rounded-sm border border-primary ${
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "opacity-50"
                    }`}
                  >
                    <CheckIcon className={`size-3 ${isSelected ? "" : "invisible"}`} />
                  </span>
                  <span className="flex-1">{option.label}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {option.count}
                  </span>
                </button>
              )
            })
          )}
        </div>
        {selected.size > 0 && (
          <div className="border-t p-1">
            <Button
              type="button"
              variant="ghost"
              className="w-full justify-center"
              onClick={() => onSelectionChange([])}
            >
              Limpiar filtro
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
