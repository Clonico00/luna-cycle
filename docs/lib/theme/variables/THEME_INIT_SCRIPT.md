[**Lunara — Documentación API**](../../../README.md)

***

[Lunara — Documentación API](../../../README.md) / [lib/theme](../README.md) / THEME\_INIT\_SCRIPT

# Variable: THEME\_INIT\_SCRIPT

> `const` **THEME\_INIT\_SCRIPT**: `"(function(){try{var p=localStorage.getItem('lunara-theme');var l=p==='dark'?false:(p==='system'?!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches):true);document.documentElement.setAttribute('data-theme',l?'light':'dark');}catch(e){}})();"`

Defined in: [lib/theme.ts:79](https://github.com/Clonico00/luna-cycle/blob/8c032c9fd024324423fe34c409819ecafc2a42eb/src/lib/theme.ts#L79)

Inline script run before first paint so there is no dark flash for people
using the light theme. Keep it tiny and dependency-free.
