# 🖐️⚡ Cyber Hand-Gesture 3D Boss Battle (v1.0)

Web Game đối kháng **Mecha Boss 3D** thời gian thực (Real-time) điều khiển hoàn toàn bằng **cử chỉ & chuyển động không gian 2 bàn tay** qua Camera, xử lý AI 100% Client-side với độ trễ cực thấp và giao diện **100% Responsive (0 đơn vị `px`)**.

🌐 **Live Demo (HTTPS):** [https://hand-boss-3d.vercel.app](https://hand-boss-3d.vercel.app)

---

## 1. Tính năng nổi bật (v1.0)

### 🦾 Nhân vật Mecha 3D & Đấu trường Cyber sống động
* **Player — Cyber Mecha Samurai / Valkyrie (`playerRig.js`):** giáp góc cạnh, lõi Arc Reactor, mũ V-Crest, lưỡi kiếm Hologram ở cổ tay, **6 cánh năng lượng holographic** xòe theo tụ lực và **2 Funnel Drones** bay quanh.
* **Boss — Colossal Mecha Overlord (`bossRig.js`):** kích thước ~2.45× người chơi, lò phản ứng Plasma xoay, pháo vai, mũ quỷ 3 mắt, 4 rail-blade, 2 vòng hào quang ngược chiều và **Giáp Năng Lượng Thích Nghi** màu cam.
* **Cyber Arena & Hậu kỳ (`arenaEnvironment.js`, `postProcessing.js`):** `UnrealBloomPass` tối ưu 60 FPS, 260 hạt bụi năng lượng bay lên, 3 vòng ma trận xoay, 6 trụ neon đổi đỏ + tia sét nối trụ khi Boss sang **Phase 2**.

### ⚡ Hệ thống 3 Skill + Cày Boss Mở khóa (`Cyber Armory`)
| Cử chỉ 2 tay | Mặc định | Mở khóa (Cyber Cores / Thành tích) |
| :--- | :--- | :--- |
| **👌 Double Pinch** (Attack) | **Plasma Bolt** (`45` DMG • CD `0.5s`) | **⚡ Thunder Barrage** (3 tia sét liên hoàn • `72` DMG • Hạ Boss 1 lần / `100` Cores) |
| **✊ Double Fist** (Guard / Parry) | **Hex Parry** (Khiên lục giác vàng • phản `130` DMG) | **🛡️ Aegis Nova** (Nổ Nova `200` DMG + hồi `15` HP • 3 Parry / `150` Cores) |
| **🖐 Double Open Palm** (Ultimate) | **Hyper Laser 3 Lõi** (`260` DMG • CD `8.0s`) | **☄️ Meteor Storm** (5 thiên thạch Cyber • `360` DMG • Hạ Boss 2 lần / `250` Cores) |

### 🔥 Bộ tính năng đột phá AI / VR-AR Battle
* **AR Hand Energy Overlay (`handEnergyAR.js`):** lõi năng lượng Iron Man trên lòng bàn tay, tia sét liên kết 2 tay, vòng khiên lục giác vàng khi nắm đấm, và **ấn phép Doctor Strange + quả cầu Plasma** phình to theo khoảng cách 2 tay thật.
* **Vung tay chém gió & Chém đôi đạn Boss (`slashDetector.js`):** bám cả 2 tay theo vận tốc chuẩn hóa → phóng lưỡi đao 3D, **chém nát đạn Boss** (+2 Combo, phản CRIT) hoặc **phá giáp AI** (`180` CRIT DMG).
* **Màn Đọ Chưởng Kamehameha (`beamClashSystem.js`):** tự động kích hoạt ở `≤ 25%` HP Boss với góc quay ngang điện ảnh (`CLASH`), 2 tia Laser đâm sầm vào nhau để bạn xòe 2 tay đẩy ngược Boss.
* **VR-AR Parallax & Né đòn không gian (`spatialTracker.js`):** nghiêng/dịch tay trái–phải → Camera 3D & Mecha lướt né ngang; né đúng nhịp đòn Boss kích hoạt **`SPATIAL DODGE`** (`0` DMG, slow-mo nhẹ).
* **Target Lock-On Reticle & AI Comms (`arReticleHUD.js`, `aiDirector.js`):** vòng ngắm khóa mục tiêu bám tọa độ 3D Boss (`LOCKED`, `SHIELDED • CHÉM!`, `CRIT WINDOW!`), AI Boss **tự học và bật giáp chống đạn** nếu spam bắn cơ bản liên tục, kèm cảnh báo giọng nói Web Speech (tự tắt khi Mute).
* **Trải nghiệm trọn vẹn (`landingIntro.js`, `microTutorial.js`, `audio/`):** Boss chỉ đánh sau khi bật Camera & vào trận, hướng dẫn nhanh 3 thế tay, nhạc nền Cyber Pad + full SFX tổng hợp bằng **Web Audio API**, thẻ tổng kết **Rank S / A / B Hologram** kèm Sao chép thành tích.

---

## 2. Cấu trúc Modular thực tế (1 Tính năng = 1 File)

```text
public/
└── manifest.json               # Cấu hình PWA cài đặt dạng App

src/
├── main.js                     # Khởi chạy & điều phối các module
├── core/
│   ├── gameLoop.js             # Vòng lặp 60 FPS độc lập
│   ├── stateManager.js         # Trạng thái INTRO / TUTORIAL / BATTLE / RESULT
│   ├── combatSystem.js         # Logic chiến đấu, Combo, Parry, Dodge, Phase 2
│   ├── beamClashSystem.js      # Màn Đọ Chưởng Kamehameha cuối trận
│   ├── aiDirector.js           # AI Boss thích nghi & Tactical Comms (Web Speech)
│   └── progressionSystem.js    # Lưu localStorage: Cyber Cores, unlock & trang bị skill
├── vision/
│   ├── cameraFeed.js           # Webcam 480x360 + requestVideoFrameCallback
│   ├── handTracker.js          # MediaPipe HandLandmarker (GPU, 2 tay, đo Latency ms)
│   ├── gestureClassifier.js    # Phân loại 3 thế tay, hold-time ngắn & chargeProgress
│   ├── slashDetector.js        # Phát hiện vung tay chém gió theo tốc độ (2 tay)
│   ├── spatialTracker.js       # Theo dõi vị trí không gian tay cho Parallax / Dodge
│   └── handEnergyAR.js         # VFX AR Iron Man / Doctor Strange trực tiếp trên tay
├── scene3d/
│   ├── arenaSetup.js           # Three.js Scene, Renderer, ánh sáng, ResizeObserver
│   ├── arenaEnvironment.js     # Hạt năng lượng, vòng ma trận, trụ neon Phase 2
│   ├── postProcessing.js       # EffectComposer + UnrealBloomPass tối ưu 60 FPS
│   ├── cameraFX.js             # Dynamic 3rd-Person, Clash, Ultimate, Shake, Hit-stop
│   ├── playerRig.js            # Cyber Mecha Samurai (6 cánh holographic + 2 drones)
│   ├── bossRig.js              # Colossal Mecha Overlord + Adaptive Shield
│   ├── bossAI.js               # Chu kỳ idle -> telegraph (1.5s) -> attack -> recover
│   └── vfxSystem.js            # Đạn, Barrage, Khiên, Laser 3 lõi, Meteor, Slash, Clash
├── audio/
│   ├── audioEngine.js          # Web Audio API AudioContext & Mute
│   ├── ambientSound.js         # Nền Cyber Pad trầm nhẹ
│   └── skillSFX.js             # SFX tổng hợp cho mọi skill, Slash, Clash, Victory
├── ui/
│   ├── landingIntro.js         # Màn chờ 3D + nút Bật Camera & giơ 2 tay vào trận
│   ├── microTutorial.js        # Hướng dẫn nhanh 3 thế tay bằng icon
│   ├── battleHUD.js            # Thanh máu 80%, 3 Radial Cooldown, Combo, Rank S Holo
│   ├── arReticleHUD.js         # Tâm ngắm VR-AR Lock-On & thanh AI Comms
│   └── skillLoadoutPanel.js    # Modal Cyber Armory mở khóa & trang bị skill
└── styles/
    ├── base.css                # Reset & bảng màu Dark Neon
    ├── layout.css              # Portrait 32%/68% • Landscape Cyber Visor HUD (0 px)
    ├── hud.css                 # Pill trạng thái, nút & thanh tiến trình (0 px)
    ├── battle.css              # Battle HUD, Radial Cooldown, Clash, Reticle (0 px)
    └── overlays.css            # Landing Intro & Micro Tutorial (0 px)
```

---

## 3. Cài đặt & Chạy Local

```bash
npm install
npm run dev
```

Build production:
```bash
npx vite build
```

*(Lưu ý: trình duyệt yêu cầu `localhost` hoặc **HTTPS** để cấp quyền Camera.)*
