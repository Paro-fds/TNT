import type { ReactNode } from "react";

function IllustrationFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 360 230">{children}</svg>;
}

export function ProjectIllustration() {
  return (
    <IllustrationFrame className="project-illustration">
      <circle cx="181" cy="112" r="94" stroke="#DFE9E9" strokeDasharray="2 8"/>
      <circle cx="181" cy="112" r="70" stroke="#E4EEEE"/>
      <path d="M181 112H312" stroke="#B8D9D5" strokeDasharray="4 6"/>
      <path d="M181 112c-20-21-20-55 0-76M181 112c-34-35-34-91 0-126M181 112c20-21 20-55 0-76M181 112c34-35 34-91 0-126" stroke="#60B9AF" strokeLinecap="round" strokeWidth="2.5"/>
      <circle cx="181" cy="112" r="9" fill="#fff" stroke="#168A80" strokeWidth="3"/>
      <path d="m174 126 7 43 7-43M167 169h28M170 157h22M175 145h12" stroke="#183D49" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"/>
      <circle cx="311" cy="112" r="12" fill="#fff" stroke="#168A80" strokeWidth="3"/>
      <circle cx="311" cy="112" r="4" fill="#168A80"/>
      <circle cx="280" cy="63" r="7" fill="#DDF2EF" stroke="#168A80" strokeWidth="2"/>
      <circle cx="280" cy="161" r="7" fill="#DDF2EF" stroke="#168A80" strokeWidth="2"/>
      <path d="m287 68 17 27M287 156l17-27" stroke="#AFD5D1" strokeDasharray="3 5"/>
      <rect x="47" y="183" width="268" height="1" rx=".5" fill="#DCE7E7"/>
      <circle cx="68" cy="183" r="3" fill="#81C6BE"/><circle cx="181" cy="183" r="3" fill="#81C6BE"/><circle cx="293" cy="183" r="3" fill="#81C6BE"/>
    </IllustrationFrame>
  );
}

export function TimelineIllustration() {
  return <IllustrationFrame><path d="M38 113h284" stroke="#C8DEDB" strokeWidth="2"/><path d="M45 113c24-36 48-36 72 0s48 36 72 0 48-36 72 0" stroke="#28A79A" strokeLinecap="round" strokeWidth="3"/><path d="M273 113h44" stroke="#84C5BE" strokeDasharray="4 6" strokeWidth="2"/><circle cx="45" cy="113" r="8" fill="#fff" stroke="#168A80" strokeWidth="3"/><circle cx="117" cy="113" r="5" fill="#DDF2EF" stroke="#168A80" strokeWidth="2"/><circle cx="189" cy="113" r="5" fill="#DDF2EF" stroke="#168A80" strokeWidth="2"/><circle cx="261" cy="113" r="5" fill="#DDF2EF" stroke="#168A80" strokeWidth="2"/><circle cx="317" cy="113" r="8" fill="#fff" stroke="#A7BFBD" strokeWidth="3"/><path d="M45 145v13m72-13v13m72-13v13m72-13v13m56-13v13" stroke="#C3D5D3" strokeWidth="1.5"/><rect x="40" y="164" width="232" height="7" rx="3.5" fill="#D7EFEC"/><rect x="40" y="164" width="178" height="7" rx="3.5" fill="#43B6AA"/><rect x="280" y="164" width="42" height="7" rx="3.5" fill="#E7ECEB"/></IllustrationFrame>;
}

export function TasksIllustration() {
  return <IllustrationFrame><path d="M76 63h91m-91 50h91m-91 50h91" stroke="#C8DEDB" strokeDasharray="4 6" strokeWidth="2"/><rect x="47" y="49" width="34" height="28" rx="8" fill="#E2F4F1"/><path d="m57 62 5 5 10-11" stroke="#168A80" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"/><rect x="47" y="99" width="34" height="28" rx="8" fill="#EEF3FA"/><circle cx="64" cy="113" r="6" stroke="#6185B2" strokeWidth="2"/><rect x="47" y="149" width="34" height="28" rx="8" fill="#F4F1EA"/><circle cx="64" cy="163" r="6" stroke="#B99858" strokeWidth="2"/><circle cx="207" cy="64" r="10" fill="#E5F4F1" stroke="#168A80" strokeWidth="2"/><circle cx="257" cy="113" r="10" fill="#EDF2F8" stroke="#6C8BB3" strokeWidth="2"/><circle cx="207" cy="163" r="10" fill="#F5F0E5" stroke="#B99858" strokeWidth="2"/><path d="m214 71 36 35m-36 50 36-36" stroke="#B8D8D4" strokeDasharray="3 5" strokeWidth="2"/><circle cx="207" cy="64" r="3" fill="#168A80"/><circle cx="257" cy="113" r="3" fill="#6C8BB3"/><circle cx="207" cy="163" r="3" fill="#B99858"/></IllustrationFrame>;
}

export function RequirementsIllustration() {
  const nodes = [[180, 47], [235, 68], [269, 113], [252, 163], [207, 190], [153, 190], [108, 163], [91, 113], [125, 68]];
  return <IllustrationFrame><path d="M180 47 235 68 269 113 252 163 207 190 153 190 108 163 91 113 125 68Z" stroke="#BFDCD8" strokeDasharray="4 5" strokeWidth="2"/><circle cx="180" cy="119" r="26" fill="#E7F5F2"/><circle cx="180" cy="119" r="12" stroke="#168A80" strokeWidth="2.5"/><path d="M159 119h42M180 98v42" stroke="#168A80" strokeLinecap="round" strokeWidth="1.5"/>{nodes.map(([cx, cy], index) => <g key={`${cx}-${cy}`}><circle cx={cx} cy={cy} r="9" fill={index < 3 ? "#fff" : "#EFF7F6"} stroke={index < 3 ? "#168A80" : "#8ABDB7"} strokeWidth="2"/><text fill="#56727A" fontSize="7" fontWeight="700" textAnchor="middle" x={cx} y={cy + 2.5}>E{index + 1}</text></g>)}</IllustrationFrame>;
}

export function DeliverablesIllustration() {
  return <IllustrationFrame><path d="M105 52h91l35 35v91H105z" fill="#fff" stroke="#B8D8D4" strokeWidth="2"/><path d="M196 52v37h35" stroke="#B8D8D4" strokeLinejoin="round" strokeWidth="2"/><path d="M127 111h59m-59 16h74m-74 16h48" stroke="#AFC8C5" strokeLinecap="round" strokeWidth="3"/><circle cx="245" cy="153" r="31" fill="#E2F4F1"/><circle cx="245" cy="153" r="20" stroke="#168A80" strokeWidth="2"/><path d="m235 153 7 7 14-16" stroke="#168A80" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3"/><path d="M73 92h22m-22 37h22m-22 37h22" stroke="#B8D8D4" strokeDasharray="3 5" strokeWidth="2"/><circle cx="72" cy="92" r="4" fill="#45B1A6"/><circle cx="72" cy="129" r="4" fill="#45B1A6"/><circle cx="72" cy="166" r="4" fill="#45B1A6"/></IllustrationFrame>;
}

export function ReviewsIllustration() {
  return <IllustrationFrame><path d="M64 67h119a12 12 0 0 1 12 12v55a12 12 0 0 1-12 12h-62l-28 24v-24H64a12 12 0 0 1-12-12V79a12 12 0 0 1 12-12Z" fill="#fff" stroke="#BCD8D5" strokeWidth="2"/><path d="M177 101h119a12 12 0 0 1 12 12v55a12 12 0 0 1-12 12h-28l-22 20v-20h-69a12 12 0 0 1-12-12v-55a12 12 0 0 1 12-12Z" fill="#F0F8F7" stroke="#9BCBC5" strokeWidth="2"/><path d="m89 109 12 12 25-27" stroke="#168A80" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4"/><path d="M204 132h54m-54 17h38" stroke="#79B5AE" strokeLinecap="round" strokeWidth="3"/><circle cx="290" cy="77" r="8" fill="#DDF2EF" stroke="#168A80" strokeWidth="2"/><path d="M286 77h8m-4-4v8" stroke="#168A80" strokeLinecap="round" strokeWidth="1.5"/></IllustrationFrame>;
}

export function MilestonesIllustration() {
  return <svg aria-hidden="true" fill="none" viewBox="0 0 60 38"><path d="M6 19h48" stroke="#B7D8D3" strokeWidth="2"/><circle cx="9" cy="19" r="5" fill="#fff" stroke="#168A80" strokeWidth="2"/><circle cx="23" cy="19" r="4" fill="#DDF2EF" stroke="#168A80" strokeWidth="2"/><circle cx="38" cy="19" r="4" fill="#DDF2EF" stroke="#168A80" strokeWidth="2"/><circle cx="52" cy="19" r="5" fill="#fff" stroke="#168A80" strokeWidth="2"/><path d="M9 8v6m14 5v11m15-11v-8m14 3V8" stroke="#B7D8D3" strokeDasharray="2 3"/></svg>;
}
