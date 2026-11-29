export const USER_API_ROUTES = {
  ME: '/users/me',
} as const

export const USER_MESSAGES = {
  LOAD_ERROR: 'No se pudo cargar la información del usuario.',
  UPDATE_ERROR: 'No se pudo actualizar el perfil.',
  UPDATE_SUCCESS: 'Perfil actualizado correctamente.',
} as const
