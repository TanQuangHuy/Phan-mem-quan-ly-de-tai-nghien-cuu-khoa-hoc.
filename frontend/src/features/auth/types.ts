export type LoginResponse = {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  userId: number
  username: string
  fullName: string
  roles: string[]
}
