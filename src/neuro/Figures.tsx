import { useId } from 'react'
import { regions, type BrainId, type OrganId, type TargetId } from './data'

const brainOutline = 'M62 173C43 160 43 139 52 126C44 110 55 90 70 84C69 68 87 55 103 53C109 37 125 30 145 32C157 21 175 22 189 26C204 17 223 19 235 25C253 18 271 25 280 34C300 31 317 43 321 54C339 55 353 70 356 86C372 93 378 110 375 126C387 140 379 160 367 168C369 182 355 196 340 197C331 209 311 213 297 207L268 194Q254 206 236 201Q222 214 196 207Q173 214 154 198Q134 204 122 190Q108 193 98 181Q78 187 62 173Z'
const sulci = [
  'M61 126q14 11 27-5t25-12q12 2 16-12','M72 85q15 6 27-8t30-12q12 3 20-11',
  'M99 53q3 13 17 13','M57 148q21-9 29-3t24 0q8-6 14-4','M76 173q-2-10 10-18',
  'M146 32q9 15-3 26t-1 20q7 8-5 19','M175 29q-9 12-1 24t-4 24q-11 13-8 22',
  'M196 35q11 13 3 22t-3 24q3 11-3 22','M223 29q-9 11 3 25t-1 25q-12 14-9 25',
  'M244 30q13 9 7 25t2 20q8 6 3 20','M275 40q-13 10-7 20t1 19',
  'M291 52q15 0 20 15t16 15q12 0 18 13','M280 87q16-7 24 5t26 12q16-2 23 10',
  'M283 112q18-9 29 2t28 10q14-3 23 10','M303 141q15-13 31-4t32 3',
  'M311 164q9-15 22-11t28-2','M319 185q13-13 23-10','M122 173q16 7 33-2t26-5',
  'M150 188q15 8 32-2t28-4','M195 201q13-14 32-12','M107 121q17-19 33-11t30 1',
]
const shapes: Record<BrainId, string> = {
  amigdala:'M148 151q11-14 20-6t2 20q-7 7-17 1t-5-15Z',
  hipotalamo:'M187 129q10-7 26-1l-6 17-15 4-9-9Z',
  hipocampo:'M173 158q12 13 33 4t37-24q7-6 12-1t-1 12q-18 19-41 27t-40-5q-8-7 0-13Z',
  prefrontal:'M60 167q-20-20-8-40-9-25 20-42 6-22 29-29 12-17 35-19-16 26-23 50t-15 38q-13 23-10 43-15 7-28-1Z',
  insula:'M151 115q22-24 55-19t38 14q-26 5-45 12t-41 9q-12-5-7-16Z',
  tronco:'M219 141q11 8 13 20l14 10q9 12-1 21l17 44-15 6-21-42q-16-3-18-16l4-20-6-13Z',
  hipofisis:'M193 146l-2 12q-10 0-13 6-2 8 8 10 13 2 16-6 2-6-6-9l3-15Z',
}
export function BrainDiagram({selected,isolated,zoom,onSelect}:{selected:BrainId;isolated:boolean;zoom:number;onSelect:(id:BrainId)=>void}){
  const grad = useId()
  return <svg className="neuro-figure" viewBox="0 0 430 285" role="img" aria-label="Proyección lateral con estructuras profundas superpuestas">
    <defs><linearGradient id={grad} x2="0.8" y2="1"><stop stopColor="#b4d2df"/><stop offset="1" stopColor="#5c81a4"/></linearGradient></defs>
    <g transform={`translate(215 141) scale(${zoom}) translate(-215 -135)`}>
      {!isolated && <g><path d={brainOutline} fill={`url(#${grad})`} fillOpacity=".22" stroke="#a0c0d3" strokeWidth="1.7"/>
        {sulci.map((d,i)=><path d={d} key={i} fill="none" stroke="#b9d0db" strokeOpacity=".48" strokeWidth="2.6" strokeLinecap="round"/>)}
        <path d="M110 157q30-26 58-25t67-13q28-12 59-15" fill="none" stroke="#99accd" strokeWidth="4"/>
        <path d="M259 184q22-26 68-14 13 7 10 20-5 20-41 26-26 1-41-13-8-10 4-19Z" fill="#7f9ab7" fillOpacity=".36" stroke="#8ea9c4"/>
      </g>}
      {regions.filter(r=>!isolated||r.id===selected).sort((a,b)=>Number(a.id===selected)-Number(b.id===selected)).map(r=>
        <path key={r.id} d={shapes[r.id]} fill={r.color} fillOpacity={r.id===selected?.94:.45} stroke={r.id===selected?'#fff':r.color}
          strokeWidth={r.id===selected?2:1.3} onClick={()=>onSelect(r.id)} className="neuro-hotspot"><title>{r.name}</title></path>)}
    </g>
  </svg>
}

const silhouette='M184 69C173 64 171 53 172 39Q172 14 195 12Q220 10 222 36L221 48Q220 64 208 69L209 81Q216 87 241 93Q259 96 266 119L278 163L288 202L295 222Q299 236 290 240Q281 244 278 226L267 208L250 169L238 139Q232 164 235 181Q245 202 241 230L233 292L229 324L223 386L229 400Q231 408 222 409L205 409Q201 407 203 393L200 327L199 278L196 244L193 278L190 328L186 394Q188 406 183 409L163 409Q155 407 160 399L168 385L165 324L158 293L151 231Q147 208 156 183Q160 160 153 139L140 173L126 207L116 227Q113 241 105 241Q97 241 98 229L106 202L117 162L128 119Q135 96 153 92Q177 87 184 80Z'

const bodyPaths: Record<OrganId|TargetId,string[]> = {
  cerebro:['M178 41q-4-9 3-14 1-8 10-8 5-6 12-2 10-1 12 7 7 4 3 11 3 10-7 12l-6 4-8-3-8 2-7-4Z'],
  corazon:['M194 126q-4-10 3-11 6-1 8 7 5-8 11-4 8 8 1 20l-11 14q-11-7-16-17-2-6 4-9Z'],
  pulmones:['M190 104q-1-8-7-6-15 8-19 32-3 16 0 27 8 1 23-11l4-14Z','M202 104q1-8 7-6 14 8 19 32 3 16 0 27-9 1-23-11l-3-14Z'],
  digestivo:['M198 153q7 8 14 4 12-3 10 8-4 13-17 11-7-5-13 2l-6-4q4-9 9-8Z','M174 185q2-7 10-7h26q9 0 10 8v17q0 9-10 9h-13l-1 8h-5l-2-12h17q6 0 6-6v-14q0-4-4-4h-23q-6 0-6 5v15l-6-2Z','M185 190q9-6 20-1l-4 3q-16 0-15 6 4 5 19 1l-1 4q-15 5-20-2-4-6 5-10Z'],
  musculos:['M138 116q6-16 15-15 6 11-2 23l-11 24-9-3Z','M244 101q9 0 15 17l8 28-8 2-13-27Z','M160 222q13-10 25 1l-6 55-8 15q-8-29-11-71Z','M208 224q12-13 25-4-2 42-11 72l-10-17Z'],
  suprarrenales:['M172 164q1-9 11-8l4 5-8 1-5 4Z','M207 161q4-9 12-5l4 9-9-4Z'],
  vasos:['M193 115l6 1 2 75-5 27-5 22-4 36-4 3 2-45 7-35Z','M198 204l6-2 8 37 4 38-4 2-6-38Z','M197 106q21-11 41-5l12 21-4 1-12-17-33 6Z','M194 109l-32-4-16 22-5-1 18-27 35 4Z'],
  sudor:['M104 211q11-5 14 3-1 14-8 21-8 1-8-8Z','M278 212q11-4 14 4l3 15q-2 10-10 4Z'],
  pupilas:['M182 43q4-5 8 0-4 5-8 0Z','M202 43q4-5 8 0-4 5-8 0Z'],
}
export function BodyDiagram({items,selected,onSelect}:{items:{id:OrganId|TargetId;name:string;color:string}[];selected:string;onSelect:(id:OrganId|TargetId)=>void}){
  const grad=useId()
  return <svg className="neuro-figure neuro-body-svg" viewBox="80 0 236 424" role="img" aria-label="Vista frontal del cuerpo y localización aproximada de los sistemas">
    <defs><linearGradient id={grad}><stop stopColor="#789cba" stopOpacity=".25"/><stop offset=".48" stopColor="#c6dce8" stopOpacity=".38"/><stop offset="1" stopColor="#7789ac" stopOpacity=".18"/></linearGradient></defs>
    <path d={silhouette} fill={`url(#${grad})`} stroke="#92afc4" strokeWidth="1.3"/>
    <g fill="none" stroke="#c0d6e7" opacity=".32" strokeWidth="1">
      <path d="M159 98q17-5 33 3m9 0q17-8 32-3M195 87v67m-38 27q13-18 31-19m17 1q21 5 30 19M163 217q14 4 24 16m19 0q11-12 27-16M166 296q6-8 15-1m31 0q7-7 14-2"/>
      {[111,119,127,135,143].map(y=><path key={y} d={`M161 ${y}q16 12 31 8m8 0q18 4 32-8`}/>)}
    </g>
    {[...items].sort((a,b)=>Number(a.id===selected)-Number(b.id===selected)).map(item=><g key={item.id}
      className="neuro-hotspot" fill={item.color} stroke={item.id===selected?'#effbff':item.color}
      fillOpacity={item.id===selected?.98:.38} strokeWidth={item.id===selected?1.7:.8} onClick={()=>onSelect(item.id)}>
      <title>{item.name}</title>{bodyPaths[item.id].map((d,i)=><path key={i} d={d}/>)}
    </g>)}
  </svg>
}
