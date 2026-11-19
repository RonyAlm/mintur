
import { useMemo, useState } from "react"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronsUpDownIcon,
  CheckIcon,
  FileDownIcon,
  HotelIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  XIcon,
  CheckCircle2Icon,
  XCircleIcon,
} from "lucide-react"
import { createColumnHelper, useTable } from "@tanstack/react-table"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import type { Accommodation } from "../types/accommodation.types"
import {
  accommodationColumnLabels,
  accommodationTypeLabels,
  exportAccommodationsToPdf,
} from "../utils/exportAccommodationsPdf"


import { accommodationsTableFeatures } from "./accommodations-table-features"
import { AccommodationActionsMenu } from "./AccommodationActionsMenu"
import {
  AccommodationsFacetedFilter,
  type FacetedFilterOption,
} from "./AccommodationsFacetedFilter"

const EMPTY_LOCALITY_FILTER = "__empty_locality__"
const STATUS_FILTER_OPTIONS = [
  { value: "active", label: "Activo" },
  { value: "inactive", label: "Inactivo" },
]

const columnHelper = createColumnHelper<
  typeof accommodationsTableFeatures,
  Accommodation
>()

type AccommodationsTableProps = {
  accommodations: Accommodation[]
  loading: boolean
  onSelect?: (accommodation: Accommodation) => void
  onEdit?: (accommodation: Accommodation) => void
  onToggleStatus?: (accommodation: Accommodation) => void
}

export function AccommodationsTable({
  accommodations,
  loading,
  onSelect,
  onEdit,
  onToggleStatus,
}: AccommodationsTableProps) {
  const [search, setSearch] = useState("")
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [selectedLocalities, setSelectedLocalities] = useState<string[]>([])
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([])
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({
    totalRooms: false, totalBeds: false, email: false, website: false,
    phoneTwo: false, addressMap: false, instagram: false, facebook: false,
  })

  const typeOptions = useMemo<FacetedFilterOption[]>(
    () => Object.entries(accommodationTypeLabels).map(([value, label]) => ({
      value,
      label,
      count: accommodations.filter((item) => item.type === value).length,
    })),
    [accommodations],
  )

  const localityOptions = useMemo<FacetedFilterOption[]>(() => {
    const counts = new Map<string, number>()
    accommodations.forEach((item) => {
      const value = item.locality?.trim() ? item.locality : EMPTY_LOCALITY_FILTER
      counts.set(value, (counts.get(value) ?? 0) + 1)
    })
    return Array.from(counts, ([value, count]) => ({
      value,
      label: value === EMPTY_LOCALITY_FILTER ? "Sin localidad" : value,
      count,
    })).sort((left, right) => left.label.localeCompare(right.label, "es"))
  }, [accommodations])

  const statusOptions = useMemo<FacetedFilterOption[]>(
    () => STATUS_FILTER_OPTIONS.map((option) => ({
      ...option,
      count: accommodations.filter((item) =>
        option.value === "active" ? item.isActive : !item.isActive,
      ).length,
    })),
    [accommodations],
  )

  const facetFilteredAccommodations = useMemo(
    () => accommodations.filter((item) => {
      const matchesType = selectedTypes.length === 0 || selectedTypes.includes(item.type)
      const locality = item.locality?.trim() ? item.locality : EMPTY_LOCALITY_FILTER
      const matchesLocality = selectedLocalities.length === 0 || selectedLocalities.includes(locality)
      const status = item.isActive ? "active" : "inactive"
      const matchesStatus = selectedStatuses.length === 0 || selectedStatuses.includes(status)
      return matchesType && matchesLocality && matchesStatus
    }),
    [accommodations, selectedTypes, selectedLocalities, selectedStatuses],
  )

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor((row) => row.organization.name, {
          id: "name",
          header: ({ column }) => (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
            >
              Nombre
              {column.getIsSorted() === "asc" ? (
                <ArrowUpIcon />
              ) : column.getIsSorted() === "desc" ? (
                <ArrowDownIcon />
              ) : (
                <ChevronsUpDownIcon />
              )}
            </Button>
          ),
          cell: ({ getValue }) => <div className="min-w-40 font-medium">{getValue()}</div>,
        }),
        columnHelper.accessor("locality", {
          header: ({ column }) => (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Localidad
              {column.getIsSorted() === "asc" ? (
                <ArrowUpIcon />
              ) : column.getIsSorted() === "desc" ? (
                <ArrowDownIcon />
              ) : (
                <ChevronsUpDownIcon />
              )}
            </Button>
          ),
          cell: ({ getValue }) => getValue() || "—",
        }),
        columnHelper.accessor("address", {
          header: "Dirección",
          cell: ({ getValue }) => getValue() || "—",
        }),
        columnHelper.accessor("type", {
          header: ({ column }) => (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
            >
              Tipo
              {column.getIsSorted() === "asc" ? (
                <ArrowUpIcon />
              ) : column.getIsSorted() === "desc" ? (
                <ArrowDownIcon />
              ) : (
                <ChevronsUpDownIcon />
              )}
            </Button>
          ),
          cell: ({ getValue }) => (
            <Badge variant="secondary">
              {accommodationTypeLabels[getValue()]}
            </Badge>
          ),
        }),
        columnHelper.accessor("capacity", {
          header: "Plazas",
          cell: ({ getValue }) => getValue() == null ? "—" : `${getValue()} plazas`,
        }),
        columnHelper.accessor("phoneOne", {
          header: "Teléfono principal",
          cell: ({ getValue }) => getValue() || "—",
        }),
        columnHelper.accessor("phoneTwo", { header: "Teléfono secundario", cell: ({ getValue }) => getValue() || "—" }),
        columnHelper.accessor("email", { header: "Correo electrónico", cell: ({ getValue }) => getValue() || "—" }),
        columnHelper.accessor("website", { header: "Sitio web", cell: ({ getValue }) => getValue() || "—" }),
        columnHelper.accessor("addressMap", { header: "Ubicación en mapa", cell: ({ getValue }) => getValue() || "—" }),
        columnHelper.accessor("instagram", { header: "Instagram", cell: ({ getValue }) => getValue() || "—" }),
        columnHelper.accessor("facebook", { header: "Facebook", cell: ({ getValue }) => getValue() || "—" }),
        columnHelper.accessor("totalRooms", {
          header: "Habitaciones",
          cell: ({ getValue }) => getValue() ?? "—",
        }),
        columnHelper.accessor("totalBeds", {
          header: "Camas",
          cell: ({ getValue }) => getValue() ?? "—",
        }),
        columnHelper.accessor("isActive", {
          header: ({ column }) => (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Estado
              {column.getIsSorted() === "asc" ? (
                <ArrowUpIcon />
              ) : column.getIsSorted() === "desc" ? (
                <ArrowDownIcon />
              ) : (
                <ChevronsUpDownIcon />
              )}
            </Button>
          ),
          cell: ({ getValue }) => {
            const active = getValue()

            return (
              <Badge
                variant={active ? "secondary" : "outline"}
                className={
                  active
                    ? "px-2 text-emerald-950 bg-emerald-300/40 dark:bg-emerald-900/40 dark:text-emerald-200"
                    : "px-2 text-amber-900 bg-amber-400/40 dark:bg-amber-900/40 dark:text-amber-200"
                }
              >
                 {active 
                 ? (
                   <div className="flex items-center gap-1">
                     <CheckCircle2Icon className="size-3" aria-hidden="true" />
                     Activo
                   </div>
                 ) 
                   : (
                     <div className="flex items-center gap-1">
                       <XCircleIcon className="size-3" aria-hidden="true" />
                       Inactivo
                     </div>
                   )
                }
                
              </Badge>
            )
          },
        }),
      ]),
    []
  )

  const table = useTable({
    features: accommodationsTableFeatures,
    data: facetFilteredAccommodations,
    columns,
    initialState: {
      pagination: { pageIndex: 0, pageSize: 10 },
    },
    globalFilterFn: (row, _columnId, value) => {
      const query = String(value).trim().toLocaleLowerCase()
      const item = row.original

      return [
        item.organization.name,
        item.locality,
        item.address,
        accommodationTypeLabels[item.type],
      ].some((field) => field?.toLocaleLowerCase().includes(query))
    },
  })

  const filteredCount = table.getFilteredRowModel().rows.length
  const rows = table.getRowModel().rows
  const pagination = table.state.pagination
  const pageCount = table.getPageCount()
  const firstItem =
    filteredCount === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1
  const lastItem = Math.min(
    (pagination.pageIndex + 1) * pagination.pageSize,
    filteredCount
  )
  const hasSelectedFacets =
    selectedTypes.length > 0 || selectedLocalities.length > 0 || selectedStatuses.length > 0
  const hasActiveFilters = Boolean(search.trim()) || hasSelectedFacets

  function resetFilters() {
    setSearch("")
    setSelectedTypes([])
    setSelectedLocalities([])
    setSelectedStatuses([])
    table.setGlobalFilter("")
    table.setPageIndex(0)
  }

  return (
    <>
      <div className="flex flex-col gap-3 p-4 pt-0 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 w-full sm:max-w-md">
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            aria-label="Buscar alojamientos"
            placeholder="Buscar por nombre, tipo, localidad..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              table.setGlobalFilter(event.target.value)
              table.setPageIndex(0)
            }}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AccommodationsFacetedFilter
            title="Tipo"
            options={typeOptions}
            selectedValues={selectedTypes}
            onSelectionChange={(values) => {
              setSelectedTypes(values)
              table.setPageIndex(0)
            }}
          />
          <AccommodationsFacetedFilter
            title="Localidad"
            options={localityOptions}
            selectedValues={selectedLocalities}
            onSelectionChange={(values) => {
              setSelectedLocalities(values)
              table.setPageIndex(0)
            }}
          />
          <AccommodationsFacetedFilter
            title="Estado"
            options={statusOptions}
            selectedValues={selectedStatuses}
            onSelectionChange={(values) => {
              setSelectedStatuses(values)
              table.setPageIndex(0)
            }}
          />
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Restablecer filtros"
              onClick={resetFilters}
            >
              Restablecer
              <XIcon className="ml-1 size-4" aria-hidden="true" />
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button type="button" variant="outline" className="shrink-0" />}>
              <SlidersHorizontalIcon className="mr-2 size-4" />
              Columnas
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="px-4 w-full max-h-80 overflow-y-auto">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="py-4">Mostrar columnas</DropdownMenuLabel>
                {table.getAllLeafColumns().map((column) => (
                  <DropdownMenuItem
                    key={column.id}
                    closeOnClick={false}
                    onClick={() => setVisibleColumns((current) => ({
                      ...current,
                      [column.id]: !(current[column.id] ?? true),
                    }))}
                  >
                    <span className="flex w-full items-center gap-2">
                      <CheckIcon className={`size-4 ${visibleColumns[column.id] ?? true ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
                      {accommodationColumnLabels[column.id] ?? column.id}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            type="button"
            variant="default"
            className="bg-green-600 text-green-50 dark:bg-green-500/70
            cursor-pointer shrink-0 hover:bg-green-600/80 dark:hover:bg-green-500/80"
            disabled={loading || filteredCount === 0}
            onClick={() =>
              exportAccommodationsToPdf(
                table.getFilteredRowModel().rows.map((row) => row.original),
                { visibleColumns },
              )
            }
          >
            <FileDownIcon className="mr-2 size-4" />
            Exportar PDF
          </Button>

        </div>
      </div>

      {loading ? (
        <div className="space-y-3 p-4">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
          <HotelIcon
            className="size-8 text-muted-foreground/60"
            aria-hidden
          />
          <p className="font-medium">
            {hasActiveFilters
              ? "No se encontraron alojamientos"
              : "No hay alojamientos disponibles"}
          </p>
          <p className="text-sm text-muted-foreground">
            {search.trim()
              ? `No hay coincidencias para “${search.trim()}”.`
              : hasSelectedFacets
                ? "No hay alojamientos que coincidan con los filtros seleccionados."
                : "Los alojamientos se mostrarán cuando estén disponibles para tu usuario."}
          </p>
        </div>
      ) : (
        <Table className="w-full rounded-2xl">
          <TableHeader className="px-6 rounded-2xl bg-green-200/40 dark:bg-green-200/10">
            {table.getHeaderGroups().map((group) => (
              <TableRow
                key={group.id}
                className="bg-muted/40 hover:bg-muted/40"
              >
                {group.headers.filter((header) => visibleColumns[header.id] ?? true).map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : <table.FlexRender header={header} />}
                  </TableHead>
                ))}
                {(onSelect || onEdit || onToggleStatus) && (
                  <TableHead className="w-20 text-right"></TableHead>
                )}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={row.id}
                className={onSelect ? "cursor-pointer" : undefined}
                tabIndex={onSelect ? 0 : undefined}
                aria-label={onSelect ? `Ver detalles de ${row.original.organization.name}` : undefined}
                onClick={onSelect ? () => onSelect(row.original) : undefined}
                onKeyDown={onSelect ? (event) => {
                  if (event.target !== event.currentTarget) return
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    onSelect(row.original)
                  }
                } : undefined}
              >
                {row.getAllCells().filter((cell) => visibleColumns[cell.column.id] ?? true).map((cell) => (
                  <TableCell key={cell.id} className="py-3">
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
                {(onSelect || onEdit || onToggleStatus) && (
                  <TableCell className="text-right" onClick={(event) => event.stopPropagation()}>
                    <div className="flex justify-end">
                      <AccommodationActionsMenu
                        accommodation={row.original}
                        onSelect={onSelect}
                        onEdit={onEdit}
                        onToggleStatus={onToggleStatus}
                      />
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {!loading && filteredCount > 0 && (
        <div className="flex flex-col gap-3 border-t px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground" aria-live="polite">
            Mostrando{" "}
            <span className="font-medium text-foreground">
              {firstItem}–{lastItem}
            </span>{" "}
            de{" "}
            <span className="font-medium text-foreground">
              {filteredCount}
            </span>{" "}
            alojamientos
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-muted-foreground">
              Filas por página
              <select
                aria-label="Filas por página"
                value={pagination.pageSize}
                onChange={(event) =>
                  table.setPageSize(Number(event.target.value))
                }
                className="h-8 rounded-md border border-input bg-background px-2 text-foreground"
              >
                {[10, 20, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>

            <span className="text-muted-foreground">
              Página {pagination.pageIndex + 1} de {pageCount}
            </span>

            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                Anterior
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                Siguiente
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
