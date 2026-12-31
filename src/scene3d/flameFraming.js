// Model-space heights and target pivots for the two different silhouettes.
// Leave the lower portion of the portrait view clear for the selection panel.
export function flameFraming(model, aspect, action) {
  const avatar=model.userData.spirit==='flame';
  if (!avatar && model.userData.hero!=='flame') return null;
  const portrait=aspect<=1;
  const yaw=model.rotation.y;
  // The rear plumes project above the crown when rotated towards the camera.
  const clearance=avatar ? .73*Math.sin(yaw)**2 + .61*(1-Math.cos(yaw)) : 0;
  const rest=avatar
    ? Math.max(portrait ? 9.85 : 6.41, (portrait ? 7.35 : 12.89)/aspect) + clearance
    : Math.max(portrait ? 6.15 : 4.08, (portrait ? 4.24 : 7.62)/aspect);
  const swing=Math.max(avatar ? 7.86 : 7.15,(avatar ? 14.45 : 10.5)/aspect)*(portrait ? .74 : 1);
  return {
    height:rest + Math.max(0,swing-rest)*action,
    // Allow extra headroom when the archer draws the upper limb back.
    center:avatar ? 2.43+.12*action : 1.48+.31*action,
    centerX:portrait ? .5 : avatar ? .705-.002*action : .731,
    lens:avatar ? 1.93 : 1.36
  };
}
