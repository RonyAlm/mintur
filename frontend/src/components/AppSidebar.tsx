import { useState } from "react"
import { Link, useLocation } from "react-router"
import {
  BarChart3Icon,
  Building2Icon,
  ChevronDownIcon,
  HomeIcon,
  LogOutIcon,
  ShieldCheckIcon,
  type LucideIcon,
  UsersIcon,
  FileChartPieIcon,
  CalendarPlusIcon,
  CalendarCheckIcon,
  Table2Icon,
  SettingsIcon
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { useAuth } from "@/modules/auth/hooks/useAuth"
import { getVisibleModules } from "@/lib/modules"
import { cn } from "@/lib/utils"
import { useMyOrganizationMemberships } from "@/modules/organizations/hooks/useMyOrganizationMemberships"
import { useStatisticsPermissions } from "@/modules/accommodations/hooks/useStatisticsPermissions"
import estrellita from "@/assets/img/sudatur-logo.png"
import sudaturDark from "@/assets/img/sudatur-claro-letra.png"
import sudaturLight from "@/assets/img/sudatur-letra.png"

interface NavItem {
  title: string
  url: string
  icon: LucideIcon
}

const activeMenuButtonClass =
  "bg-blue-50 font-semibold text-blue-600 hover:bg-blue-50 hover:text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 dark:hover:bg-blue-950/50 dark:hover:text-blue-400 data-[active]:bg-blue-50 data-[active]:text-blue-600 dark:data-[active]:bg-blue-950/50 dark:data-[active]:text-blue-400 [&>svg]:text-blue-600 dark:[&>svg]:text-blue-400 data-[active]:[&>svg]:text-blue-600 dark:data-[active]:[&>svg]:text-blue-400"
const activeMenuItemClass =
  "before:absolute before:-left-2 before:top-1/2 before:h-6 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-blue-600 dark:before:bg-blue-400"

export function AppSidebar() {
  const { logout, user } = useAuth()
  const { pathname } = useLocation()
  const [usersOpen, setUsersOpen] = useState(pathname.startsWith("/usuarios") || pathname.startsWith("/roles"))
  const [statisticsOpen, setStatisticsOpen] = useState(pathname.startsWith("/estadisticas") || pathname === "/reportes")
  const [accommodationsOpen, setAccommodationsOpen] = useState(pathname.startsWith("/alojamientos"))
  const [accommodationStatisticsOpen, setAccommodationStatisticsOpen] = useState(pathname.startsWith("/alojamientos/estadisticas"))
  const { memberships } = useMyOrganizationMemberships(user?.id)
  const hasOrganizations = memberships.length > 0
  const { isSystemRole } = useStatisticsPermissions()

  // Módulos permitidos por los permisos efectivos del perfil.
  const visibleModules = getVisibleModules(user, hasOrganizations || isSystemRole)
  const canSeeUsers = visibleModules.some((module) => module.id === "usuarios")
  const canSeeRoles = visibleModules.some((module) => module.id === "roles")
  const canSeeStatistics = visibleModules.some((module) => module.id === "reportes")
  const canSeeAccommodations = visibleModules.some((module) => module.id === "alojamientos")
  const hasSystemAccommodationStatistics = isSystemRole && canSeeAccommodations && canSeeStatistics

  const mainItems: NavItem[] = [
    { title: "Inicio", url: "/", icon: HomeIcon },
    ...(hasOrganizations ? [
      { title: "Mis organizaciones", url: "/mis-organizaciones", icon: Building2Icon }
    ] : []),
    ...visibleModules
      .filter((module) => module.group === "principal" && module.id !== "usuarios" && module.id !== "reportes")
      .filter((module) => !(hasSystemAccommodationStatistics && module.id === "alojamientos"))
      .map((module) => ({
        title: module.title,
        url: module.path,
        icon: module.icon,
      })),
  ]

  const renderItems = (items: NavItem[]) =>
    items.map((item) => {
      const isActive =
        item.url === "/" ? pathname === "/" : pathname.startsWith(item.url)

      return (
        <SidebarMenuItem
          className={cn(
            "relative mb-1 rounded-lg",
            isActive && activeMenuItemClass,
          )}
          key={item.url}
        >
          <SidebarMenuButton
            isActive={isActive}
            tooltip={item.title}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "h-10 rounded-lg px-3",
              isActive && activeMenuButtonClass,
            )}
            render={<Link to={item.url} />}
          >
            <item.icon aria-hidden="true" />
            <span>{item.title}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      )
    })

  return (
    <Sidebar collapsible="icon" variant="floating">
      {/* HEADER */}
      <SidebarHeader className="rounded-2xl">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link to="/" />}>
              <div className="flex aspect-square size-10 shrink-0 items-center justify-center overflow-hidden rounded-full">
                <img
                  src={estrellita}
                  alt=""
                  aria-hidden="true"
                  className="size-10 object-contain"
                />
              </div>

              <div className="flex border-l-2 pl-4 items-center leading-tight">
                {/* <span className="truncate font-semibold">SUDaTur</span>
                <span className="truncate text-xs opacity-70">
                  Sistema de Datos Turísticos
                </span> */}
                 <img
                  src={sudaturDark}
                  alt="SUDatur"
                  aria-hidden="true"
                  className="size-20 object-contain hidden dark:block"
                />
                <img
                  src={sudaturLight}
                  alt="SUDatur"
                  aria-hidden="true"
                  className="size-20 object-contain dark:hidden"
                />
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* CONTENT */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Principal</SidebarGroupLabel>
          <SidebarGroupContent className="">
            <SidebarMenu className="">{renderItems(mainItems)}</SidebarMenu>
            {hasSystemAccommodationStatistics && <SidebarMenu>
              <SidebarMenuItem className={cn(
                "relative rounded-lg",
                pathname.startsWith("/alojamientos") && pathname !== "/alojamientos" && activeMenuItemClass,
              )}>
                <SidebarMenuButton
                  isActive={pathname.startsWith("/alojamientos") && pathname !== "/alojamientos"}
                  tooltip="Alojamientos"
                  aria-expanded={accommodationsOpen}
                  onClick={() => setAccommodationsOpen((open) => !open)}
                  className={cn(
                    "h-10 rounded-lg px-3",
                    pathname.startsWith("/alojamientos") && pathname !== "/alojamientos" && activeMenuButtonClass,
                  )}
                >
                  <Building2Icon aria-hidden="true" />
                  <span>Alojamientos</span>
                  <ChevronDownIcon className={cn("ml-auto transition-transform", accommodationsOpen && "rotate-180")} aria-hidden="true" />
                </SidebarMenuButton>
                {accommodationsOpen && <SidebarMenuSub>
                  <SidebarMenuSubItem className={cn(
                    "relative rounded-md",
                    pathname === "/alojamientos" && activeMenuItemClass,
                  )}>
                    <SidebarMenuSubButton
                      isActive={pathname === "/alojamientos"}
                      render={<Link to="/alojamientos" />}
                      className={cn(
                        pathname === "/alojamientos" && activeMenuButtonClass,
                      )}
                    >
                      <Table2Icon aria-hidden="true" />
                      <span>Todos</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton
                      isActive={pathname.startsWith("/alojamientos/estadisticas")}
                      aria-expanded={accommodationStatisticsOpen}
                      onClick={() => setAccommodationStatisticsOpen((open) => !open)}
                      className={cn(
                        pathname.startsWith("/alojamientos/estadisticas") && activeMenuButtonClass,
                      )}
                    >
                      <BarChart3Icon aria-hidden="true" />
                      <span>Estadísticas</span>
                      <ChevronDownIcon className={cn("ml-auto transition-transform", accommodationStatisticsOpen && "rotate-180")} aria-hidden="true" />
                    </SidebarMenuSubButton>
                    {accommodationStatisticsOpen && <SidebarMenuSub>
                      <SidebarMenuSubItem>
                      <SidebarMenuSubButton
                        isActive={pathname.startsWith("/alojamientos/estadisticas/registros")}
                        render={<Link to="/alojamientos/estadisticas/registros" />}
                        className={cn(
                          pathname.startsWith("/alojamientos/estadisticas/registros") && activeMenuButtonClass,
                        )}
                        >

                          <span>Registros diarios</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      <SidebarMenuSubItem>
                      <SidebarMenuSubButton
                        isActive={pathname === "/alojamientos/estadisticas/reportes"}
                        render={<Link to="/alojamientos/estadisticas/reportes" />}
                        className={cn(
                          pathname === "/alojamientos/estadisticas/reportes" && activeMenuButtonClass,
                        )}
                        >

                          <span>Reportes</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>}
                  </SidebarMenuSubItem>
                </SidebarMenuSub>}
              </SidebarMenuItem>
            </SidebarMenu>}
            {canSeeStatistics && !hasSystemAccommodationStatistics && <SidebarMenu>
              <SidebarMenuItem className={cn("relative rounded-lg", (pathname.startsWith("/estadisticas") || pathname === "/reportes") && activeMenuItemClass)}>
                <SidebarMenuButton
                  isActive={pathname.startsWith("/estadisticas") || pathname === "/reportes"}
                  tooltip="Estadísticas"
                  aria-expanded={statisticsOpen}
                  onClick={() => setStatisticsOpen((open) => !open)}
                  className={cn(
                    "h-10 rounded-lg px-3",
                    (pathname.startsWith("/estadisticas") || pathname === "/reportes") && activeMenuButtonClass,
                  )}
                >
                  <BarChart3Icon aria-hidden="true" />
                  <span>Estadísticas</span>
                  <ChevronDownIcon className={cn("ml-auto transition-transform", statisticsOpen && "rotate-180")} aria-hidden="true" />
                </SidebarMenuButton>
                {statisticsOpen && <SidebarMenuSub>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton
                      isActive={pathname === "/estadisticas/carga-diaria"}
                      render={<Link to="/estadisticas/carga-diaria" />}
                      className={cn(pathname === "/estadisticas/carga-diaria" && activeMenuButtonClass)}>
                      <CalendarPlusIcon aria-hidden="true" />
                      <span>Carga diaria</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton
                      isActive={pathname.startsWith("/estadisticas/registros") || pathname.startsWith("/estadisticas/mis-registros")}
                      render={<Link to="/estadisticas/registros" />}
                      className={cn(
                        (pathname.startsWith("/estadisticas/registros") || pathname.startsWith("/estadisticas/mis-registros")) && activeMenuButtonClass,
                      )}>
                      <CalendarCheckIcon aria-hidden="true" />
                      <span>Registros</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton
                      isActive={pathname === "/estadisticas/reportes" || pathname === "/reportes"}
                      render={<Link to="/estadisticas/reportes" />}
                      className={cn(
                        (pathname === "/estadisticas/reportes" || pathname === "/reportes") && activeMenuButtonClass,
                      )}>
                      <FileChartPieIcon aria-hidden="true" />
                      <span>Reportes</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                </SidebarMenuSub>}
              </SidebarMenuItem>
            </SidebarMenu>}

          </SidebarGroupContent>
        </SidebarGroup>

        {/* Grupo solo si existen módulos de sistema autorizados */}
        {
          <SidebarGroup>
            <SidebarGroupLabel>Administración</SidebarGroupLabel>
            <SidebarGroupContent>
              {(canSeeUsers || canSeeRoles) && (
                <SidebarMenu>
                  <SidebarMenuItem className={cn("relative rounded-lg", (pathname.startsWith("/usuarios") || pathname.startsWith("/roles")) && activeMenuItemClass)}>
                    <SidebarMenuButton
                      isActive={pathname.startsWith("/usuarios") || pathname.startsWith("/roles")}
                      tooltip="Usuarios"
                      aria-expanded={usersOpen}
                      onClick={() => setUsersOpen((open) => !open)}
                      className={cn(
                        "h-10 rounded-lg px-3",
                        (pathname.startsWith("/usuarios") || pathname.startsWith("/roles")) && activeMenuButtonClass,
                      )}
                    >
                      <UsersIcon aria-hidden="true" />
                      <span>Sistema</span>
                      <ChevronDownIcon className={cn("ml-auto transition-transform", usersOpen && "rotate-180")} aria-hidden="true" />
                    </SidebarMenuButton>
                    {usersOpen && (
                      <SidebarMenuSub >
                        {canSeeUsers &&
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton
                              isActive={pathname.startsWith("/usuarios")}
                              render={<Link to="/usuarios" />}
                              className={cn(pathname.startsWith("/usuarios") && activeMenuButtonClass)}>
                              <UsersIcon className="" aria-hidden="true" /><span>Usuarios</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>}
                        {canSeeRoles &&
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton
                              isActive={pathname.startsWith("/roles")}
                              render={<Link to="/roles" />}
                              className={cn(pathname.startsWith("/roles") && activeMenuButtonClass)}>
                              <ShieldCheckIcon className="" aria-hidden="true" /><span>Roles y permisos</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>}
                      </SidebarMenuSub>
                    )}
                  </SidebarMenuItem>
                </SidebarMenu>
              )}
              <SidebarMenu>
                <SidebarMenuItem className={cn("relative rounded-lg", (pathname === "/perfil" || pathname === "/perfil/cambiar-password") && activeMenuItemClass)}>
                  <SidebarMenuButton 
                    isActive={pathname === "/perfil" ||  pathname === "/perfil/cambiar-password" } 
                    className={cn(
                      "h-10 rounded-lg px-3",
                      (pathname === "/perfil" || pathname === "/perfil/cambiar-password") && activeMenuButtonClass,
                    )}
                    render={<Link to="/perfil" />}>
                    <SettingsIcon aria-hidden="true" />
                    <span>Configuración</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        }
        {
        /*<SidebarGroup>
          <SidebarGroupLabel>Configuración</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Configuración"
                  aria-expanded={settingsOpen}
                  onClick={() => setSettingsOpen((open) => !open)}
                >
                  <Settings2Icon aria-hidden="true" />
                  <span>Configuración</span>
                  <ChevronDownIcon className={cn("ml-auto transition-transform", settingsOpen && "rotate-180")} aria-hidden="true" />
                </SidebarMenuButton>
                {settingsOpen && (
                  <SidebarMenuSub className="border-l border-l-gray-300">
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton isActive={pathname === "/perfil"} render={<Link to="/perfil" />}>
                        <UserRoundIcon aria-hidden="true" /><span>Perfil</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton isActive={pathname.startsWith("/perfil/contrasena")} render={<Link to="/perfil/contrasena" />}>
                        <KeyRoundIcon aria-hidden="true" /><span>Cuenta</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                )}
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup> */}
      </SidebarContent>

      {/* FOOTER */}
      <SidebarFooter className="rounded-2xl">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={logout}
              tooltip="Cerrar sesión"
              className=" cursor-pointer"
            >
              <LogOutIcon aria-hidden="true" />
              <span>Cerrar sesión</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
