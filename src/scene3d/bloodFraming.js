// When the wings turn towards the lens they project above the crown.
// Give the opening animation extra clearance while the boss rises.
export function bloodFraming(model,aspect,action){
  if(model.userData.boss!=='abyss') return null;
  const portrait=aspect<=1;
  const {rage=0, rise=0}=model.userData;
  const turn=(1-Math.cos(model.rotation.y))*.5;
  const height=Math.max(
    (portrait ? 9.64 : 6.07)+turn*1.12+rage*1.24+rise*.94,
    (portrait ? 6.57 : 11.37)*(1+.096*rage+.142*rise)/aspect
  );
  return {
    height:height+.62*action,
    // The outermost feathers lift further in the vertex shader during rage.
    center:2.14+.56*rage+.41*rise,
    centerX:portrait ? .5 : .695,
    lens:1.94
  };
}
