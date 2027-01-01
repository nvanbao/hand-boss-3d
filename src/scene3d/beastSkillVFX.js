import * as THREE from 'three';

/**
 * Dedicated 3D VFX module for:
 * - Distinct 3-hit evolving Thiên Hồ & Thiên Ưng basic attack combos
 * - Transformed Beast Signature Arts (Ấn I / II / III in Beast Form)
 * - Beast Parry Counters
 * - Multi-beat Cinematic Boss Finisher spectacle & final supernova detonation
 */
export function createBeastSkillVFX({
  shoot,claws,spawnSparks,spawnRing,spawnBolt,drawLightning,drawZenithPillar,
  drawArcSlash,drawCurvedOrb,drawTiltedHalo
}) {
  return {
    /**
     * 3-Stage Evolving Basic Combo VFX for Thiên Hồ & Thiên Ưng.
     */
    spawnBasicCombo(from, to, beast, heavy, chain = 0, onHit) {
      const step = ((chain % 3) + 3) % 3;
      const start = from.clone();
      const end = to.clone();

      if(beast==='flame'){
        shoot(start,end,step+1,.19,()=>{
          spawnSparks(end,0xff9b35,step===2 ? 28 : 16);
          spawnRing(end,0xff5220,step===2 ? 4.6 : 2.6,.3);
          if(step===2) drawZenithPillar(end,0xff9224,.64,9,.4);
          onHit?.();
        });
        return;
      }
      if (beast === 'fox') {
        const cMain=0x46f6ff, cWarm=0xffc864;
        if (step === 0) {
          claws.strike(start, end, heavy, 0, () => {
            spawnSparks(end, 0xffdd7f, heavy ? 22 : 14);
            spawnRing(end, cMain, heavy ? 3.8 : 2.5, 0.3);
            onHit?.();
          });
          return;
        }
        if (step === 1) {
          claws.strike(start, end, false, 1);
          drawArcSlash(start, end, cMain, 0.25, 1.85, 0.3);
          const offsets = [
            new THREE.Vector3(-2.1, 1.15, 0.2),
            new THREE.Vector3(0, 1.85, 0),
            new THREE.Vector3(2.1, 1.15, -0.2)
          ];
          offsets.forEach((off, idx) => {
            drawCurvedOrb(
              start,
              end,
              idx === 1 ? cWarm : cMain,
              off,
              0.27 + idx * 0.03,
              0.22,
              idx === 0
                ? () => {
                    spawnSparks(end, cMain, 20);
                    spawnRing(end, cWarm, 3.8, 0.34);
                    onHit?.();
                  }
                : undefined
            );
          });
          return;
        }
        drawArcSlash(start, end, 0xff5a28, 0.72, 2.35, 0.36);
        drawArcSlash(start, end, cMain, -0.72, 2.35, 0.36);
        claws.strike(start, end, true, 1, () => {
          spawnSparks(end, 0xff7a28, 30);
          spawnSparks(end, cMain, 18);
          drawTiltedHalo(end, cWarm, 5.1, 0.44, 0.32, 0.25);
          spawnRing(end, 0xff5a28, 4.6, 0.36);
          onHit?.();
        });
        for (let i = -2; i <= 2; i += 1) {
          drawCurvedOrb(
            start,
            end,
            i % 2 === 0 ? cWarm : cMain,
            new THREE.Vector3(i * 1.15, 1.65 + (2 - Math.abs(i)) * 0.45, 0),
            0.24 + Math.abs(i) * 0.035,
            0.19
          );
        }
        return;
      }

      // THIÊN ƯNG (HAWK) 3-STAGE COMBO
      const speed = Math.max(25, start.distanceTo(end) / 0.19);
      if (step === 0) {
        // Đòn 1: Lôi Vũ Phi Tiêu (Fast twin razor lightning feather-bolts)
        drawLightning(start, end, 0x7bfaff, 0.09, 0.24, 1);
        for (const s of [-0.75, 0.75]) {
          const fromPt = start.clone().add(new THREE.Vector3(s, 0.45, 0));
          spawnBolt(
            fromPt,
            end,
            s < 0 ? 0x7bfaff : 0xc084fc,
            0.18,
            speed * 1.15,
            true,
            s < 0
              ? () => {
                  spawnRing(end, 0x7bfaff, 3.3, 0.32);
                  spawnSparks(end, 0xc084fc, 16);
                  onHit?.();
                }
              : undefined
          );
        }
        return;
      }
      if (step === 1) {
        // Đòn 2: Phong Lôi Trảm (Sweeping X storm-gale slashes + curved plasma shock)
        drawArcSlash(start, end, 0xc084fc, 0.76, 2.0, 0.32);
        drawArcSlash(start, end, 0x7bfaff, -0.76, 2.0, 0.32);
        drawLightning(start, end, 0xc084fc, 0.11, 0.28, 2);
        drawCurvedOrb(start, end, 0xfef08a, new THREE.Vector3(0, 1.4, 0), 0.24, 0.22, () => {
          spawnSparks(end, 0x7bfaff, 24);
          drawTiltedHalo(end, 0xc084fc, 4.2, 0.38, -0.35, 0.4);
          onHit?.();
        });
        return;
      }
      // Đòn 3 (Finisher): Thiên Phạt Lôi Mâu (3 orbital lightning spears plunging straight down from the sky!)
      const spearOffsets = [-1.45, 0, 1.45];
      spearOffsets.forEach((ox, idx) => {
        const sky = end.clone().add(new THREE.Vector3(ox * 0.75, 9.5 + idx * 1.2, (idx - 1) * 0.4));
        drawLightning(sky, end, idx === 1 ? 0xfef08a : 0x7bfaff, idx === 1 ? 0.16 : 0.11, 0.38, idx + 4);
      });
      drawZenithPillar(end, 0x7bfaff, 0.56, 11.5, 0.46);
      spawnBolt(start, end, 0xfef08a, 0.26, speed * 1.25, true, () => {
        drawTiltedHalo(end, 0xfef08a, 5.6, 0.46, 0.15, -0.3);
        spawnRing(end, 0xc084fc, 5.2, 0.4);
        spawnSparks(end, 0xfef08a, 30);
        onHit?.();
      });
    },

    /**
     * Transformed Exclusive Beast Art VFX (Ấn I / II / III while in Beast Form).
     */
    spawnBeastArtHit(from, to, beast, tier, index, final, mode) {
      const start = from.clone();
      const end = to.clone();
      if(beast==='flame'){
        const black=mode==='blackfire' || mode==='art3';
        drawTiltedHalo(start,black ? 0xb765ff : 0xffac39,tier===3 ? 2.6 : 1.2,.23,.1,index);
        shoot(start,end,mode==='blackfire' ? 1 : tier,.16,()=>{
          spawnSparks(end,0xff7129,final ? 30 : 13);
          if(tier===2) spawnRing(end,0xff7129,3.8,.28);
          if(black) drawTiltedHalo(end,0xc05bff,4.1,.38,.25,index);
          else if(tier===3) drawZenithPillar(end,0xff9125,final ? 1.1 : .45,11,.45);
        },black);
        return;
      }
      if(mode==='hunt'){
        claws.strike(start,end,true,index);
        drawArcSlash(start,end,0xa1ffff,final ? -.84 : .84,2.15,.26);
        drawCurvedOrb(end,start,0x4dffcc,new THREE.Vector3(final ? 2 : -2,1.4,0),.38,.19);
        return;
      }
      if(mode==='dive'){
        const sky=end.clone().add(new THREE.Vector3(0,7,0));
        drawLightning(start,sky,0xb098ff,.11,.32,index);
        for(const s of [-1,1]){
          drawLightning(sky.clone().setX(sky.x+s*1.7),end,0x77ffff,.13,.36,index+s+2);
        }
        if(final) drawZenithPillar(end,0xf4e4ff,.55,8,.38);
        return;
      }
      if (beast === 'fox') {
        const c1 = 0x46f6ff;
        const c2 = 0xff5a7a;
        if (tier === 1) {
          for (let k = 0; k < 2; k += 1) {
            const ang = index * 1.9 + k * Math.PI;
            drawCurvedOrb(
              start,
              end,
              k === 0 ? c1 : c2,
              new THREE.Vector3(Math.cos(ang) * 2.5, 1.5 + Math.sin(ang) * 0.9, Math.sin(ang) * 1.2),
              0.28,
              0.24
            );
          }
          drawTiltedHalo(end, c1, 4.0, 0.36, 0.28, index * 0.7);
        } else if (tier === 2) {
          drawArcSlash(start, end, index % 2 ? 0xffc864 : c1, (index % 2 ? 1 : -1) * 0.65, 2.5, 0.36);
          drawTiltedHalo(end, 0xff6229, final ? 6.6 : 4.5, 0.48, 0.25, index * 0.55);
          if (final) drawZenithPillar(end, 0xff8c3b, final ? 0.95 : 0.62, 13, 0.62);
        } else {
          const ang = index * 1.1;
          const pillarPos = end.clone().add(new THREE.Vector3(Math.cos(ang) * (final ? 0 : 1.7), 0, Math.sin(ang) * (final ? 0 : 1.4)));
          drawZenithPillar(pillarPos, final ? 0xffc864 : index % 2 ? c1 : c2, final ? 1.3 : 0.68, 14.5, 0.68);
          drawTiltedHalo(end, final ? 0xffc864 : c1, final ? 8.0 : 5.4, 0.55, 0.42 * Math.sin(index), index * 0.6);
          drawArcSlash(start, end, 0xffc864, index * 0.8, 2.7, 0.38);
        }
        spawnSparks(end, final ? 0xffc864 : c1, final ? 34 : 18);
        return;
      }

      // THIÊN ƯNG BEAST ARTS
      if (tier === 1) {
        // Lôi Vũ Loạn Tiễn: rapid thunder quills + sky spark
        drawLightning(start, end, 0x7bfaff, 0.11, 0.28, index + 1);
        for (const s of [-1.2, 1.2]) {
          drawCurvedOrb(start, end, 0xc084fc, new THREE.Vector3(s, 1.35, 0), 0.24, 0.18);
        }
        spawnRing(end, 0x7bfaff, 3.6, 0.32);
      } else if (tier === 2) {
        // Cuồng Phong Thiên Nộ: giant storm tornado pillar + chain lightning
        drawZenithPillar(end, 0xc084fc, final ? 1.1 : 0.72, 13.5, 0.54);
        drawTiltedHalo(end, 0x7bfaff, final ? 6.5 : 4.8, 0.48, 0.15, index * 0.9);
        drawLightning(end.clone().add(new THREE.Vector3(Math.sin(index * 2) * 3.2, 9, 0)), end, 0xfef08a, 0.15, 0.35, index + 5);
      } else {
        // Lôi Đế Giáng Thế · Vạn Lôi: orbital thunder spears + blinding plasma zenith pillar
        for (let k = -1; k <= 1; k += 1) {
          const sky = end.clone().add(new THREE.Vector3(k * 2.1, 11, Math.cos(index + k) * 1.4));
          drawLightning(sky, end, k === 0 ? 0xfef08a : 0x7bfaff, final ? 0.18 : 0.13, 0.42, index * 3 + k);
        }
        drawZenithPillar(end, final ? 0xfef08a : 0x7bfaff, final ? 1.35 : 0.78, 15, 0.72);
        drawTiltedHalo(end, final ? 0xfef08a : 0xc084fc, final ? 8.0 : 5.4, 0.58, -0.35, index * 0.8);
      }
      spawnSparks(end, final ? 0xfef08a : 0xc084fc, final ? 36 : 20);
    },

    /**
     * Distinct Beast Parry Counter VFX when perfect-parrying in Beast Form!
     */
    spawnParryCounter(from, to, beast) {
      if(beast==='flame'){
        shoot(from,to,3,.17);
        drawTiltedHalo(from,0xff9824,3.2,.32,.4,0);
      } else if (beast === 'fox') {
        const c1 = 0x46f6ff;
        drawTiltedHalo(from, c1, 4.6, 0.48, 0.2, 0.1);
        for (let i = 0; i < 4; i += 1) {
          const ang = (i / 4) * Math.PI * 2;
          drawCurvedOrb(
            from,
            to,
            i % 2 ? 0xffc864 : c1,
            new THREE.Vector3(Math.cos(ang) * 2.6, 1.4 + Math.sin(ang) * 0.8, 0),
            0.34 + i * 0.04,
            0.22
          );
        }
      } else {
        drawTiltedHalo(from, 0xc084fc, 4.6, 0.48, -0.25, 0.3);
        drawLightning(from, to, 0xfef08a, 0.15, 0.36, 9);
        drawLightning(to.clone().add(new THREE.Vector3(0, 10, 0)), to, 0x7bfaff, 0.16, 0.4, 11);
      }
      spawnSparks(to, 0xfef08a, 28);
    },

    /**
     * Staged Cinematic Boss Finisher Beats (0..3) so viewers enjoy rich multi-layer 3D VFX
     * smoothly during the slow-mo 360-degree camera showcase!
     */
    spawnFinisherBeat(beatIdx, bossCenter, heroId = 'fox') {
      const fox = heroId === 'fox';
      const flame = heroId === 'flame';
      const primary = flame ? 0xff4928 : fox ? 0xffc864 : 0x7bfaff;
      const secondary = flame ? 0xffc845 : fox ? 0x46f6ff : 0xc084fc;
      const accent = flame ? 0xff9a2e : fox ? 0xff5a7a : 0xfef08a;

      if (beatIdx === 0) {
        drawTiltedHalo(bossCenter, primary, 6.4, 0.85, 0.35, 0.25);
        drawTiltedHalo(bossCenter, secondary, 5.2, 0.92, -0.45, -0.3);
        spawnSparks(bossCenter, primary, 32);
        return;
      }
      if (beatIdx === 1) {
        // Ascending elemental spiral pillars orbiting around Boss
        for (let i = 0; i < 3; i += 1) {
          const a = (i / 3) * Math.PI * 2 + 0.4;
          const p = bossCenter.clone().add(new THREE.Vector3(Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4));
          drawZenithPillar(p, i % 2 ? primary : secondary, 0.55, 13.5, 0.9);
          if (!fox) drawLightning(p.clone().add(new THREE.Vector3(0, 10, 0)), bossCenter, primary, 0.14, 0.55, i);
          else drawArcSlash(p, bossCenter, accent, (i - 1) * 0.8, 2.2, 0.52);
        }
        spawnSparks(bossCenter, secondary, 36);
        return;
      }
      if (beatIdx === 2) {
        // Dual celestial cross-slashes + energy ring convergence
        drawTiltedHalo(bossCenter, accent, 7.6, 0.95, 0.62, 0.45);
        drawTiltedHalo(bossCenter, primary, 6.8, 0.9, -0.62, -0.45);
        drawZenithPillar(bossCenter, primary, 0.95, 15, 0.85);
        spawnSparks(bossCenter, accent, 42);
      }
    },

    /**
     * Final Radiant Supernova Detonation at the climax of the Boss Finisher.
     */
    spawnFinisherSupernova(bossCenter, heroId = 'fox') {
      const fox = heroId === 'fox';
      const flame = heroId === 'flame';
      const c1 = flame ? 0xff5522 : fox ? 0xffc864 : 0x7bfaff;
      const c2 = flame ? 0xffcf48 : fox ? 0xff5a7a : 0xc084fc;
      drawZenithPillar(bossCenter, 0xffffff, 1.65, 18, 0.95);
      drawTiltedHalo(bossCenter, c1, 10.5, 1.05, 0.12, 0);
      drawTiltedHalo(bossCenter, c2, 9.2, 0.98, 0.78, 0.55);
      drawTiltedHalo(bossCenter, 0xffffff, 8.4, 0.88, -0.78, -0.55);
      spawnRing(bossCenter, c1, 9.8, 0.78);
      spawnSparks(bossCenter, c1, 46);
      spawnSparks(bossCenter, c2, 36);
    }
  };
}
