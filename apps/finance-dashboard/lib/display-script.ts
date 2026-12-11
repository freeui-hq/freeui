/** Where this browser keeps the theme, and whether amounts are hidden. See lib/display.ts. */
export const THEME = "halcyon-theme"
export const PRIVATE = "halcyon-private"
/** Where it keeps what people have changed. See lib/store.ts. */
export const DATA = "halcyon-data"

/**
 * Runs in the head, so that the page is right from the first paint. It sets the theme and hides
 * amounts as applyDisplay() in lib/display.ts does, and holds the page back when there are changes
 * to make to it first, which StoreProvider in lib/store.ts ends. While a page is printed, it is
 * light.
 */
export const displayScript = `(function(){try{var e=document.documentElement,t=localStorage.getItem("${THEME}");var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light";if(localStorage.getItem("${PRIVATE}"))e.dataset.private="";if((localStorage.getItem("${DATA}")||"").includes('"changes":[{'))e.dataset.held="";var p;addEventListener("beforeprint",function(){p=e.classList.contains("dark");e.classList.remove("dark");e.style.colorScheme="light"});addEventListener("afterprint",function(){e.classList.toggle("dark",p);e.style.colorScheme=p?"dark":"light"})}catch(e){}})()`
