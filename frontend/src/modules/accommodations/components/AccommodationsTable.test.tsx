import { cleanup, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AccommodationsTable } from "./AccommodationsTable"
import type { Accommodation } from "../types/accommodation.types"

const { exportMock } = vi.hoisted(() => ({ exportMock: vi.fn() }))

vi.mock("../utils/exportAccommodationsPdf", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../utils/exportAccommodationsPdf")>()
  return { ...actual, exportAccommodationsToPdf: exportMock }
})

afterEach(() => {
  cleanup()
  exportMock.mockClear()
})

const accommodation: Accommodation = {
  id: "accommodation-1",
  organizationId: "organization-1",
  type: "HOTEL",
  isActive: true,
  capacity: 20,
  totalRooms: 8,
  totalBeds: 16,
  image: null,
  locality: "Formosa",
  address: "Calle 1",
  addressMap: null,
  phoneOne: "3704000000",
  phoneTwo: null,
  email: null,
  website: null,
  instagram: null,
  facebook: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  organization: { id: "organization-1", name: "Hotel Central", description: null },
}

describe("AccommodationsTable column menu", () => {
  it("toggles optional columns without navigating away", async () => {
    const user = userEvent.setup()
    render(<AccommodationsTable accommodations={[accommodation]} loading={false} />)

    expect(screen.queryByRole("columnheader", { name: "Habitaciones" })).not.toBeInTheDocument()

    const trigger = screen.getByRole("button", { name: "Columnas" })
    await user.click(trigger)
    const menu = await screen.findByRole("menu")
    await user.click(within(menu).getByRole("menuitem", { name: "Habitaciones" }))

    expect(screen.getByRole("columnheader", { name: "Habitaciones" })).toBeInTheDocument()
    expect(screen.getByText("Hotel Central")).toBeInTheDocument()
  })

})

describe("AccommodationsTable row details navigation", () => {
  it("opens the accommodation details when its row is clicked", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <AccommodationsTable
        accommodations={[accommodation]}
        loading={false}
        onSelect={onSelect}
      />,
    )

    await user.click(screen.getByText("Hotel Central"))

    expect(onSelect).toHaveBeenCalledOnce()
    expect(onSelect).toHaveBeenCalledWith(accommodation)
  })

  it("does not navigate when using the row action menu", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onEdit = vi.fn()
    render(
      <AccommodationsTable
        accommodations={[accommodation]}
        loading={false}
        onSelect={onSelect}
        onEdit={onEdit}
      />,
    )

    await user.click(screen.getByRole("button", { name: "Acciones para Hotel Central" }))
    await user.click(await screen.findByRole("menuitem", { name: "Editar" }))

    expect(onEdit).toHaveBeenCalledOnce()
    expect(onEdit).toHaveBeenCalledWith(accommodation)
    expect(onSelect).not.toHaveBeenCalled()
  })
})

describe("AccommodationsTable search", () => {
  const secondAccommodation: Accommodation = {
    ...accommodation,
    id: "accommodation-2",
    organizationId: "organization-2",
    locality: "Clorinda",
    address: "Avenida 25",
    type: "HOSTEL",
    organization: { id: "organization-2", name: "Hostel Norte", description: null },
  }

  it.each([
    ["name", "hotel central", "Hotel Central"],
    ["locality", "clorinda", "Hostel Norte"],
    ["address", "avenida 25", "Hostel Norte"],
    ["type", "hostel", "Hostel Norte"],
  ])("filters accommodations by %s, case-insensitively", async (_field, query, expectedName) => {
    const user = userEvent.setup()
    render(<AccommodationsTable accommodations={[accommodation, secondAccommodation]} loading={false} />)

    await user.type(screen.getByRole("textbox", { name: "Buscar alojamientos" }), query)

    expect(screen.getByText(expectedName)).toBeInTheDocument()
    expect(screen.queryByText(expectedName === "Hotel Central" ? "Hostel Norte" : "Hotel Central")).not.toBeInTheDocument()
    expect(screen.getByText("1")).toBeInTheDocument()
  })

  it("shows an empty-search message and restores rows when cleared", async () => {
    const user = userEvent.setup()
    render(<AccommodationsTable accommodations={[accommodation, secondAccommodation]} loading={false} />)
    const input = screen.getByRole("textbox", { name: "Buscar alojamientos" })

    await user.type(input, "missing place")
    expect(screen.getByText(/No hay coincidencias para/)).toBeInTheDocument()

    await user.clear(input)
    expect(screen.getByText("Hotel Central")).toBeInTheDocument()
    expect(screen.getByText("Hostel Norte")).toBeInTheDocument()
  })
})

describe("AccommodationsTable sorting", () => {
  const sortedAccommodations: Accommodation[] = [
    {
      ...accommodation,
      id: "accommodation-zeta",
      locality: "Zeta",
      isActive: true,
      organization: { ...accommodation.organization, name: "Hotel Zeta" },
    },
    {
      ...accommodation,
      id: "accommodation-alpha",
      locality: "Alpha",
      isActive: false,
      organization: { ...accommodation.organization, name: "Hotel Alpha" },
    },
    {
      ...accommodation,
      id: "accommodation-mora",
      locality: "Mora",
      isActive: true,
      organization: { ...accommodation.organization, name: "Hotel Mora" },
    },
  ]

  const bodyRows = () => screen.getAllByRole("row").slice(1)

  it("sorts by locality in ascending and descending order", async () => {
    const user = userEvent.setup()
    render(<AccommodationsTable accommodations={sortedAccommodations} loading={false} />)

    await user.click(screen.getByRole("button", { name: "Localidad" }))
    expect(bodyRows().map((row) => within(row).getAllByRole("cell")[1].textContent)).toEqual([
      "Alpha",
      "Mora",
      "Zeta",
    ])

    await user.click(screen.getByRole("button", { name: "Localidad" }))
    expect(bodyRows().map((row) => within(row).getAllByRole("cell")[1].textContent)).toEqual([
      "Zeta",
      "Mora",
      "Alpha",
    ])
  })

  it("sorts by status in ascending and descending order", async () => {
    const user = userEvent.setup()
    render(<AccommodationsTable accommodations={sortedAccommodations} loading={false} />)

    await user.click(screen.getByRole("button", { name: "Estado" }))
    expect(bodyRows().map((row) => within(row).getAllByRole("cell")[6].textContent)).toEqual([
      "Inactivo",
      "Activo",
      "Activo",
    ])

    await user.click(screen.getByRole("button", { name: "Estado" }))
    expect(bodyRows().map((row) => within(row).getAllByRole("cell")[6].textContent)).toEqual([
      "Activo",
      "Activo",
      "Inactivo",
    ])
  })
})

describe("AccommodationsTable PDF export", () => {
  const secondAccommodation: Accommodation = {
    ...accommodation,
    id: "accommodation-2",
    organizationId: "organization-2",
    locality: "Clorinda",
    organization: { id: "organization-2", name: "Hostel Norte", description: null },
  }

  it("exports the filtered rows with the current column visibility", async () => {
    const user = userEvent.setup()
    render(
      <AccommodationsTable
        accommodations={[accommodation, secondAccommodation]}
        loading={false}
      />,
    )

    await user.type(screen.getByRole("textbox", { name: "Buscar alojamientos" }), "clorinda")
    await user.click(screen.getByRole("button", { name: "Exportar PDF" }))

    expect(exportMock).toHaveBeenCalledTimes(1)
    const [rows, options] = exportMock.mock.calls[0]
    expect(rows.map((row: Accommodation) => row.organization.name)).toEqual(["Hostel Norte"])
    expect(options.visibleColumns.totalRooms).toBe(false)
  })

  it("exports every row when no search is applied", async () => {
    const user = userEvent.setup()
    render(
      <AccommodationsTable
        accommodations={[accommodation, secondAccommodation]}
        loading={false}
      />,
    )

    await user.click(screen.getByRole("button", { name: "Exportar PDF" }))

    const [rows] = exportMock.mock.calls[0]
    expect(rows).toHaveLength(2)
  })

  it("disables the export button when there are no accommodations", () => {
    render(<AccommodationsTable accommodations={[]} loading={false} />)

    expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeDisabled()
  })
})

describe("AccommodationsTable faceted filters", () => {
  const filterAccommodations: Accommodation[] = [
    accommodation,
    {
      ...accommodation,
      id: "accommodation-2",
      organizationId: "organization-2",
      locality: "Clorinda",
      type: "HOSTEL",
      organization: { id: "organization-2", name: "Hostel Norte", description: null },
    },
    {
      ...accommodation,
      id: "accommodation-3",
      organizationId: "organization-3",
      locality: "Clorinda",
      type: "APART_HOTEL",
      isActive: false,
      organization: { id: "organization-3", name: "Apart Hotel Sur", description: null },
    },
  ]

  it("supports multiple accommodation types as an OR filter", async () => {
    const user = userEvent.setup()
    render(<AccommodationsTable accommodations={filterAccommodations} loading={false} />)

    await user.click(screen.getByRole("button", { name: "Filtrar por tipo" }))
    await user.click(await screen.findByRole("checkbox", { name: /^Hotel/ }))
    await user.click(screen.getByRole("checkbox", { name: /^Hostel/ }))

    expect(screen.getByText("Hotel Central")).toBeInTheDocument()
    expect(screen.getByText("Hostel Norte")).toBeInTheDocument()
    expect(screen.queryByText("Apart Hotel Sur")).not.toBeInTheDocument()
  })

  it("supports multiple localities and active statuses as OR filters", async () => {
    const user = userEvent.setup()
    render(<AccommodationsTable accommodations={filterAccommodations} loading={false} />)

    await user.click(screen.getByRole("button", { name: "Filtrar por localidad" }))
    await user.click(await screen.findByRole("checkbox", { name: /^Clorinda/ }))
    await user.click(screen.getByRole("checkbox", { name: /^Formosa/ }))
    await user.click(screen.getByRole("button", { name: "Filtrar por estado" }))
    await user.click(await screen.findByRole("checkbox", { name: /^Activo/ }))
    await user.click(screen.getByRole("checkbox", { name: /^Inactivo/ }))

    expect(screen.getByText("Hotel Central")).toBeInTheDocument()
    expect(screen.getByText("Hostel Norte")).toBeInTheDocument()
    expect(screen.getByText("Apart Hotel Sur")).toBeInTheDocument()
  })

  it("combines locality and status filters with AND semantics", async () => {
    const user = userEvent.setup()
    render(<AccommodationsTable accommodations={filterAccommodations} loading={false} />)

    await user.click(screen.getByRole("button", { name: "Filtrar por localidad" }))
    await user.click(await screen.findByRole("checkbox", { name: /^Clorinda/ }))
    await user.click(screen.getByRole("button", { name: "Filtrar por estado" }))
    await user.click(await screen.findByRole("checkbox", { name: /^Inactivo/ }))

    expect(screen.getByText("Apart Hotel Sur")).toBeInTheDocument()
    expect(screen.queryByText("Hotel Central")).not.toBeInTheDocument()
    expect(screen.queryByText("Hostel Norte")).not.toBeInTheDocument()
  })

  it("clears all selected facets and search from the toolbar", async () => {
    const user = userEvent.setup()
    render(<AccommodationsTable accommodations={filterAccommodations} loading={false} />)

    await user.click(screen.getByRole("button", { name: "Filtrar por tipo" }))
    await user.click(await screen.findByRole("checkbox", { name: /^Hotel/ }))
    await user.type(screen.getByRole("textbox", { name: "Buscar alojamientos" }), "missing")
    expect(screen.getByText(/No hay coincidencias/)).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Restablecer filtros" }))

    expect(screen.getByText("Hotel Central")).toBeInTheDocument()
    expect(screen.getByText("Hostel Norte")).toBeInTheDocument()
    expect(screen.getByText("Apart Hotel Sur")).toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: "Buscar alojamientos" })).toHaveValue("")
  })
})
