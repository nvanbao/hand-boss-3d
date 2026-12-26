// World-space circles are shared by the renderer and the collision test.
// 'inner' cuts a safe hole in an expanding ring.
const realms={
  sand:['Hoàng Sa Cuồng Phong','Ra khỏi cát lún, né hai vòi rồng',23],
  frost:['Bạch Dạ','Trượt trên băng · Lướt để phá băng',24],
  oni:['Hồng Liên','Lướt xuyên vòng lửa',30],
  storm:['Thiên Phạt','Rời tâm sét trước khi chớp',32],
  void:['Tinh Vực','Thoát lực hút, tránh tâm đen',28],
  abyss:['Huyết Nguyệt','Lướt xuyên vòng huyết, né cầu đỏ',34]
};
export function createRealmUltimate(){
  let id,wait,age,anchor,locked,beat,freeze,immunity,zones,frame;
  function reset(){
    id=null;
    wait=2.65;
    age=freeze=immunity=0;
    zones=[];
    frame=null;
  }
  reset();
  function zone(x,z,r,kind,live=true,inner=0,charge=1){
    zones.push({x,z,r,kind,live,inner,charge});
  }
  function update(dt,stage,pose,rage,guarding,onHit){
    freeze=Math.max(0,freeze-dt);
    immunity=Math.max(0,immunity-dt);
    if(pose.started) freeze=0;
    if(!id){
      wait-=dt;
      if(wait>0) return null;
      id=stage;
      age=-1.42;
      anchor={x:pose.x,z:pose.z};
      beat=-1;
    }
    age+=dt;
    if(age>=4.65){
      reset();
      wait=rage ? 2.25 : 4.25;
      return null;
    }
    const t=Math.max(0,age), x=anchor.x, z=anchor.z;
    zones=[];
    if(id==='sand'){
      zone(x,z,1.98,'sandpit');
      for(const s of [-1,1]){
        zone(Math.sin(t*1.46+s*.82)*4.31,1.49+s*2.38*Math.cos(t*1.32),1.1,'cyclone');
      }
    } else if(id==='frost'){
      zone(x,z,1.49,'ice');
      for(const s of [-1,1]) zone(x+s*2.86,z+s*1.42,1.21,'ice');
    } else if(id==='oni'){
      for(let i=0;i<2;i++){
        const radius=.76+Math.max(0,t-1.87*i)*3.04;
        if(t>=1.87*i) zone(x,z,radius,'flame',true,Math.max(0,radius-.83));
      }
    } else if(id==='storm'){
      const cycle=Math.floor(t/1.14);
      if(cycle!==beat){
        locked={x:pose.x,z:pose.z};
        beat=cycle;
      }
      const progress=(t%1.14)/.88;
      const firing=progress>=1;
      for(const s of [-1,0,1]){
        zone(locked.x+(cycle%2 ? 0 : s*2.53),locked.z+(cycle%2 ? s*2.53 : 0),
          1.09,'bolt',firing,0,Math.min(progress,1));
      }
    } else if (id==='abyss') {
      for(let i=0;i<2;i++){
        const radius=.76+Math.max(0,t-1.85*i)*2.95;
        if(t>=1.85*i) zone(x,z,radius,'flame',true,Math.max(0,radius-.96));
      }
      for(const s of [-1,1]) zone(s*Math.cos(t*2.1)*2.9,1+s*Math.sin(t*2.1)*2.8,.94,'star');
    } else {
      zone(0,1,1.53,'vortex');
      for(const s of [-1,1]) zone(s*Math.cos(t*1.68)*3,1+s*Math.sin(t*1.68)*3,.92,'star');
    }
    const [name,hint,damage]=realms[id];
    const warning=age<0;
    const label=(warning ? '⚠ ' : '')+name+' · '+(freeze>0 ? 'Đóng băng · Lướt để thoát' : hint);
    frame={id,zones,t,warning,label};
    if(!warning && !pose.invulnerable && immunity<=0) {
      const hit=zones.some(v=>{
        const d=Math.hypot(v.x-pose.x,v.z-pose.z);
        return v.live && d<=v.r && d>=v.inner;
      });
      if(hit){
        immunity=1.02;
        if(id==='frost' && !guarding) freeze=.52;
        onHit(Math.round(damage*(rage ? 1.42 : 1)));
      }
    }
    return frame;
  }
  function terrain(pose){
    if(!frame || frame.warning) return null;
    if(id==='frost') return {ice:true,frozen:freeze>0};
    if(id==='sand' && Math.hypot(pose.x-anchor.x,pose.z-anchor.z)<1.98) return {slow:.47};
    if(id==='void'){
      const dx=-pose.x,dz=1-pose.z;
      const k=1.84/Math.max(.45,Math.hypot(dx,dz));
      return {pullX:dx*k,pullZ:dz*k};
    }
    return null;
  }
  return {update,terrain,reset,get label(){return frame?.label;}};
}
