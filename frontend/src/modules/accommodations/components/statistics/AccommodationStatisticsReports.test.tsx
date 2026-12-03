import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import AccommodationStatisticsReports from "./AccommodationStatisticsReports"

describe("AccommodationStatisticsReports", () => {
  afterEach(cleanup)

  it("shows the occupancy cards when the system-wide report enables them", () => {
    render(
      <AccommodationStatisticsReports
        summary={{
          from: "2026-10-01",
          to: "2026-10-10",
          totalGuests: 75,
          totalRecords: 3,
          accomodationsCount: 2,
          capacityOccupancyPercentage: 37.5,
          roomsOccupancyPercentage: 62.5,
          ageRanges: [],
          travelPurposes: [],
          origins: [],
        }}
        records={[]}
        showOccupancy
      />,
    )

    expect(screen.getByText("Ocupación por capacidad")).toBeInTheDocument()
    expect(screen.getByText("37,5%")).toBeInTheDocument()
    expect(screen.getByText("Ocupación por habitaciones")).toBeInTheDocument()
    expect(screen.getByText("62,5%")).toBeInTheDocument()
  })

  it("does not show the occupancy cards by default", () => {
    render(
      <AccommodationStatisticsReports
        summary={{
          from: "2026-10-01",
          to: "2026-10-10",
          totalGuests: 75,
          ageRanges: [],
          travelPurposes: [],
          origins: [{ type: "PROVINCE", name: "Formosa", quantity: 10 }],
        }}
        records={[]}
      />,
    )

    expect(screen.queryByText("Ocupación por capacidad")).not.toBeInTheDocument()
    expect(screen.queryByText("Ocupación por habitaciones")).not.toBeInTheDocument()
    expect(screen.getByText("Origen registrado")).toBeInTheDocument()
  })

  it("shows no data when the response does not include occupancy fields", () => {
    render(
      <AccommodationStatisticsReports
        summary={{
          from: "2026-10-01",
          to: "2026-10-10",
          totalGuests: 75,
          totalRecords: 3,
          accomodationsCount: 2,
          ageRanges: [],
          travelPurposes: [],
          origins: [],
        }}
        records={[]}
        showOccupancy
      />,
    )

    expect(screen.getAllByText("---")).toHaveLength(2)
  })
})
