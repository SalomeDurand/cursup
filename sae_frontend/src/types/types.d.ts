import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    header?: {
      title?: string
      description?: string
      hasSearch?: boolean
    }
  }
}
