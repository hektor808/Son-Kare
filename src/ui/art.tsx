import { useId } from 'react'
import type { Floor } from '../game/rules'

export function Emblem() {
  return <svg viewBox="0 0 44 44" fill="none" aria-hidden="true">
    <path d="M15 7H7v8m22-8h8v8M7 29v8h8m14 0h8v-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <path d="M14 14h16v16H14zM22 14v7h8m-8 4v5m-8-8h4" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M24.5 23.5h3v3h-3z" fill="currentColor"/>
  </svg>
}

export function FurnitureArt({ floor }: { floor: Floor }) {
  if (floor === '.') return null
  const line = '#343c35'
  const wood = '#ae8054'
  const sf = { stroke: line, strokeWidth: 1.25, strokeLinejoin: 'round' as const }
  const furniture = {
    S: <><path d="M23 25v-7m18 7v-7M23 44v7m18-7v7" stroke={line} strokeWidth="2"/><rect x="19" y="23" width="26" height="25" rx="5" fill="#b99767" {...sf}/><rect x="23" y="27" width="18" height="17" rx="3" fill="#dfbd85" {...sf}/><path d="M15 20q17-9 34 0l-2 7q-15-6-30 0z" fill="#987046" {...sf}/><path d="M26 34h12m-12 4h11" stroke="#987046" opacity=".55"/></>,
    K: <><rect x="8" y="17" width="48" height="32" rx="5" fill="#738374" {...sf}/><rect x="13" y="15" width="38" height="9" rx="3" fill="#a5ad8c" {...sf}/><rect x="14" y="25" width="17" height="18" rx="2.5" fill="#a1a886" {...sf}/><rect x="33" y="25" width="17" height="18" rx="2.5" fill="#a1a886" {...sf}/><path d="M9 24h6v21H8V26zm40 0h6v21h-6z" fill="#89967c" {...sf}/><path d="M17 40h11m8 0h11" stroke="#64715d"/></>,
    Y: <><rect x="14" y="6" width="36" height="52" rx="3" fill={wood} {...sf}/><rect x="18" y="10" width="28" height="43" rx="4" fill="#e2d8bb" {...sf}/><rect x="21" y="13" width="22" height="11" rx="3" fill="#f6ecce" {...sf}/><path d="M18 27h28v25H18z" fill="#97a6a0" {...sf}/><path d="M20 32h24M20 46h24" stroke="#546b64" opacity=".6"/></>,
    M: <><rect x="8" y="12" width="48" height="42" rx="3" fill={wood} {...sf}/><rect x="11" y="15" width="42" height="36" rx="2" fill="#c29362" stroke="#795839" strokeWidth=".9"/><path d="M12 20c9-1 26 2 40 0M12 45c15 2 32-2 40 0M12 39c10-2 24 1 40-1" fill="none" stroke="#8e6545" opacity=".56"/><path d="m22 23 13-2 3 15-13 2z" fill="#e8d7ae" stroke="#69553d" strokeWidth=".7"/><path d="m25 27 9-1m-8 4 7-1" stroke="#8a795d" strokeWidth=".7"/><circle cx="44" cy="29" r="3.5" fill="#7b8f84" {...sf}/></>,
    B: <><circle cx="32" cy="34" r="14" fill="#ad805b" {...sf}/><circle cx="32" cy="34" r="10" fill="#63543c" {...sf}/><g fill="#839473" {...sf}><path d="M31 33C15 31 11 21 14 15c11-2 20 4 17 18Z"/><path d="M31 35C24 21 32 11 42 10c3 11-2 21-11 25Z"/><path d="M31 35c10-14 23-11 25-5-6 10-14 12-25 5Z"/><path d="M31 35c17 1 19 13 15 17-11 1-17-7-15-17Z"/><path d="M31 34c-4 16-13 19-19 13 1-11 8-15 19-13Z"/></g><path d="m31 34-12-14m13 13 8-17m-6 19 17-3m-18 5 10 11m-14-12-12 8" stroke="#51654b" fill="none"/></>,
    R: <><rect x="7" y="13" width="50" height="39" rx="2" fill="#956744" {...sf}/><rect x="11" y="17" width="42" height="29" fill="#6c5945" {...sf}/><path d="M11 47h42m-42-16h42" stroke={line} strokeWidth="1.4"/><g stroke={line} strokeWidth=".7">
      <path d="M13 20h6v11h-6zM36 34h5v12h-5z" fill="#ac6e59"/><path d="M20 18h5v13h-5zM15 34h7v12h-7zM42 33h5v13h-5z" fill="#cbbc8d"/><path d="M27 22h5v9h-5zM24 36h5v10h-5zM44 21h7v10h-7z" fill="#879585"/><path d="m34 19 4-1 4 12-5 1zM30 35h4v11h-4z" fill="#b7905b"/></g><path d="M16 24h2m4-2h2m22 4h3m-29 13h-3m21-1h2m4 2h2" stroke="#e8d7ad" strokeWidth=".8"/></>,
    P: <><rect x="8" y="13" width="48" height="38" rx="3" fill="#aa835a" {...sf}/><rect x="11" y="16" width="42" height="31" rx="2" fill="#d4ae78" {...sf}/><circle cx="28" cy="31" r="12" fill="#414a46" {...sf}/><circle cx="28" cy="31" r="9" fill="none" stroke="#838780" strokeWidth=".6"/><circle cx="28" cy="31" r="4" fill="#bb8b67" {...sf}/><path d="M47 22v13l-7 3" fill="none" stroke="#343c35" strokeWidth="2.3" strokeLinecap="round"/><circle cx="47" cy="22" r="2.5" fill="#a3a196" {...sf}/></>,
    C: <><rect x="13" y="13" width="38" height="39" rx="3" fill="#798882" {...sf}/><rect x="17" y="17" width="30" height="31" rx="2" fill="#a1aaa0" {...sf}/><circle cx="32" cy="32" r="7" fill="#66766e" {...sf}/><path d="M32 27v10m-5-5h10m5 8h3" stroke="#ded6b8" strokeWidth="1.2"/><path d="M17 23h3m-3 19h3" stroke={line} strokeWidth="2"/></>,
    T: <><rect x="14" y="6" width="36" height="52" rx="12" fill="#ece8d2" {...sf}/><rect x="18" y="10" width="28" height="44" rx="10" fill="#c2cbc0" {...sf}/><path d="M22 29v16q0 6 8 6h5q7 0 7-6V29" fill="#a5b8b4" stroke="#7b8f8a"/><path d="M30 12v7h5" fill="none" stroke="#65746c" strokeWidth="2"/><circle cx="32" cy="45" r="2" fill="#71847a"/></>,
    D: <><rect x="9" y="13" width="46" height="39" rx="2" fill="#946d51" {...sf}/><path d="M13 17h18v31H13zm20 0h18v31H33z" fill="#b58c64" {...sf}/><path d="M17 20h10v25H17zm20 0h10v25H37z" fill="none" stroke="#8c6246"/><path d="M27 30v6m10-6v6" stroke="#504536" strokeWidth="2" strokeLinecap="round"/></>,
  }
  return <svg className={`furniture furniture-${floor}`} viewBox="0 0 64 64" aria-hidden="true">{furniture[floor]}</svg>
}

const swatches = [
  ['#e2c7a2', '#594334', '#62776d'], ['#ceb69d', '#353934', '#676b5e'],
  ['#e1c3a3', '#775143', '#826d5e'], ['#ba9a77', '#363d34', '#727975'],
  ['#e6c5a9', '#4c4540', '#a16f5d'], ['#cca886', '#615141', '#686d52'],
]
const portraitProfiles: Record<string, number> = { Lale: 3, Nihat: 2, Ekin: 4, Tülin: 0, Selma: 3 }

export function Portrait({ name, victim = false }: { name: string; victim?: boolean }) {
  const id = useId()
  const hash = [...name].reduce((total, letter) => total * 7 + letter.charCodeAt(0), 0)
  const [skin, hair, coat] = swatches[hash % swatches.length]
  const cut = portraitProfiles[name] ?? Math.floor(hash / 7) % 5
  const shirt = '#e9ddbb'
  const ink = '#3c3d33'
  const flip = hash % 3 === 0 ? 'translate(64 0) scale(-1 1)' : undefined
  return <svg className="portrait" viewBox="0 0 64 72" aria-hidden="true">
    <defs><pattern id={id} width="3" height="4" patternUnits="userSpaceOnUse"><path d="M0 1h3" stroke="#705f47" strokeWidth=".4" opacity=".23"/></pattern></defs>
    <path d="M0 0h64v72H0z" fill={victim ? '#e4c9b2' : '#ded9bf'}/>
    <path d="M6 66 54 7m-32 65L64 22" stroke="#f2e8cc" strokeWidth="10" opacity=".47"/>
    <g transform={flip} stroke={ink} strokeWidth="1.15" strokeLinejoin="round" strokeLinecap="round">
      {(cut === 0 || cut === 3) && <path d="M14 44c0-14-2-21 4-27 7-9 25-8 30 8l3 25-9 5-23-2z" fill={hair}/>}
      <path d="M3 72q2-18 18-19l6-5 12 1 5 5q16 4 18 18z" fill={coat}/>
      <path d="M25 43v10l-6 4 14 12 13-12-8-5v-9z" fill={skin}/>
      <path d="m21 54 11 10 11-10 6 4-10 14H24l-9-14z" fill={shirt}/>
      {cut === 1 || cut === 2 ? <path d="m31 63 4 1 2 8h-7z" fill="#645548"/> : <path d="m22 58 9 8m13-8-9 8" fill="none"/>}
      <path d="M20 29q0-14 13-15 14-2 15 15l-1 9 3 6-5 2q-3 10-10 9-13-3-14-13-5 0-5-6 0-3 4-3z" fill={skin}/>
      <path d={cut === 0 ? 'M17 37c-8-5-4-21 3-25 10-7 25-5 29 4 4 8 1 13-1 15l-3-8c-7 0-10-2-13-6-3 8-8 10-11 10l-1 10z'
        : cut === 1 ? 'M18 36c-7-14-1-22 6-24s12-1 15-5q13 0 11 13l-3 9-2-8c-4 2-14 3-21 2l-3 13z'
        : cut === 2 ? 'M17 35c-6-15 6-24 13-24 10-3 19 3 20 12l-3 7-4-8c-8 4-11 1-18 1l-4 12z'
        : cut === 3 ? 'M17 36c-6-12 0-25 10-27 15-3 25 4 24 17l-4 5-2-8-5 5-7-7-6 5-5-2-2 13z'
        : 'M18 36c-5-8-3-19 6-24 11-6 27-1 27 10l-5 7-3-8-5 2-4-4c-2 7-8 10-13 11l-1 7z'} fill={hair}/>
      <path d="M26 32q4-3 8-1m7 1 4-1m-9 14q3 2 6 0m-3-8 2 5-3 1m-19-7 1 3" fill="none" strokeWidth=".85"/>
      <path d="M29 35h1m13 0h1" strokeWidth="1.75"/>
      {cut === 2 && <path d="M24 33h10l1 5H24zm14 0h9v5h-8zm-4 1 5 1" fill="none" strokeWidth=".8"/>}
      {cut === 1 && <path d="M34 46q5-5 10 0l-5 1z" fill={hair} strokeWidth=".6"/>}
      {cut === 3 && <circle cx="20" cy="42" r="1.6" fill={shirt} strokeWidth=".7"/>}
      <path d="M8 68h12m26 1h9m-32-7 3 5m18-5-3 6" fill="none" opacity=".45"/>
    </g>
    <path d="M0 0h64v72H0z" fill={`url(#${id})`}/>
  </svg>
}
