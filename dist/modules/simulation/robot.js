// Educational differential drive: centimeters, seconds, radians.
export const ARENA={x:30,z:22};
export const OBSTACLES=[{x:0,z:14,hx:3,hz:1.5},{x:-16,z:-6,hx:2,hz:2},{x:16,z:5,hx:2,hz:2}];
export function validateRobot(raw,parts,fixed,joints,drives){
 if(raw==null)return null;
 const p=id=>parts.find(p=>p.id===id),ch=p(raw.chassis),l=p(raw.left),r=p(raw.right);
 if(ch?.type!=='chassis'||l?.type!=='motor'||r?.type!=='motor'||l===r||![1,-1].includes(raw.leftSign)||![1,-1].includes(raw.rightSign)||!Number.isFinite(raw.track)||raw.track<2||raw.track>100||!Number.isFinite(raw.speed)||raw.speed<1||raw.speed>50)throw Error('Cấu hình xe hai bánh không hợp lệ.');
 const connected=new Set([ch.id]);let changed=true;while(changed){changed=false;for(const e of [...fixed,...joints])if(connected.has(e.a)!==connected.has(e.b)){connected.add(e.a);connected.add(e.b);changed=true;}}
 if(parts.some(p=>!connected.has(p.id)))throw Error('Tất cả linh kiện robot cần thuộc cùng cụm cơ khí.');
 for(const motor of [l,r])if(!drives.some(d=>d.device===motor.id&&joints.some(j=>j.id===d.joint&&p(j.a)?.type==='wheel'&&j.axis==='x')))throw Error('Mỗi Motor cần một khớp bánh xe trục X đã gắn truyền động.');
 return {chassis:ch.id,left:l.id,right:r.id,leftSign:raw.leftSign,rightSign:raw.rightSign,track:raw.track,speed:raw.speed};
}
export function integrateRobot(p,left,right,track,dt){
 const v=(left+right)/2,w=(left-right)/track,a=p.angle+w*dt,mid=p.angle+w*dt/2;
 return {x:p.x+Math.sin(mid)*v*dt,z:p.z+Math.cos(mid)*v*dt,angle:a};
}
export function blocked(p,radius,obstacles=OBSTACLES){
 if(Math.abs(p.x)+radius>=ARENA.x||Math.abs(p.z)+radius>=ARENA.z)return true;
 return obstacles.some(o=>Math.hypot(Math.max(0,Math.abs(p.x-o.x)-o.hx),Math.max(0,Math.abs(p.z-o.z)-o.hz))<radius);
}
export function rayDistance(x,z,dx,dz,obstacles=OBSTACLES){
 const boxes=[...obstacles,{x:-ARENA.x-.5,z:0,hx:.5,hz:ARENA.z+1},{x:ARENA.x+.5,z:0,hx:.5,hz:ARENA.z+1},{x:0,z:-ARENA.z-.5,hx:ARENA.x+1,hz:.5},{x:0,z:ARENA.z+.5,hx:ARENA.x+1,hz:.5}];
 let best=Infinity;
 for(const o of boxes){let lo=0,hi=Infinity;for(const [p,d,c,h] of [[x,dx,o.x,o.hx],[z,dz,o.z,o.hz]]){if(Math.abs(d)<1e-9){if(Math.abs(p-c)>h){lo=Infinity;break;}}else{const a=(c-h-p)/d,b=(c+h-p)/d;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));}}if(lo<=hi&&hi>=0)best=Math.min(best,lo);}
 return best<=400?Math.max(2,best):null;
}

// Oriented rectangular footprint in chassis coordinates; SAT against arena boxes.
export function footprintBlocked(p,f,obstacles=OBSTACLES,arena=ARENA){
 const a=p.angle||0,cs=Math.cos(a),sn=Math.sin(a),x=p.x+cs*f.cx+sn*f.cz,z=p.z-sn*f.cx+cs*f.cz;
 const hx=f.hx,hz=f.hz,ex=Math.abs(cs)*hx+Math.abs(sn)*hz,ez=Math.abs(sn)*hx+Math.abs(cs)*hz;
 if(Math.abs(x)+ex>=arena.x||Math.abs(z)+ez>=arena.z)return true;
 return obstacles.some(o=>{
  const dx=o.x-x,dz=o.z-z,u=dx*cs-dz*sn,v=dx*sn+dz*cs;
  if(o.kind==='cylinder')return Math.hypot(Math.max(0,Math.abs(u)-hx),Math.max(0,Math.abs(v)-hz))<o.hx;
  const b=(o.rotation||0)*Math.PI/180,bc=Math.cos(b),bs=Math.sin(b),rel=b-a,rc=Math.abs(Math.cos(rel)),rs=Math.abs(Math.sin(rel));
  return Math.abs(u)<hx+o.hx*rc+o.hz*rs&&Math.abs(v)<hz+o.hx*rs+o.hz*rc&&Math.abs(dx*bc-dz*bs)<o.hx+hx*rc+hz*rs&&Math.abs(dx*bs+dz*bc)<o.hz+hx*rs+hz*rc;
 });
}
export function forwardClearance(p,f,max=20,obstacles=OBSTACLES,arena=ARENA){
 for(let i=0;i<=Math.floor(max/.2);i++){
  const d=i*.2,q={...p,x:p.x+Math.sin(p.angle)*d,z:p.z+Math.cos(p.angle)*d};
  if(footprintBlocked(q,f,obstacles,arena))return d;
 }
 return max;
}

// Watch actual motion rather than sonar readings; intentional stops reset the timer.
export function stuckTime(previous,dt,l,r,before,after,track){
 if(Math.max(Math.abs(l),Math.abs(r))<.1)return 0;
 const expected=(Math.abs((l+r)/2)+Math.abs((l-r)/track)*track/2)*dt;
 const actual=Math.hypot(after.x-before.x,after.z-before.z)+Math.abs(after.angle-before.angle)*track/2;
 return expected>0&&actual<expected*.1?previous+dt:0;
}

export function defaultArena(){return {width:60,length:44,spawn:{x:0,z:0,angle:0},obstacles:OBSTACLES.map(o=>({...o,kind:'box',height:3,rotation:0}))};}
export function validateArena(raw){
 if(raw===undefined||raw===null)return defaultArena();
 const valid=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 if(!valid(raw.width,20,200)||!valid(raw.length,20,200)||!Array.isArray(raw.obstacles)||raw.obstacles.length>40)throw Error('Sân phải từ 20–200 cm, tối đa 40 vật cản.');
 const s=raw.spawn;if(!s||!valid(s.x,-raw.width/2,raw.width/2)||!valid(s.z,-raw.length/2,raw.length/2)||!valid(s.angle,-360,360))throw Error('Vị trí hoặc hướng xuất phát không hợp lệ.');
 const obstacles=raw.obstacles.map((o,i)=>{
  if(!o||!['box','cylinder'].includes(o.kind)||!valid(o.x,-100,100)||!valid(o.z,-100,100)||!valid(o.hx,.25,50)||!valid(o.hz,.25,50)||!valid(o.height,.5,50)||!valid(o.rotation,-360,360))throw Error('Vật cản '+(i+1)+' không hợp lệ.');
  const hz=o.kind==='cylinder'?o.hx:o.hz,a=o.rotation*Math.PI/180,ex=o.kind==='cylinder'?o.hx:Math.abs(Math.cos(a))*o.hx+Math.abs(Math.sin(a))*hz,ez=o.kind==='cylinder'?o.hx:Math.abs(Math.sin(a))*o.hx+Math.abs(Math.cos(a))*hz;
  if(Math.abs(o.x)+ex>raw.width/2||Math.abs(o.z)+ez>raw.length/2)throw Error('Vật cản '+(i+1)+' vượt biên sân.');
  return {kind:o.kind,x:o.x,z:o.z,hx:o.hx,hz,height:o.height,rotation:o.rotation};
 });
 const track=raw.track??null;
 if(track!==null&&(!valid(track.width,.5,5)||raw.width<40||raw.length<40))throw Error('Sân dò đường cần tối thiểu 40 × 40 cm, vạch rộng 0.5–5 cm.');
 return {width:raw.width,length:raw.length,spawn:{x:s.x,z:s.z,angle:s.angle},obstacles,...(track?{track:{width:track.width}}:{})};
}

export function lineArena(){return {width:100,length:80,spawn:{x:-30,z:0,angle:0},obstacles:[],track:{width:2}};}
export function trackPoints(a){
 if(!a.track)return [];
 const hx=a.width*.3,hz=a.length*.3,r=Math.min(hx,hz)*.45,points=[];
 for(const [x,z,start] of [[hx-r,hz-r,0],[-hx+r,hz-r,90],[-hx+r,-hz+r,180],[hx-r,-hz+r,270]]){
  for(let i=0;i<=12;i++){const t=(start+i*90/12)*Math.PI/180;points.push({x:x+r*Math.cos(t),z:z+r*Math.sin(t)});}
 }
 return points;
}
export function lineAt(a,x,z){
 const points=trackPoints(a);if(!points.length)return 0;
 for(let i=0;i<points.length;i++){const p=points[i],q=points[(i+1)%points.length],dx=q.x-p.x,dz=q.z-p.z,t=Math.max(0,Math.min(1,((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-p.x-t*dx,z-p.z-t*dz)<=a.track.width/2)return 1;}
 return 0;
}
