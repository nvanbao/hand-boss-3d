import * as THREE from 'three';

export function approach(value, target, rate, dt) {
  if (value === target) return target;
  return THREE.MathUtils.damp(value, target, rate, dt);
}

// Rotate the linked thigh and shin, then solve the pelvis height from their
// vertical projections. Counter-rotate the foot to keep the sole flat.
export function poseLegs(legs, sole, spread, bend, weight, dt, strideX = 0, strideZ = 0, lift = 0) {
  let height = 0;
  for (const leg of legs) {
    const {hip,knee,foot,side} = leg;
    const angle = approach(knee.rotation.x, bend + side * weight, 12, dt);
    const stance = approach(hip.rotation.z, side * (spread + strideX), 16, dt);
    const stride = -angle*.5 + side*(.153 + strideZ);
    hip.rotation.set(stride,0,stance,'ZXY');
    knee.rotation.x = angle;
    foot.quaternion.copy(hip.quaternion).multiply(knee.quaternion).invert();
    foot.rotateY(side*.18);
    hip.position.y = sole + Math.max(0,side*lift) - Math.cos(stance) * (
      knee.position.y*Math.cos(stride) + foot.position.y*Math.cos(stride+angle)
    );
    height += hip.position.y;
  }
  return height/2;
}

export function addFooting(root, radius, color) {
  const disc = new THREE.Mesh(
    new THREE.RingGeometry(radius*.97, radius, 48),
    new THREE.MeshBasicMaterial({color,transparent:true,opacity:.58,depthWrite:false})
  );
  disc.rotation.x = -Math.PI/2;
  disc.position.y = .009;
  root.add(disc);
  const contact = new THREE.PlaneGeometry(radius*1.21,radius*1.21);
  const material = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:`
      varying vec2 local;
      void main(){
        local=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 local;
      void main(){
        float r=dot(local,local);
        gl_FragColor=vec4(.007,.012,.032,.66*exp(-r*4.)*(1.-smoothstep(.61,1.,r)));
      }`
  });
  for (const side of [-1,1]) {
    const shadow = new THREE.Mesh(contact,material);
    shadow.name = 'foot-shadow';
    shadow.position.set(side*radius*.44,.006,-side*.12);
    shadow.rotation.x = -Math.PI/2;
    shadow.scale.y = 1.24;
    root.add(shadow);
  }
  // A soft, elongated contact shadow without a shadow map or extra lights.
  const cast = new THREE.Mesh(new THREE.PlaneGeometry(1.58,3.36), new THREE.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 vUv;
      void main() {
        float radius = length((vUv-.5)*2.);
        gl_FragColor=vec4(.035,.013,.028,.45*(1.-smoothstep(.08,1.,radius)));
      }`
  }));
  cast.name = 'cast-shadow';
  cast.rotation.order = 'YXZ';
  cast.rotation.x = -Math.PI/2;
  cast.onBeforeRender = () => {
    const flying = root.userData.dragon;
    const angle = .34-root.rotation.y;
    cast.scale.set(flying ? 2.35 : 1, flying ? 1.21 : 1, 1);
    cast.rotation.y = angle;
    cast.position.set(Math.sin(angle)*1.22,.003,Math.cos(angle)*1.22);
    if (flying) cast.position.set(0,.003,0);
    cast.updateMatrixWorld();
  };
  root.add(cast);
  return disc;
}
