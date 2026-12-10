/** Where this browser keeps the theme, and whether amounts are hidden. See lib/display.ts. */
export const THEME = "halcyon-theme"
export const PRIVATE = "halcyon-private"
/** Where it keeps what people have changed. See lib/store.ts. */
export const DATA = "halcyon-data"

/** Runs in the head, so the theme is right from the first paint. It does what applyDisplay() in lib/display.ts does. */
export const displayScript = `(function(){try{var e=document.documentElement,t=localStorage.getItem("${THEME}");var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light";if(localStorage.getItem("${PRIVATE}"))e.dataset.private=""}catch(e){}})()`
