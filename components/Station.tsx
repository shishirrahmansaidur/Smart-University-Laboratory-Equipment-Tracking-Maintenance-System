import { memo } from "react";
import { STAGE, type Lab, type Slot } from "@/lib/labs";
import type { Equipment } from "@/lib/types";
import { artOf, DEFS } from "./instruments";

/** Gradients used by every drawing. Rendered once in the root layout. */
export function InstrumentDefs() {
  return <svg width="0" height="0" aria-hidden style={{ position: "absolute" }} dangerouslySetInnerHTML={{ __html: DEFS }} />;
}

export const Thumb = memo(function Thumb({ kind }: { kind: string }) {
  const a = artOf(kind), s = Math.max(a.w, a.h) * 1.12;
  return <svg className="thumb-art" viewBox={`${(a.w - s) / 2} ${(a.h - s) / 2} ${s} ${s}`} aria-hidden dangerouslySetInnerHTML={{ __html: a.art }} />;
});

/** Where a hotspot sits on the station drawing, as percentages of its box. */
export function hotspot(slot: Slot, kind: string) {
  const a = artOf(kind);
  return { x: (slot.x / STAGE.w) * 100, y: ((slot.y - a.h * 0.56) / STAGE.h) * 100 };
}

export const Station = memo(function Station({ lab, equipment }: { lab: Lab; equipment: Equipment[] }) {
  const { bench, lower } = STAGE;
  return (
    <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} aria-hidden className="station-art">
      <ellipse cx="360" cy="546" rx="350" ry="15" fill="url(#iShadow)" />
      {lab.shelf && <>
        <rect x="62" y="46" width="11" height={bench - 46} fill="url(#iSteel)" /><rect x="647" y="46" width="11" height={bench - 46} fill="url(#iSteel)" />
        <rect x="73" y={lab.shelf + 13} width="574" height="5" fill="#111" opacity=".1" />
        <rect x="54" y={lab.shelf} width="612" height="13" rx="3" fill="url(#iWhite)" stroke="#17191c" strokeOpacity=".16" />
        <rect x="54" y={lab.shelf + 9} width="612" height="4" fill={lab.accent} />
      </>}
      <rect x="52" y={bench + 18} width="14" height="124" fill="url(#iSteel)" /><rect x="654" y={bench + 18} width="14" height="124" fill="url(#iSteel)" />
      {lab.lower
        ? <><rect x="60" y={lower} width="600" height="11" rx="2" fill="url(#iGrey)" /><rect x="66" y={bench + 18} width="588" height="9" fill="#111" opacity=".07" /></>
        : <g>
          <rect x="66" y={bench + 18} width="588" height="11" fill="#111" opacity=".08" />
          {[84, 452].map((x) => <g key={x}>
            <rect x={x} y={bench + 18} width="184" height="106" fill="url(#iWhite)" stroke="#17191c" strokeOpacity=".15" />
            {[0, 1, 2].map((i) => <g key={i}>
              <rect x={x + 7} y={bench + 25 + i * 33} width="170" height="27" rx="2" fill={i === 0 ? lab.accent : "#f7f8f8"} stroke="#17191c" strokeOpacity=".13" />
              <rect x={x + 74} y={bench + 34 + i * 33} width="36" height="5" rx="2.5" fill={i === 0 ? "#fff" : "#8d969c"} />
            </g>)}
          </g>)}
        </g>}
      <rect x="30" y={bench} width="660" height="19" rx="3" fill="url(#iDark)" /><rect x="30" y={bench} width="660" height="4" rx="2" fill="#6a727a" />
      {lab.slots.map((s) => {
        const eq = equipment.find((e) => e.id === s.equipmentId); if (!eq) return null;
        const a = artOf(eq.kind);
        return <g key={s.equipmentId}>
          <ellipse cx={s.x} cy={s.y + 1} rx={a.w * 0.5} ry="5" fill="url(#iShadow)" />
          <g transform={`translate(${s.x - a.w / 2} ${s.y - a.h})`} dangerouslySetInnerHTML={{ __html: a.art }} />
        </g>;
      })}
    </svg>
  );
});
