import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Hậu kỳ phát sáng UnrealBloomPass ở mức nhẹ để giữ 60 FPS
 * và làm nổi bật viền neon + hiệu ứng kỹ năng.
 */
export function createPostProcessing(renderer, scene, camera, width, height) {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(Math.max(width, 1), Math.max(height, 1)),
    0.55,
    0.38,
    0.82
  );
  composer.addPass(bloomPass);
  const output = new OutputPass();
  composer.addPass(output);

  return {
    reduceQuality() {
      composer.setPixelRatio(1);
      bloomPass.strength = 0.32;
    },
    resize(w, h) {
      const safeW = Math.max(w, 1);
      const safeH = Math.max(h, 1);
      composer.setSize(safeW, safeH);
      bloomPass.resolution.set(safeW, safeH);
    },
    render() {
      composer.render();
    },
    dispose() {
      bloomPass.dispose();
      output.dispose();
      composer.dispose();
    }
  };
}
