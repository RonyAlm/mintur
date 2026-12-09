import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { MemoryRouter } from "react-router"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "./AppSidebar"

vi.mock("@/modules/auth/hooks/useAuth", () => ({
  useAuth: () => ({
    user: {
      id: "system-user",
      username: "system-user",
      firstName: "System",
      lastName: "User",
      email: "system@example.test",
      role: { id: "system-role", name: "System", description: null, isSystemRole: true },
      permissions: ["accommodations:read", "accommodation-statistics:read"],
      mustChangePassword: false,
    },
    logout: vi.fn(),
  }),
}))

vi.mock("@/modules/organizations/hooks/useMyOrganizationMemberships", () => ({
  useMyOrganizationMemberships: () => ({ memberships: [], isLoading: false }),
}))

vi.mock("@/modules/accommodations/hooks/useStatisticsPermissions", () => ({
  useStatisticsPermissions: () => ({
    isSystemRole: true,
    isSystemRoleLoading: false,
    canCreate: false,
    canUpdate: false,
  }),
}))

vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => false }))

afterEach(cleanup)

describe("AppSidebar", () => {
  it("highlights the current navigation item without coloring the entire row on hover", () => {
    render(
      <SidebarProvider>
        <MemoryRouter initialEntries={["/"]}>
          <AppSidebar />
        </MemoryRouter>
      </SidebarProvider>,
    )

    const homeLink = screen.getByRole("link", { name: "Inicio" })
    expect(homeLink).toHaveClass("bg-blue-50", "text-blue-600", "dark:bg-blue-950/50", "dark:text-blue-400", "h-10")
    expect(homeLink.parentElement).not.toHaveClass("hover:bg-blue-500")
  })

  it("nests the system statistics pages under accommodations", () => {
    render(
      <SidebarProvider>
        <MemoryRouter initialEntries={["/alojamientos/estadisticas/registros"]}>
          <AppSidebar />
        </MemoryRouter>
      </SidebarProvider>,
    )

    const accommodationsButton = screen.getByRole("button", { name: /Alojamientos/, expanded: true })
    expect(accommodationsButton).toHaveClass("bg-blue-50", "text-blue-600", "dark:bg-blue-950/50", "dark:text-blue-400")
    expect(screen.getByRole("link", { name: "Todos" })).toHaveAttribute("href", "/alojamientos")
    const dailyRecordsLink = screen.getByRole("link", { name: "Registros diarios" })
    expect(dailyRecordsLink).toHaveAttribute("href", "/alojamientos/estadisticas/registros")
    expect(dailyRecordsLink).toHaveClass("data-[active]:bg-blue-50", "dark:data-[active]:bg-blue-950/50")
    expect(screen.getByRole("link", { name: "Reportes" })).toHaveAttribute("href", "/alojamientos/estadisticas/reportes")
    expect(screen.queryByRole("link", { name: "Resumen" })).not.toBeInTheDocument()
    expect(screen.queryByRole("link", { name: "Carga diaria" })).not.toBeInTheDocument()
  })

  it("highlights Todos as the selected item without also marking its parent active", () => {
    render(
      <SidebarProvider>
        <MemoryRouter initialEntries={["/alojamientos"]}>
          <AppSidebar />
        </MemoryRouter>
      </SidebarProvider>,
    )

    const accommodationsButton = screen.getByRole("button", { name: /Alojamientos/, expanded: true })
    const allAccommodationsLink = screen.getByRole("link", { name: "Todos" })

    expect(accommodationsButton).not.toHaveAttribute("data-active")
    expect(allAccommodationsLink).toHaveClass("bg-blue-50", "text-blue-600", "dark:bg-blue-950/50", "dark:text-blue-400")
    expect(allAccommodationsLink).toHaveClass("[&>svg]:text-blue-600", "dark:[&>svg]:text-blue-400")
  })
})
