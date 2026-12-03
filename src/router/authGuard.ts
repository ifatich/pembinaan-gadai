import type { RouteLocationNormalized } from 'vue-router'

/** Prototype-only navigation guard; authentication is stored locally in the browser. */
export function authRedirect(to: Pick<RouteLocationNormalized, 'name' | 'fullPath'>, authenticated: boolean) {
  if (to.name !== 'admin-login' && to.name !== 'role-selection' && !authenticated) {
    return { name: 'admin-login', query: { redirect: to.fullPath } }
  }
}
