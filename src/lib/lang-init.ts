/**
 * Inline script that applies the saved language direction before first paint,
 * so returning Arabic visitors don't see an LTR flash. Kept in a plain module
 * (not "use client") so the server root layout can inline it.
 */
export const LANG_INIT_SCRIPT = `(function(){try{var l=null;try{l=localStorage.getItem('nfr_lang')}catch(e){}if(l!=='ar'&&l!=='en'){var m=document.cookie.match(/(?:^|;\\s*)nfr_lang=(en|ar)(?:;|$)/);l=m?m[1]:'en'}if(l==='ar'&&location.pathname.indexOf('/admin')!==0){document.documentElement.lang='ar';document.documentElement.dir='rtl'}}catch(e){}})();`;
