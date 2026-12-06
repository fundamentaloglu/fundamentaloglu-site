export function languageMeta(pathname: string) {
 const base=pathname.replace(/^\/en(?=\/|$)/,'')||'/';
 return [
 {tagName:'link',rel:'alternate',hrefLang:'tr',href:`https://fundamentaloglu.com${base}`},
 {tagName:'link',rel:'alternate',hrefLang:'en',href:`https://fundamentaloglu.com/en${base==='/'?'':base}`},
 {tagName:'link',rel:'alternate',hrefLang:'x-default',href:`https://fundamentaloglu.com${base}`},
 ];
}
