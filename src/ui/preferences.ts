import { create } from 'zustand'
export type Theme='light'|'dark'
export function initialTheme():Theme {
  try {const saved=localStorage.getItem('stress-lab.theme'); if(saved==='dark'||saved==='light')return saved} catch { /* Private browsing may disable storage. */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light'
}
export const usePreferences=create<{theme:Theme;setTheme:(theme:Theme)=>void}>(set=>({
  theme:initialTheme(),setTheme:theme=>{set({theme});try{localStorage.setItem('stress-lab.theme',theme)}catch{/* Keep this session's selection. */}}
}))
