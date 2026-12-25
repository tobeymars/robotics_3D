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

// Conservative swept footprint clearance along the vehicle's forward direction.
// Separate from the physical sonar: distance from the current body to first blocked pose.
export function forwardClearance(p,radius,max=20){
 const step=.2;
 for(let d=0;d<=max;d+=step){
  const q={x:p.x+Math.sin(p.angle)*d,z:p.z+Math.cos(p.angle)*d};
  if(blocked(q,radius))return d;
 }
 return max;
}
