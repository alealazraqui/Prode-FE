import { toast as sonnerToast } from 'sonner'

/**
 * Toast wrapper con configuración consistente para toda la app.
 *
 * Uso:
 * ```ts
 * import { toast } from '@/shared/lib/toast'
 *
 * toast.error('Mensaje de error')
 * toast.success('Sesión iniciada correctamente')
 * toast.info('Recuerda guardar tus predicciones')
 * toast.warning('Solo quedan 5 minutos para editar')
 * ```
 */
export const toast = {
  error: (message: string) => sonnerToast.error(message),
  success: (message: string) => sonnerToast.success(message),
  info: (message: string) => sonnerToast.info(message),
  warning: (message: string) => sonnerToast.warning(message),
}
