import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

interface AuthedUser {
    userName: string
    photo: string
    email: string
}

interface SettingsState {
    theme_mode: "system" | "light" | "dark"
    authedUser: AuthedUser | null
}

// read from cookie if exists
const savedTheme = localStorage.getItem("theme_mode") as
    | "system"
    | "light"
    | "dark"
    | undefined

// helper: apply theme to <html>
const applyTheme = (theme: "system" | "light" | "dark") => {
    const root = document.documentElement
    root.classList.remove("light", "dark")

    if (theme === "dark") {
        root.classList.add("dark")
    } else if (theme === "light") {
        root.classList.add("light")
    }
}

const initialState: SettingsState = {
    theme_mode: savedTheme || "system",
    authedUser: null,
}

// apply theme immediately on load
if (initialState.theme_mode) {
    applyTheme(initialState.theme_mode)
}

export const settingsSlice = createSlice({
    name: "adminSettings",
    initialState,
    reducers: {
        setThemeMode: (
            state,
            action: PayloadAction<"system" | "light" | "dark">
        ) => {
            state.theme_mode = action.payload
            localStorage.setItem("theme_mode", action.payload)
            applyTheme(action.payload)
        },
        toggleThemeMode: (state) => {
            let newTheme: "system" | "light" | "dark"
            if (state.theme_mode === "light") {
                newTheme = "dark"
            } else if (state.theme_mode === "dark") {
                newTheme = "light"
            } else {
                newTheme = "light"
            }
            state.theme_mode = newTheme
            localStorage.setItem("theme_mode", newTheme)
            applyTheme(newTheme)
        },
        setAuthedUser: (state, action: PayloadAction<AuthedUser>) => {
            state.authedUser = action.payload
        },
        logout: (state) => {
            state.authedUser = null
        },
    },
})

export const {
    setThemeMode,
    toggleThemeMode,
    setAuthedUser,
    logout,
} = settingsSlice.actions

export default settingsSlice.reducer
