import { useContext } from "react"
import { AuthContext } from "@/modules/auth/context/authContext"
import { canManageStatistics, canViewOccupancy as canViewOccupancyByRole, hasPermission } from "@/lib/modules"
import { useMyOrganizationMemberships } from "@/modules/organizations/hooks/useMyOrganizationMemberships"

/**
 * Permisos efectivos de estadísticas para el usuario autenticado.
 *
 * Regla de negocio: cualquier miembro de una organización (incluido OWNER) VE
 * las estadísticas; solo OPERATOR/ADMIN (o un system admin, que el backend
 * bypasea) pueden CREAR o EDITAR registros.
 *
 * `isSystemRole` se toma del perfil (`/auth/profile`), que ya incluye el rol
 * con `isSystemRole`. No se consulta `GET /roles/:id` porque ese endpoint
 * requiere el permiso `roles:read`, que los operadores no tienen.
 */
export function useStatisticsPermissions() {
  const auth = useContext(AuthContext)
  const { memberships } = useMyOrganizationMemberships(auth?.user?.id)

  const isSystemRole = Boolean(auth?.user?.role?.isSystemRole)
  const isSystemRoleLoading = auth?.loading ?? true

  const canManageRecords = isSystemRole || canManageStatistics(memberships)
  const canViewOccupancy = isSystemRole || canViewOccupancyByRole(memberships)

  return {
    isSystemRole,
    isSystemRoleLoading,
    canCreate: canManageRecords && hasPermission(auth?.user ?? null, "accommodation-statistics:create"),
    canUpdate: canManageRecords && hasPermission(auth?.user ?? null, "accommodation-statistics:update"),
    canViewOccupancy,
  }
}
