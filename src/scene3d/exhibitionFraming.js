// Bounds in rig space, before rage/transform scaling. Allow for wing tips,
// the descending sword and the depth of the dragon's snout when it turns.
const dimensions={
  fox:  [5.66,5.92,1.88],
  hawk: [4.08,3.93,1.38],
  flame:[7.6,7.8,2.15],
  sand: [8.16,8.2,1.88],
  frost:[9.35,10.5,2.77],
  oni:  [7.8,9.36,1.94],
  storm:[8.36,8.4,2.05],
  void: [8.08,8.18,2.18],
  abyss:[11.6,15.2,2.65],
  skyFox: [9.8,10.9,2.96],
  thunderHawk:[11.95,13.2,3.66],
  flameQilin:[12.2,14.2,3.55]
};

export function exhibitionFrame(model,close,aspect,verticalMargin=1){
  const {spirit,dragon,hero,boss}=model.userData;
  if(close){
    const height=dragon ? Math.max(2.82,2.47/aspect) :
      spirit ? Math.max(2.83,2.36/aspect) :
      hero ? Math.max(1.31,1.08/aspect) : Math.max(2.04,1.8/aspect);
    return {height};
  }
  const key=spirit ? (spirit==='flame' ? 'flameQilin' : spirit==='fox' ? 'skyFox' : 'thunderHawk') : boss || hero;
  const [height,width,center]=dimensions[key] || dimensions.fox;
  const side=dragon ? Math.sin(model.rotation.y)**2*1.6 : 0;
  return {height:Math.max((height+side)*verticalMargin,width/aspect),center};
}
