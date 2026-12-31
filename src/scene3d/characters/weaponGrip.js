// The grip axis is local Y. Keep four separate curled fingers outside the
// shaft and close the thumb over the index finger on the opposite side.
export function weaponGrip(b,side,fire=false){
  const leather=fire ? 0x711319 : 0x211929;
  const knuckle=fire ? 0xd33912 : 0x807188;
  const rim=fire ? 0xff9334 : 0xd9ad80;
  const size=fire ? 1.23 : 1;
  function cord(points,widths,color,heat=0){
    b.tube(points.map(([x,y,z])=>[x*side*size,y*size,z*size]),
      widths.map(r=>r*size),{radialSegs:7,tubularSegs:11,colorFn:()=>color,energyFn:()=>heat});
  }
  b.orb(side*.026*size,0,-.096*size,.126*size,.153*size,.084*size,leather,0,12,8);
  for(let i=0;i<4;i++){
    const y=.104-.069*i, w=1-.045*i;
    cord([[.065,y,-.116],[.112*w,y,-.042],[.106*w,y,.058],
      [.039,y-.007,.104],[-.046,y-.012,.085],[-.067,y-.016,.041]],
      [.042,.041,.037,.034,.03,.018],knuckle,.035);
    cord([[.104*w,y+.014,.073],[.067,y+.012,.118],[.003,y+.006,.127]],
      [.005,.009,.003],rim,fire ? .34 : .05);
  }
  cord([[-.045,.028,-.105],[-.11,.092,-.052],[-.125,.11,.039],
    [-.08,.071,.126],[.006,.037,.137]],[.061,.062,.052,.045,.022],knuckle,.06);
}

export function cuppedHand(b){
  const skin=0xda3718;
  b.orb(0,-.114,0,.174,.187,.085,0x971c0f,.02,14,9);
  const digit=(points,widths)=>b.tube(points,widths,{
    radialSegs:8,tubularSegs:12,colorFn:()=>skin,energyFn:t=>.03+.25*t**4
  });
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.083, end=[.488,.529,.491,.411][i];
    digit([[x,-.182,.008],[x*1.16,-.289,.014],
      [x*1.5,-end+.06,.061],[x*1.53,-end,.143],[x*1.4,-end+.013,.192]],
      [.051,.045,.035,.028,.011]);
  }
  digit([[-.083,-.044,.024],[-.173,-.098,.072],[-.231,-.201,.135],
    [-.219,-.256,.19]], [.069,.057,.041,.014]);
}
