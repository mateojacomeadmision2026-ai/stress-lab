import { useEffect, useRef } from 'react'

/** Procedural concept figures for the catalogue. Live models run in their respective laboratories. */
export default function Figure({kind}:{kind:string}) {
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current
    if (!canvas || !window.CanvasRenderingContext2D) return
    const c=canvas.getContext('2d')
    if (!c) return
    const w=640,h=210
    canvas.width=w;canvas.height=h
    function curve(fn:(x:number)=>number,color:string,width:number) {
      if(!c) return
      c.beginPath()
      for(let x=0;x<=w;x+=1.5) {const y=fn(x);if(x===0)c.moveTo(x,y);else c.lineTo(x,y)}
      c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    if(kind==='hha') {
      // Ball-and-stick illustration of a signaling cascade.
      const nodes=[[86,157,9],[159,113,15],[214,145,11],[280,99,22],[339,132,14],[413,89,18],[458,135,12],[533,108,18],[377,35,12],[263,27,13],[186,57,11],[486,45,10],[557,160,8]]
      const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[5,8],[3,9],[9,10],[10,1],[7,11],[11,5],[7,12]]
      for(const [a,b] of edges){c.beginPath();c.moveTo(nodes[a][0],nodes[a][1]);c.lineTo(nodes[b][0],nodes[b][1]);c.lineWidth=4;c.strokeStyle='#b39bf3';c.stroke()}
      for(const [x,y,r] of nodes){
        const g=c.createRadialGradient(x-r*.36,y-r*.45,0,x,y,r)
        g.addColorStop(0,'#faf5ff');g.addColorStop(.32,'#d2bafa');g.addColorStop(.72,'#9272d6');g.addColorStop(1,'#6445a9');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
      }
    } else if(kind==='respiracion'||kind==='herramientas'){
      for(let i=0;i<23;i++){
        c.beginPath()
        for(let j=0;j<=150;j++){
          const a=j/150*Math.PI*2, r=26+i*4.7
          const x=w*.53+Math.cos(a)*r*1.59, y=h*.52+Math.sin(a)*r*.53 + Math.sin(a*2+.14*i)*16
          if(!j)c.moveTo(x,y);else c.lineTo(x,y)
        }
        c.closePath();c.strokeStyle='rgba(21,140,125,'+(.44+.4*Math.sin(i/22*Math.PI))+')';c.lineWidth=1.4;c.stroke()
      }
    } else {
      const wave=(x:number)=> Math.sin(x/18)*Math.exp(-((x-310)**2)/15500)
      for(let i=0;i<16;i++){
        curve(x=>120+i*2.2-(72-i*2.6)*Math.exp(-((x-290-i*4)**2)/9300) +wave(x+i*4)*(32-i*.6) + 6*Math.sin(x/49+i*.11),'rgba(215,112,42,'+(.27+i*.027)+')',1.4)
      }
      curve(x=>120-72*Math.exp(-((x-290)**2)/9300)+32*wave(x)+6*Math.sin(x/49),'#b24e0c',2)
    }
  },[kind])
  return <canvas ref={ref} className="figure-canvas" aria-hidden="true"/>
}
