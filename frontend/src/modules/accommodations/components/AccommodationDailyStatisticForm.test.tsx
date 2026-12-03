import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { accommodationStatisticsApi } from "../api/accommodation-statistics.api"
import { accommodationsApi } from "../api/accommodations.api"
import { georefApi } from "../api/georef.api"
import AccommodationDailyStatisticForm from "./AccommodationDailyStatisticForm"

vi.mock("../api/accommodation-statistics.api", () => ({
  accommodationStatisticsApi: {
    createDailyStatistic: vi.fn(),
    updateDailyStatistic: vi.fn(),
    listMemberAccommodations: vi.fn(),
  },
}))

vi.mock("../api/accommodations.api", () => ({
  accommodationsApi: {
    getById: vi.fn(),
  },
}))

vi.mock("../api/georef.api", () => ({
  georefApi: {
    listLocalities: vi.fn().mockImplementation(async (provinceId: string) => provinceId === "34"
      ? [{ id: "34001", nombre: "Clorinda" }]
      : [{ id: "18002", nombre: "Goya" }]),
  },
}))

async function goNext(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Siguiente" }))
}

async function pickProvince(user: ReturnType<typeof userEvent.setup>, index: number, province: string) {
  await user.click(screen.getByRole("combobox", { name: `Nombre de procedencia ${index}` }))
  await user.click(await screen.findByRole("option", { name: province }))
}

async function pickLocality(user: ReturnType<typeof userEvent.setup>, index: number, locality: string) {
  await user.click(screen.getByRole("combobox", { name: `Localidad de procedencia ${index}` }))
  await user.click(await screen.findByRole("option", { name: locality }))
}

// Completa los pasos de "Rangos de edad" y "Motivos de viaje" para llegar al
// paso de "Procedencias", distribuyendo todos los huéspedes en una sola opción.
async function advanceToOrigin(user: ReturnType<typeof userEvent.setup>, guestCount: number) {
  fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: String(guestCount) } })
  fireEvent.change(screen.getByLabelText("18 a 30 años"), { target: { value: String(guestCount) } })
  await goNext(user)
  fireEvent.change(screen.getByLabelText("Motivo Turismo"), { target: { value: String(guestCount) } })
  await goNext(user)
}

function futureDateInput(daysAhead = 1) {
  const date = new Date()
  date.setDate(date.getDate() + daysAhead)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

describe("AccommodationDailyStatisticForm", () => {
  const onCreated = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(accommodationStatisticsApi.createDailyStatistic).mockResolvedValue({} as never)
    vi.mocked(accommodationStatisticsApi.updateDailyStatistic).mockResolvedValue({} as never)
    vi.mocked(accommodationStatisticsApi.listMemberAccommodations).mockResolvedValue([
      { id: "accommodation-1", capacity: 10, totalRooms: 5, organization: { name: "Alojamiento Formosa" } },
    ] as never)
    vi.mocked(accommodationsApi.getById).mockResolvedValue({ capacity: 10, totalRooms: 5, organization: { name: "Alojamiento Formosa" } } as never)
  })

  afterEach(cleanup)

  it("submits only nonzero breakdown rows", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    expect(screen.getByLabelText("Hasta 12 años")).toBeInTheDocument()
    expect(screen.getByLabelText("13 a 17 años")).toBeInTheDocument()
    expect(screen.getByLabelText("18 a 30 años")).toBeInTheDocument()
    expect(screen.getByLabelText("31 a 45 años")).toBeInTheDocument()
    expect(screen.getByLabelText("46 a 60 años")).toBeInTheDocument()
    expect(screen.getByLabelText("61 años o más")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "2" } })
    fireEvent.change(screen.getByLabelText("Habitaciones ocupadas"), { target: { value: "1" } })
    fireEvent.change(screen.getByLabelText("18 a 30 años"), { target: { value: "2" } })

    await goNext(user)
    fireEvent.change(screen.getByLabelText("Motivo Turismo"), { target: { value: "2" } })

    await goNext(user)
    await pickProvince(user, 1, "Formosa")
    fireEvent.change(screen.getByLabelText("Huéspedes de procedencia 1"), { target: { value: "2" } })

    fireEvent.click(screen.getByRole("button", { name: "Guardar estadística" }))

    await waitFor(() => expect(accommodationStatisticsApi.createDailyStatistic).toHaveBeenCalledWith(expect.objectContaining({
      accommodationId: "accommodation-1",
      date: expect.any(String),
      totalGuests: 2,
      occupiedRooms: 1,
      ageRanges: [{ ageRange: "AGE_18_30", quantity: 2 }],
      travelPurposes: [{ purpose: "TOURISM", quantity: 2 }],
      origins: [{ type: "PROVINCE", name: "Formosa", quantity: 2 }],
    })))
    expect(onCreated).toHaveBeenCalledOnce()
  })

  it("submits null occupiedRooms when left empty", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "2" } })
    await advanceToOrigin(user, 2)
    await pickProvince(user, 1, "Formosa")
    fireEvent.change(screen.getByLabelText("Huéspedes de procedencia 1"), { target: { value: "2" } })

    fireEvent.click(screen.getByRole("button", { name: "Guardar estadística" }))

    await waitFor(() => expect(accommodationStatisticsApi.createDailyStatistic).toHaveBeenCalledWith(expect.objectContaining({
      occupiedRooms: null,
    })))
  })

  it("shows the accommodation capacity and total rooms as guides", async () => {
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    expect(await screen.findByText("Capacidad del alojamiento: 10")).toBeInTheDocument()
    expect(screen.getByText("Total de habitaciones: 5")).toBeInTheDocument()
  })

  it("shows the organization name next to the date field", async () => {
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    expect(await screen.findByText("Alojamiento Formosa")).toBeInTheDocument()
  })

  it("shows a live warning when guests exceed capacity, before submitting", async () => {
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)
    await screen.findByText("Capacidad del alojamiento: 10")

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "11" } })

    expect(await screen.findByText("Supera la capacidad del alojamiento (10)")).toBeInTheDocument()
    expect(screen.queryByText("Capacidad del alojamiento: 10")).not.toBeInTheDocument()
  })

  it("shows a live warning when occupied rooms exceed the total, before submitting", async () => {
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)
    await screen.findByText("Total de habitaciones: 5")

    fireEvent.change(screen.getByLabelText("Habitaciones ocupadas"), { target: { value: "6" } })

    expect(await screen.findByText("Supera el total de habitaciones (5)")).toBeInTheDocument()
    expect(screen.queryByText("Total de habitaciones: 5")).not.toBeInTheDocument()
  })

  it("falls back to getById when the member endpoint does not include the accommodation", async () => {
    vi.mocked(accommodationStatisticsApi.listMemberAccommodations).mockResolvedValue([] as never)

    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    expect(await screen.findByText("Capacidad del alojamiento: 10")).toBeInTheDocument()
    expect(accommodationsApi.getById).toHaveBeenCalledWith("accommodation-1")
  })

  it("disables Siguiente until the age ranges match the guest total", async () => {
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "2" } })
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled()

    fireEvent.change(screen.getByLabelText("18 a 30 años"), { target: { value: "2" } })
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeEnabled()
  })

  it("disables Siguiente until the travel purposes match the guest total", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "2" } })
    fireEvent.change(screen.getByLabelText("18 a 30 años"), { target: { value: "2" } })
    await goNext(user)

    expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled()
    fireEvent.change(screen.getByLabelText("Motivo Turismo"), { target: { value: "2" } })
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeEnabled()
  })

  it("rejects guests exceeding the accommodation capacity", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)
    await screen.findByText("Capacidad del alojamiento: 10")

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "11" } })
    await advanceToOrigin(user, 11)
    await pickProvince(user, 1, "Formosa")
    fireEvent.change(screen.getByLabelText("Huéspedes de procedencia 1"), { target: { value: "11" } })
    fireEvent.click(screen.getByRole("button", { name: "Guardar estadística" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("supera la capacidad del alojamiento (10)")
    expect(accommodationStatisticsApi.createDailyStatistic).not.toHaveBeenCalled()
  })

  it("rejects occupied rooms exceeding the accommodation total rooms", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)
    await screen.findByText("Total de habitaciones: 5")

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "2" } })
    fireEvent.change(screen.getByLabelText("Habitaciones ocupadas"), { target: { value: "6" } })
    await advanceToOrigin(user, 2)
    await pickProvince(user, 1, "Formosa")
    fireEvent.change(screen.getByLabelText("Huéspedes de procedencia 1"), { target: { value: "2" } })
    fireEvent.click(screen.getByRole("button", { name: "Guardar estadística" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("superan el total de habitaciones (5)")
    expect(accommodationStatisticsApi.createDailyStatistic).not.toHaveBeenCalled()
  })

  it("disables the save button until the origins match the guest total", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "2" } })
    await advanceToOrigin(user, 2)
    await pickProvince(user, 1, "Formosa")

    expect(screen.getByRole("button", { name: "Guardar estadística" })).toBeDisabled()

    fireEvent.change(screen.getByLabelText("Huéspedes de procedencia 1"), { target: { value: "2" } })
    expect(screen.getByRole("button", { name: "Guardar estadística" })).toBeEnabled()
  })

  it("updates an existing record without changing its date or accommodation", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm
      accommodationId="accommodation-1"
      initialRecord={{
        id: "stat-1",
        accommodationId: "accommodation-1",
        date: "2026-10-28T00:00:00.000Z",
        totalGuests: 1,
        ageRanges: [{ statisticId: "stat-1", ageRange: "AGE_18_30", quantity: 1 }],
        travelPurposes: [{ statisticId: "stat-1", purpose: "TOURISM", quantity: 1 }],
        origins: [{ statisticId: "stat-1", type: "PROVINCE", name: "Formosa", quantity: 1 }],
      }}
      onCreated={onCreated}
      onCancel={vi.fn()}
    />)

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "3" } })
    fireEvent.change(screen.getByLabelText("18 a 30 años"), { target: { value: "3" } })
    await goNext(user)
    fireEvent.change(screen.getByLabelText("Motivo Turismo"), { target: { value: "3" } })
    await goNext(user)
    fireEvent.change(screen.getByLabelText("Huéspedes de procedencia 1"), { target: { value: "3" } })
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }))

    await waitFor(() => expect(accommodationStatisticsApi.updateDailyStatistic).toHaveBeenCalledWith("stat-1", expect.objectContaining({
      totalGuests: 3,
      ageRanges: [{ ageRange: "AGE_18_30", quantity: 3 }],
      travelPurposes: [{ purpose: "TOURISM", quantity: 3 }],
      origins: [{ type: "PROVINCE", name: "Formosa", quantity: 3 }],
    })))
    expect(onCreated).toHaveBeenCalledOnce()
  })

  it("pre-fills the date from initialDate for a new statistic", () => {
    render(<AccommodationDailyStatisticForm
      accommodationId="accommodation-1"
      initialDate="2026-11-15"
      onCreated={onCreated}
      onCancel={vi.fn()}
    />)

    expect(screen.getByLabelText("Fecha de la estadística")).toHaveValue("2026-11-15")
  })

  it("shows a live warning when the date is in the future", async () => {
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText("Fecha de la estadística"), { target: { value: futureDateInput() } })

    expect(await screen.findByText("La fecha no puede ser posterior a hoy")).toBeInTheDocument()
  })

  it("blocks submitting a future date", async () => {
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText("Fecha de la estadística"), { target: { value: futureDateInput() } })
    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "1" } })
    fireEvent.submit(screen.getByLabelText("Fecha de la estadística").closest("form")!)

    expect(await screen.findByRole("alert")).toHaveTextContent("La fecha no puede ser posterior a hoy")
    expect(accommodationStatisticsApi.createDailyStatistic).not.toHaveBeenCalled()
  })

  it("filters provinces from Georef and selects one", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    await advanceToOrigin(user, 2)
    const nameInput = screen.getByRole("combobox", { name: "Nombre de procedencia 1" })

    // Al abrir muestra todas las provincias cargadas desde Georef.
    await user.click(nameInput)
    expect(await screen.findByRole("option", { name: "Formosa" })).toBeInTheDocument()

    // Al escribir se filtra.
    await user.type(nameInput, "Cha")
    expect(await screen.findByRole("option", { name: "Chaco" })).toBeInTheDocument()
    expect(screen.queryByRole("option", { name: "Formosa" })).not.toBeInTheDocument()

    // Seleccionar una opción completa el valor.
    await user.click(screen.getByRole("option", { name: "Chaco" }))
    expect(nameInput).toHaveValue("Chaco")
  })

  it("loads localities for the selected province and submits the optional locality", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "1" } })
    await advanceToOrigin(user, 1)
    await pickProvince(user, 1, "Formosa")
    await pickLocality(user, 1, "Clorinda")
    await pickProvince(user, 1, "Corrientes")
    expect(screen.getByRole("combobox", { name: "Localidad de procedencia 1" })).toHaveValue("")
    await pickLocality(user, 1, "Goya")
    fireEvent.change(screen.getByLabelText("Huéspedes de procedencia 1"), { target: { value: "1" } })
    fireEvent.click(screen.getByRole("button", { name: "Guardar estadística" }))

    expect(georefApi.listLocalities).toHaveBeenCalledWith("18", expect.anything())
    await waitFor(() => expect(accommodationStatisticsApi.createDailyStatistic).toHaveBeenCalledWith(expect.objectContaining({
      origins: [{ type: "PROVINCE", name: "Corrientes", locality: "Goya", quantity: 1 }],
    })))
  })

  it("shows a live subtotal of assigned guests per origin", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "5" } })
    await advanceToOrigin(user, 5)
    fireEvent.change(screen.getByLabelText("Huéspedes de procedencia 1"), { target: { value: "3" } })

    expect(screen.getByText("3 de 5 huéspedes asignados")).toBeInTheDocument()
  })

  it("shows live subtotals for age ranges and travel purposes", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "10" } })
    fireEvent.change(screen.getByLabelText("18 a 30 años"), { target: { value: "6" } })
    expect(screen.getByText("6 de 10 huéspedes asignados")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("18 a 30 años"), { target: { value: "10" } })
    await goNext(user)
    fireEvent.change(screen.getByLabelText("Motivo Turismo"), { target: { value: "4" } })
    expect(screen.getByText("4 de 10 huéspedes asignados")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Motivo Turismo"), { target: { value: "10" } })
    await goNext(user)
    expect(screen.getByText("0 de 10 huéspedes asignados")).toBeInTheDocument()
  })

  it("adds and removes origin rows", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    await advanceToOrigin(user, 2)
    expect(screen.getAllByLabelText(/Nombre de procedencia/)).toHaveLength(1)

    fireEvent.click(screen.getByRole("button", { name: "Agregar procedencia" }))
    expect(screen.getAllByLabelText(/Nombre de procedencia/)).toHaveLength(2)

    fireEvent.click(screen.getByRole("button", { name: "Quitar procedencia 1" }))
    expect(screen.getAllByLabelText(/Nombre de procedencia/)).toHaveLength(1)
  })

  it("rejects duplicated origins (same type and name) before saving", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "4" } })
    await advanceToOrigin(user, 4)

    await pickProvince(user, 1, "Formosa")
    fireEvent.change(screen.getByLabelText("Huéspedes de procedencia 1"), { target: { value: "2" } })

    fireEvent.click(screen.getByRole("button", { name: "Agregar procedencia" }))
    await pickProvince(user, 2, "Formosa")
    fireEvent.change(screen.getByLabelText("Huéspedes de procedencia 2"), { target: { value: "2" } })

    fireEvent.click(screen.getByRole("button", { name: "Guardar estadística" }))

    const warningMessage = await screen.findByText(/No podés repetir la misma procedencia/)
    const warning = warningMessage.closest('[data-slot="alert"]')
    expect(warning).not.toBeNull()
    expect(warning).toHaveTextContent("No podés repetir la misma procedencia")
    expect(warning).toHaveTextContent("Revisá las procedencias")
    expect(warning).toHaveClass("border-amber-500/20", "bg-amber-500/5")
    expect(accommodationStatisticsApi.createDailyStatistic).not.toHaveBeenCalled()
  })

  it("shows the Cancelar button and navigates back with Anterior", async () => {
    const user = userEvent.setup()
    render(<AccommodationDailyStatisticForm accommodationId="accommodation-1" onCreated={onCreated} onCancel={vi.fn()} />)

    fireEvent.change(screen.getByLabelText("Total de huéspedes"), { target: { value: "2" } })
    fireEvent.change(screen.getByLabelText("18 a 30 años"), { target: { value: "2" } })
    await goNext(user)

    expect(screen.getByRole("button", { name: "Anterior" })).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Anterior" }))

    expect(screen.getByLabelText("18 a 30 años")).toBeInTheDocument()
  })
})
