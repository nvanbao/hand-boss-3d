import * as THREE from 'three';

// Three reusable slots cover the largest pattern (meteor shower).
export function createDangerZones(scene) {
  const group = new THREE.Group();
  group.name = 'boss-warnings';
  group.visible = false;
  scene.add(group);
  const circle = new THREE.CircleGeometry(1,40);
  const strip = new THREE.PlaneGeometry();
  const edges = [new THREE.EdgesGeometry(strip),new THREE.EdgesGeometry(circle)];
  const stone = new THREE.IcosahedronGeometry(.46);
  const tint={shards:0x74ebff,glacier:0x76caff,upheaval:0xe98a2c,fault:0xb97033,
    inferno:0xff4816,tempest:0xbb8dff,eclipse:0xffc65d};
  const beam = new THREE.BoxGeometry();
  const fill = new THREE.MeshBasicMaterial({color:0xff2845,transparent:true,depthWrite:false});
  const line = new THREE.LineBasicMaterial({color:0xff9678});
  const strike = new THREE.MeshBasicMaterial({color:0xff602d,transparent:true,opacity:.76,depthWrite:false});
  const slots = Array.from({length:3}, () => {
    const mark = new THREE.Mesh(circle,fill);
    mark.rotation.x = -Math.PI/2;
    const border = new THREE.LineSegments(edges[1],line);
    mark.add(border);
    const effect = new THREE.Mesh(stone,strike);
    group.add(mark,effect);
    return { mark,border,effect };
  });
  let attack = null;
  let flight = 0;
  let fade = 0;

  function clear() {
    attack = null;
    group.visible = false;
  }

  function warn(skill) {
    attack = skill;
    flight = fade = 0;
    fill.opacity = .21;
    strike.opacity = .76;
    strike.color.setHex(tint[skill.id] ?? 0xff602d);
    line.color.setHex(0xff9678);
    group.visible = true;
    slots.forEach(({mark,border,effect},i) => {
      const zone = skill.zones[i];
      mark.visible = !!zone;
      effect.visible = false;
      if (!zone) return;
      mark.geometry = zone.radius ? circle : strip;
      border.geometry = edges[zone.radius ? 1 : 0];
      mark.position.set(zone.x,.035+i*.003,zone.z);
      mark.scale.set(zone.radius || zone.width,zone.radius || zone.depth,1);
      effect.geometry = zone.radius && skill.id!=='tempest' ? stone : beam;
      effect.position.set(zone.x,6,zone.z);
      effect.scale.setScalar(1);
    });
  }

  return {
    clear, warn,
    charge(p) {
      fill.opacity = .2+.19*p+.055*Math.sin(p*p*24);
    },
    launch() {
      line.color.setHex(0xffcb77);
      flight = attack.flight;
    },
    impact() {
      flight = 0;
      fade = .24;
    },
    update(dt) {
      if (!attack || (!flight && !fade)) return;
      if (fade) {
        fade = Math.max(0,fade-dt);
        if (!fade) return clear();
        strike.opacity = .7*fade/.24;
        fill.opacity = .5*fade/.24;
      }
      flight = Math.max(0,flight-dt);
      const t = 1-flight/attack.flight;
      if (attack.id === 'bolt') return;
      for (let i=0; i<attack.zones.length; i++) {
        const zone = attack.zones[i];
        const {effect} = slots[i];
        effect.visible = true;
        if(attack.id==='tempest'){
          effect.scale.set(.31,9*t,.31);
          effect.position.y=9-4.5*t;
        } else if (zone.radius) {
          effect.scale.setScalar(.53+zone.radius*t*1.17);
          effect.position.y = .24+6*(1-t*t);
          effect.rotation.x += dt*6;
        } else {
          const vertical = zone.depth > zone.width;
          const height = vertical ? .35 : 1.05;
          effect.position.y = vertical ? .22+3*(1-t) : .5*t;
          effect.scale.set(zone.width*t,height*t,zone.depth*t);
        }
      }
    }
  };
}
