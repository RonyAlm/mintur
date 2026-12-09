import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"

import { AccommodationType } from "../types/accommodation.types"
import type { Accommodation } from "../types/accommodation.types"

export const accommodationTypeLabels: Record<AccommodationType, string> = {
  [AccommodationType.HOTEL]: "Hotel",
  [AccommodationType.APART_HOTEL]: "Apart hotel",
  [AccommodationType.HOSTEL]: "Hostel",
  [AccommodationType.OTHER]: "Otro",
}

export const accommodationColumnLabels: Record<string, string> = {
  name: "Nombre",
  locality: "Localidad",
  address: "Dirección",
  type: "Tipo",
  capacity: "Plazas",
  phoneOne: "Teléfono principal",
  phoneTwo: "Teléfono secundario",
  email: "Correo electrónico",
  website: "Sitio web",
  addressMap: "Ubicación en mapa",
  instagram: "Instagram",
  facebook: "Facebook",
  totalRooms: "Habitaciones",
  totalBeds: "Camas",
  isActive: "Estado",
}

const columnOrder = [
  "name",
  "locality",
  "address",
  "type",
  "capacity",
  "phoneOne",
  "phoneTwo",
  "email",
  "website",
  "addressMap",
  "instagram",
  "facebook",
  "totalRooms",
  "totalBeds",
  "isActive",
] as const

type AccommodationExportColumn = (typeof columnOrder)[number]

const PAGE_MARGIN = 14
const BLUE_HEADER: [number, number, number] = [37, 99, 235]
const BLUE_TEXT: [number, number, number] = [30, 64, 175]

export interface ExportAccommodationsPdfOptions {
  title?: string
  fileName?: string
  visibleColumns?: Record<string, boolean>
}

function cellValue(item: Accommodation, column: AccommodationExportColumn): string {
  switch (column) {
    case "name":
      return item.organization.name
    case "type":
      return accommodationTypeLabels[item.type]
    case "isActive":
      return item.isActive ? "Activo" : "Inactivo"
    case "capacity":
    case "totalRooms":
    case "totalBeds":
      return item[column] == null ? "—" : String(item[column])
    default:
      return item[column] || "—"
  }
}

function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  return `${day}/${month}/${date.getFullYear()}`
}

export function exportAccommodationsToPdf(
  accommodations: Accommodation[],
  options: ExportAccommodationsPdfOptions = {},
) {
  const {
    title = "Listado de alojamientos",
    fileName = "listado-alojamientos",
    visibleColumns = {},
  } = options

  const columns = columnOrder.filter((column) => visibleColumns[column] ?? true)
  const doc = new jsPDF()
  const marginX = PAGE_MARGIN

  doc.setFont("helvetica", "bold")
  doc.setFontSize(16)
  doc.setTextColor(BLUE_TEXT[0], BLUE_TEXT[1], BLUE_TEXT[2])
  doc.text(title, marginX, 20)

  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.setTextColor(90, 90, 90)
  const totalLabel = accommodations.length === 1 ? "alojamiento" : "alojamientos"
  doc.text(
    `${accommodations.length} ${totalLabel} — Generado el ${formatDate(new Date())}`,
    marginX,
    27,
  )

  autoTable(doc, {
    startY: 33,
    head: [columns.map((column) => accommodationColumnLabels[column])],
    body: accommodations.map((item) =>
      columns.map((column) => cellValue(item, column)),
    ),
    theme: "grid",
    headStyles: { fillColor: BLUE_HEADER, textColor: 255, fontStyle: "bold" },
    styles: { fontSize: 8, cellPadding: 2 },
    margin: { left: marginX, right: marginX },
  })

  doc.save(`${fileName}.pdf`)
}
