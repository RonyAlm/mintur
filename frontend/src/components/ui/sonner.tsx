import {
  CheckCircle2Icon,
  InfoIcon,
  LoaderCircleIcon,
  TriangleAlertIcon,
  XCircleIcon,
} from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

import { useTheme } from "@/hooks/useTheme"

/**
 * Toaster integrado con la paleta y el tema (claro/oscuro) de la aplicación.
 *
 * Reemplaza `richColors` por los colores semánticos que ya usa el resto de la
 * UI: éxito → emerald, error → destructive, advertencia → amber, info → blue.
 * El fondo, el borde y el texto usan los tokens de shadcn (`card`, `border`,
 * `foreground`, `muted-foreground`), por lo que se adaptan automáticamente al
 * tema activo sin estilos duplicados en cada llamada a `toast.*`.
 */
function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme()

  return (
    <Sonner
      position="bottom-right"
      closeButton
      theme={resolvedTheme}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-xl !bg-card !text-card-foreground !shadow-lg",
          title: "!text-sm !font-semibold !text-foreground",
          description: "!text-sm !text-muted-foreground",
          actionButton: "!bg-primary !text-primary-foreground",
          cancelButton: "!bg-muted !text-muted-foreground",
          closeButton:
            "!border-border !bg-transparent !text-muted-foreground hover:!bg-accent hover:!text-accent-foreground",
          default: "!border-border",
          success: "!border-emerald-500/40",
          error: "!border-destructive/40",
          warning: "!border-amber-500/40",
          info: "!border-blue-500/40",
          loading: "!border-border",
        },
      }}
      icons={{
        success: (
          <CheckCircle2Icon className="size-4 text-emerald-600 dark:text-emerald-400" />
        ),
        error: <XCircleIcon className="size-4 text-destructive" />,
        warning: <TriangleAlertIcon className="size-4 text-amber-500" />,
        info: <InfoIcon className="size-4 text-blue-500 dark:text-blue-400" />,
        loading: (
          <LoaderCircleIcon className="size-4 animate-spin text-muted-foreground" />
        ),
      }}
      {...props}
    />
  )
}

export { Toaster }
