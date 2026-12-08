import { defineStore } from "pinia";

export interface Token {
    access_token: string
    refresh_token: string
    expires_in_ms: number

}
export interface Uinfo {
    uid: string
    name: string
    created_time: number
    updated_time: number
}
export const useSessionStore = defineStore("session", () => {
    const session_key = "go_pan_token"
    const u_key = "go_pan_user"
    function setToken(value: Token) {
        window.localStorage.setItem(session_key, JSON.stringify(value))

    }
    function getToken(): Token | null {
        const value = window.localStorage.getItem(session_key)
        return value ? JSON.parse(value) as Token : null
    }
    function setUinfo(value: Uinfo) {
        window.localStorage.setItem(u_key, JSON.stringify(value))
    }
    function getUinfo(): Uinfo | null {
        const value = window.localStorage.getItem(u_key)
        return value ? JSON.parse(value) as Uinfo : null
    }

    function clearSession() {
        window.localStorage.removeItem(session_key)
        window.localStorage.removeItem(u_key)
    }
    return { setToken, getToken, setUinfo, getUinfo, clearSession }
})


export const publicRoutes = new Set([
    "/login",
    "/register",
    "/404"
])