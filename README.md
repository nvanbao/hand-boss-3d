# 🖐️⚡ Cyber Hand-Gesture 3D Boss Battle (Web -> Mobile App)

Web Game đối kháng Boss 3D thời gian thực (Real-time) điều khiển hoàn toàn bằng cử chỉ 2 bàn tay qua Camera, đạt độ trễ cực thấp (100% Client-side) và thiết kế sẵn kiến trúc để đóng gói thành Mobile App (PWA / Capacitor).

## 1. Quy tắc Kiến trúc Dự án (BẮT BUỘC)

* **1 Feature / Function = 1 File riêng biệt:** Mỗi khi thêm tính năng, hiệu ứng, cử chỉ hoặc logic mới, bắt buộc tạo một file module riêng (ES Modules) để giữ code sạch, dễ đọc và dễ tiếp nối dự án mà không làm phình to file chính.

* **Cấu trúc thư mục chuẩn (Modular Architecture):**

```text
src/
├── main.js                     # Điểm khởi chạy, kết nối các module
├── core/
│   ├── gameLoop.js             # Vòng lặp 60 FPS độc lập
│   └── stateManager.js         # Quản lý trạng thái (INTRO, TUTORIAL, BATTLE, RESULT)
├── vision/
│   ├── cameraFeed.js           # Khởi tạo webcam (480x360 / 640x480)
│   ├── handTracker.js          # MediaPipe HandLandmarker (GPU, 2 tay)
│   └── gestureClassifier.js    # Thuật toán phân loại 3 thế tay chống nhiễu
├── scene3d/
│   ├── arenaSetup.js           # Three.js Scene, Camera, Lighting, Bloom
│   ├── stickmanRig.js          # Model Người que 3D (dễ thay bằng .glb sau này)
│   ├── bossAI.js               # Logic Boss & chu kỳ Telegraph 3D
│   └── combatVFX.js            # Đạn năng lượng, Khiên 3D, Laser, Camera Shake, Hit-stop
├── audio/
│   ├── audioEngine.js          # Khởi tạo Web Audio API & nút Mute
│   ├── ambientSound.js         # Âm thanh nền chờ nhẹ nhàng (Cyber Pad)
│   └── skillSFX.js             # SFX cho Attack, Parry, Ultimate, Boss Telegraph
└── ui/
    ├── landingIntro.js         # Landing Page tương tác ("Giơ 2 tay để vào trận")
    ├── microTutorial.js        # Hướng dẫn nhanh 5 giây bằng Icon cử chỉ
    ├── battleHUD.js            # Thanh máu, Cooldown, viền Camera phản hồi màu
    └── resultCard.js           # Bảng tổng kết xếp hạng S/A/B (Shareable)
```

## 2. Công nghệ & Yêu cầu Real-time

* **Computer Vision (Zero Backend Latency):** `@mediapipe/tasks-vision` (`HandLandmarker`, GPU delegate, `numHands: 2`). Xử lý 100% trên trình duyệt.
* **3D Graphics Engine:** `Three.js` (WebGL) kết hợp hậu kỳ phát sáng (`UnrealBloomPass`) theo phong cách Dark Neon / Cyber Arena.
* **Audio Engine (Siêu nhẹ):** `Web Audio API` tổng hợp âm thanh trực tiếp bằng code (không cần tải file âm thanh nặng, phản hồi tức thì).
* **Build & Mobile Packaging:** Vite + Vanilla JS/TS -> Đóng gói **PWA** (`manifest.json` + Service Worker) hoặc **Capacitor** để xuất file cài đặt Android/iOS.
* **Tối ưu FPS:** Giới hạn Camera ở `480x360` hoặc `640x480`; tách luồng Vision và Render 60 FPS; chuẩn hóa tọa độ theo kích thước lòng bàn tay và dùng hold-time (~120ms–150ms) để chống nhiễu.

## 3. Hệ thống 3 Skill dùng 2 Bàn tay (MVP)

| Skill | Cử chỉ 2 tay | Cơ chế & Hiệu ứng 3D |
| :--- | :--- | :--- |
| **Skill 1: Attack** | **Double Pinch** (2 tay chụm ngón cái & trỏ) | Bắn cầu/tia năng lượng 3D có vệt sáng về phía Boss. Cooldown ngắn (~0.5s). |
| **Skill 2: Guard / Parry** | **Double Fist** (2 tay nắm đấm đưa gần nhau) | Bật khiên lục giác 3D. Đỡ đúng nhịp Boss tấn công sẽ kích hoạt **Parry** (slow-motion ngắn + phản sát thương). |
| **Skill 3: Ultimate** | **Double Open Palm** (2 tay xòe 5 ngón giữ ~0.4s) | Camera zoom lùi, tụ hạt năng lượng và bắn chùm tia Laser 3D sát thương lớn. Cooldown dài (~8–10s). |

## 4. Tính năng Thu hút Người dùng (Đã duyệt)

1. **Landing Page Intro Tương tác (`landingIntro.js`):**
   * Hiển thị trực tiếp Sàn đấu 3D có Boss đang thở/gầm nhẹ làm nền mờ.
   * Nút **"BẬT CAMERA & CHIẾN"** phong cách Neon. Sau khi cấp quyền camera, người chơi chỉ cần **giơ 2 bàn tay lên** để hệ thống tự động zoom camera vào trận đấu.
2. **Hệ thống Âm thanh Siêu nhẹ (`audio/`):**
   * *Nền chờ (Idle Ambient):* Âm thanh điện tử trầm nhẹ nhàng khi ở màn hình chờ hoặc lúc chưa tung chiêu.
   * *SFX Chiến đấu:* Tiếng "Pew/Zap" (Attack), tiếng kim loại "Keng!" vang (Parry chuẩn), tiếng tụ năng lượng + nổ trầm (Ultimate), và tiếng cảnh báo nhịp trước khi Boss ra đòn (Telegraph). Có nút Mute ở góc.
3. **Hướng dẫn trực quan 5 giây (`microTutorial.js`):**
   * Hiện 3 icon bàn tay nhỏ (Chụm / Nắm / Xòe) trước khi Boss đánh phát đầu tiên. Người chơi làm thử đúng thế nào thì icon sáng xanh lên -> Vào trận ngay không cần đọc chữ.
4. **Bảng tổng kết Khoe thành tích (`resultCard.js`):**
   * Chấm điểm xếp hạng **S / A / B** dựa trên: *Thời gian hạ Boss*, *Số lần Parry chuẩn*, *Độ chính xác cử chỉ*. Thiết kế khung dọc đẹp mắt để dễ chụp màn hình / quay clip chia sẻ.

## 5. Tiêu chuẩn UI/UX & Responsive 100% (KHÔNG DÙNG `px`)

* **Quy tắc CSS bắt buộc:** Tuyệt đối không dùng `px` cố định cho bố cục và kích thước. Sử dụng 100% đơn vị tương đối: `%`, `dvw`, `dvh`, `vmin`, `rem`, và `clamp()`.
* **Adaptive Layout:**
  * **Mobile (Dọc - Portrait):** Nửa trên (`32%`) hiển thị Camera lật gương + khung xương tay phát sáng; Nửa dưới (`68%`) hiển thị Sàn đấu 3D.
  * **Desktop / Tablet (Ngang - Landscape):** Sàn đấu 3D chiếm `100%`; Camera hiển thị dạng HUD kính mờ nổi ở góc (`25%–30%` chiều rộng).
* **Game Juice:** Camera Shake 3D, Hit-stop (khựng khung hình 40–60ms khi trúng đòn), Floating Damage 3D, và viền Camera đổi màu theo Skill đang kích hoạt.

## 6. Lộ trình Triển khai (Milestones)

1. **Milestone 1 (Core & Vision):** Dựng khung Responsive (`dvh`/`%`) + các module `vision/` nhận diện mượt 3 thế tay.
2. **Milestone 2 (3D Battle):** Dựng các module `scene3d/` (Sàn đấu, Người que 3D, Boss AI, Combat VFX).
3. **Milestone 3 (UX & Audio):** Tích hợp `landingIntro.js`, `microTutorial.js`, hệ thống `audio/`, và `resultCard.js`.
4. **Milestone 4 (Deploy & App):** Tối ưu hiệu năng Mobile, cấu hình PWA / Capacitor và Deploy (HTTPS).