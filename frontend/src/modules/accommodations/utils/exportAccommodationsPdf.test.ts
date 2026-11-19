import { beforeEach, describe, expect, it, vi } from "vitest"

import type { Accommodation } from "../types/accommodation.types"
import { exportAccommodationsToPdf } from "./exportAccommodationsPdf"

const { saveMock, autoTableMock } = vi.hoisted(() => ({
  saveMock: vi.fn(),
  autoTableMock: vi.fn(),
}))

vi.mock("jspdf", () => {
  class MockJsPDF {
    setFont = vi.fn()
    setFontSize = vi.fn()
    setTextColor = vi.fn()
    text = vi.fn()
    save = saveMock
  }
  return { jsPDF: MockJsPDF }
})

vi.mock("jspdf-autotable", () => ({
  default: autoTableMock,
}))

beforeEach(() => {
  saveMock.mockClear()
  autoTableMock.mockClear()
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

describe("exportAccommodationsToPdf", () => {
  it("writes the visible columns of every accommodation and saves a PDF", () => {
    exportAccommodationsToPdf([accommodation])

    expect(saveMock).toHaveBeenCalledWith("listado-alojamientos.pdf")

    const tableOptions = autoTableMock.mock.calls[0][1]
    expect(tableOptions.head).toEqual([[
      "Nombre",
      "Localidad",
      "Dirección",
      "Tipo",
      "Plazas",
      "Teléfono principal",
      "Teléfono secundario",
      "Correo electrónico",
      "Sitio web",
      "Ubicación en mapa",
      "Instagram",
      "Facebook",
      "Habitaciones",
      "Camas",
      "Estado",
    ]])
    expect(tableOptions.body).toEqual([[
      "Hotel Central",
      "Formosa",
      "Calle 1",
      "Hotel",
      "20",
      "3704000000",
      "—",
      "—",
      "—",
      "—",
      "—",
      "—",
      "8",
      "16",
      "Activo",
    ]])
  })

  it("omits columns hidden from the table", () => {
    exportAccommodationsToPdf([accommodation], {
      visibleColumns: { totalRooms: false, email: false },
    })

    const tableOptions = autoTableMock.mock.calls[0][1]
    expect(tableOptions.head[0]).not.toContain("Habitaciones")
    expect(tableOptions.head[0]).not.toContain("Correo electrónico")
    expect(tableOptions.body[0]).toHaveLength(tableOptions.head[0].length)
  })

  it("accepts a custom title and file name", () => {
    exportAccommodationsToPdf([accommodation], {
      title: "Alojamientos activos",
      fileName: "alojamientos-activos",
    })

    expect(saveMock).toHaveBeenCalledWith("alojamientos-activos.pdf")
  })
})
