// Axis Y is the handle. Fingers curl around the shaft from the back of
// the hand. A continuous palm and wrist cuff support the knuckle plates.
export function weaponGrip(b,side,fire=false){
  const glove=fire ? 0x701222 : 0x211627;
  const plate=fire ? 0xc43511 : 0x81455b;
  const trim=fire ? 0xff9328 : 0xffce8a;
  const size=fire ? 1.18 : 1;
  function form(points,widths,color,heat=0,steps=9){
    b.tube(points.map(([x,y,z])=>[x*side*size,y*size,z*size]),
      widths.map(r=>r*size),{radialSegs:7,tubularSegs:steps,colorFn:()=>color,energyFn:()=>heat});
  }
  b.orb(side*.021*size,0,-.106*size,.121*size,.15*size,.091*size,glove,.03,14,9);
  form([[0,0,-.223],[0,0,-.15],[.035,0,-.073]],[.084,.107,.112],glove);
  // Back plate, flared toward the knuckles.
  b.patch(9,7,(u,v)=>{
    const a=(u-.5)*2.16;
    return [side*size*(.018+(.114+.02*v)*Math.cos(a)),
      size*(.149+.018*v)*Math.sin(a),size*(-.169+.203*v-.042*Math.abs(a))];
  },plate,-1);
  for(let i=0;i<4;i++){
    const y=.105-.07*i, k=1-.047*i;
    form([[.077,y,-.103],[.119*k,y,-.025],[.102*k,y,.065],
      [.031,y-.006,.105],[-.051,y-.008,.078],[-.072,y-.01,.012]],
      [.043,.042,.038,.036,.03,.02],glove);
    form([[.116*k,y,-.027],[.121*k,y,.032],[.085*k,y,.088]],
      [.039,.041,.03],plate,.14,6);
    form([[.075*k,y,.102],[.033,y,.121],[-.013,y,.112]],
      [.025,.029,.021],plate,.17,6);
    form([[.123*k,y+.019,.061],[.095*k,y+.018,.095],[.074*k,y+.014,.104]],
      [.004,.008,.003],trim,.14,4);
  }
  // Opposing thumb locks across the first two curled fingers.
  form([[-.037,.036,-.137],[-.097,.082,-.069],[-.121,.092,.02],
    [-.094,.071,.112],[-.02,.033,.135]],[.076,.073,.059,.048,.032],glove);
  form([[-.133,.092,.016],[-.115,.077,.094],[-.072,.051,.135],[-.023,.033,.146]],
    [.041,.046,.039,.021],plate,.08);
}
