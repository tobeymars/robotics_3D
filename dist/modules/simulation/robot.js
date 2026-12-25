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
export function footprintBlocked(p,f,obstacles=OBSTACLES){
 const a=p.angle||0,cs=Math.cos(a),sn=Math.sin(a),x=p.x+cs*f.cx+sn*f.cz,z=p.z-sn*f.cx+cs*f.cz;
 const hx=f.hx,hz=f.hz,ex=Math.abs(cs)*hx+Math.abs(sn)*hz,ez=Math.abs(sn)*hx+Math.abs(cs)*hz;
 if(Math.abs(x)+ex>=ARENA.x||Math.abs(z)+ez>=ARENA.z)return true;
 return obstacles.some(o=>{
  const dx=o.x-x,dz=o.z-z;
  return Math.abs(dx)<ex+o.hx&&Math.abs(dz)<ez+o.hz&&Math.abs(dx*cs-dz*sn)<hx+o.hx*Math.abs(cs)+o.hz*Math.abs(sn)&&Math.abs(dx*sn+dz*cs)<hz+o.hx*Math.abs(sn)+o.hz*Math.abs(cs);
 });
}
export function forwardClearance(p,f,max=20){
 for(let i=0;i<=Math.floor(max/.2);i++){
  const d=i*.2,q={...p,x:p.x+Math.sin(p.angle)*d,z:p.z+Math.cos(p.angle)*d};
  if(footprintBlocked(q,f))return d;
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
