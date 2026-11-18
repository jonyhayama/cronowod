export type PageAccess = 'public' | 'guest' | 'account' | 'member' | 'admin'

declare module '#app' {
  interface PageMeta {
    access?: PageAccess
  }
}
