export type LoginCredentials = {
  username: string
  password: string
}

export type LoginResponse = {
  token: string
}

export type AuthError = {
  message: string
}
