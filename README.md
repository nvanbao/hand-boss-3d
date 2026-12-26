# 🖐️⚡ Cyber Hand-Gesture 3D Boss Battle (Web -> Mobile App)

Game 3D đấu Boss bằng hai tay qua camera, bàn phím hoặc cảm ứng. Trò chơi chạy trực tiếp trên thiết bị và hỗ trợ PWA cùng Capacitor.

## Vào trận

**Hai tay** dùng camera lật gương. Giữ mỗi tay ở một nửa khung hình theo nhãn. Cần đủ hai tay để khóa tâm lúc bắt đầu. Nếu camera mất dấu một tay trong trận, tay còn lại vẫn điều khiển theo vai đã chọn. Đưa tay bị mất dấu trở lại đúng nửa khung hình.

* Giữ mỗi tay ở một nửa khung hình. Để tay yên khoảng 0,2 giây để khóa tâm tại lòng bàn tay. Vòng xanh là tâm cố định, chấm nhỏ chỉ vị trí tay hiện tại. Tay trái giơ chữ V rồi dịch theo tám hướng. Nâng để tiến, hạ để lùi. Khép ngón để dừng. Tâm giữ nguyên kể cả khi mất dấu tay. Để đổi tâm, chọn **Cài đặt → Đặt lại tâm** rồi đưa tay về vị trí thoải mái.
* Hất nhanh chữ V từ tâm để lướt theo hướng đang hất. Trở về tâm trước lần tiếp theo. Thời gian miễn sát thương là 0,25 giây, hồi chiêu 1,6 giây.
* Tay phải chơi kéo–búa–bao. ✌ Kéo để đánh, ✊ Búa để đỡ, 🖐 Bao để tung chiêu hoặc đọ chưởng. Vung nhanh chữ V của tay chiến đấu để ra đòn mạnh. Có thể di chuyển và đánh cùng lúc.

**Phím / cảm ứng** vào trận ngay, không mở camera hoặc tải mô hình. Dùng WASD, phím mũi tên hoặc cần ảo để đi. Shift để lướt, J để đánh, K để đỡ, L để tung chiêu và Space để ra đòn mạnh. Khi đọ chưởng, giữ L hoặc nút Ult.

**⚙ Cài đặt** cho phép đảo vai hai tay, chọn bố cục thuận trái hoặc thuận phải và gán phím riêng. Chọn thao tác rồi nhấn phím mới. Nếu phím đã dùng, hai thao tác sẽ hoán đổi. Cài đặt được lưu trên trình duyệt khi bộ nhớ cho phép. Mở Cài đặt trong trận để tạm dừng hoặc rời trận và đổi chế độ.

### Ba thế ấn linh thú

Mỗi tay ở một bên camera. Giữ **cùng một thế ấn bằng cả hai tay trong 0,26 giây** để ra chiêu trực tiếp. Gập các ngón còn lại, hướng ngón đang giơ lên trên. Thả ấn trước khi dùng lại. Có thể bấm trực tiếp biểu tượng trên thanh nộ hoặc dùng phím trong chế độ bàn phím.

| Nộ | Hai tay cùng giơ | Phím | Bạch Hồ | Lôi Ưng |
| --- | --- | --- | --- | --- |
| I | Trỏ | 1 | Song Trảo · 2 nhát chém | Xuyên Vân · 1 phát nỏ |
| II | Trỏ và út | 2 | Hồ Hỏa · 3 đợt lửa | Lôi Vũ · 5 tia sét |
| III | Trỏ, giữa và áp út | 3 | Thiên Hồ · hồ ly bảy đuôi, 8 đòn | Thiên Ưng · chim sét, 9 đòn |

Mỗi nấc tốn 100 nộ. Dùng chiêu I khi thanh đầy sẽ còn 200 nộ. Nấc II và III phá giáp, nấc III hồi tối đa 25 HP và giảm 55% sát thương nhận vào trong lúc biến hình. Bạn vẫn điều hướng và lướt được. Dạng linh thú tồn tại tối đa 120 giây. Sau 8 giây mở đầu, giữ Kéo hoặc J để đánh thường. Thiên Hồ luân phiên vung vuốt, Thiên Ưng phóng sét từ hai cánh. Trên điện thoại, máy quay lùi và nâng góc nhìn để lộ mục tiêu cùng vùng nguy hiểm. Khi hoàn nguyên, góc nhìn cũ tự khôi phục. Để xem linh thú, bấm **✦ Thiên Hồ** hoặc **✦ Thiên Ưng** trên màn chọn nhân vật rồi kéo xoay.

### Diễn võ

Nhấn **Diễn võ** ở góc trên bên phải màn chọn nhân vật hoặc đồ giám. Dùng hai mũi tên để xem hai chiến binh, hai linh thú và năm boss ở trạng thái cuồng nộ. Bạn có thể xem cả những boss chưa mở khóa.

* Kéo để xoay, chọn **Cận cảnh** để xem khuôn mặt và hoa văn. Chọn **Toàn thân** để trở lại góc rộng.
* Nhấn nút mang tên chiêu để phát lại. Khi bật **Giảm rung và chớp sáng**, bạn chủ động bấm nút để bắt đầu.
* Chọn **Quay lại** hoặc nhấn **Esc** để trở về nhân vật và màn đã chọn. Diễn võ không cần camera, không tiêu hao nộ và không thay đổi tiến độ săn boss.

Ngay tại màn chọn nhân vật, **Thử kiếm** và **Thử nỏ** biểu diễn ba đòn liên tiếp. Sau khi hóa linh thú, dùng **Thử combo** để xem cách linh thú tấn công và **Hoàn nguyên** để trở lại.

### Hành trình săn Boss

Dùng hai mũi tên dưới mô hình để chọn nhân vật. **Xem Boss** mở đồ giám cả năm màn, kể cả các màn chưa mở khóa. Chọn biểu tượng hoặc dùng mũi tên, kéo để xoay, bấm **Biến hình** để xem trạng thái cuồng nộ. **Quay lại** giữ nguyên màn đang chọn. Nút chọn màn chỉ hoạt động khi đã mở khóa.

* **Bạch Hồ · 200 HP** dùng kiếm. Giữ Kéo hoặc J để tự áp sát, chém thuận, chém ngược rồi bổ xuống. Nhát thứ ba tăng 43% sát thương. Đối thủ thoát khỏi tầm kiếm trước lúc chạm sẽ né được đòn. Tự điều hướng hoặc lướt để ngắt áp sát. Hồ Ảnh gây 44 sát thương khi lướt trong tầm.
* **Lôi Ưng · 125 HP** bắn nỏ từ xa. Mỗi ba phát trúng đích, Lôi Kích gọi sét gây thêm 54 sát thương và hồi tối đa 6 HP.

Đi theo mũi tên để tiếp cận mục tiêu gần nhất. Cả hai nhân vật có thể tung tuyệt chiêu từ xa. Vòng xanh lá báo đã vào tầm chém và Hồ Ảnh. Mỗi đợt có hai hoặc ba quái gồm bọ giáp, dơi lửa và hộ vệ. Quái đuổi theo và bắn vào vùng đỏ đã đánh dấu. Có thể di chuyển tới vòng vàng bao quanh sân săn (bán kính 6,3 m). Khi Boss xuất hiện, vùng phía sau Boss được giới hạn để tránh đi xuyên qua nhân vật.

Sau mỗi đợt, đến gần vật phẩm để nhặt sớm hoặc chờ tối đa 2 giây để vật phẩm tự bay về. Thanh vàng báo tiến độ thu vật phẩm. Nhặt món cuối để gọi Boss.

| Màn | Số đợt | Boss | Cách đối phó |
| --- | --- | --- | --- |
| Cồn Tro | 3 | Thạch Vương | Quan sát đôi búa đá, tiến hoặc lùi để tránh hai dải nứt. |
| Cầu Băng | 4 | Băng Long | Quan sát nhịp đập cánh và hàm rồng, lách giữa các cột băng. |
| Thành Đỏ | 5 | Dạ Xoa | Né chéo và giữ bao khi đọ chưởng. |
| Lôi Đài | 5 | Lôi Thần | Né ngang khỏi dải sét, canh khe giữa các cột. |
| Hư Không | 6 | Hư Vô Đế | Rời vùng thiên thạch và giữ lướt để né thập tự. |

**Nanh chiến** tăng 12% sát thương lên Boss. **Khiên ngọc** hấp thụ 18 sát thương từ Boss. **Sinh khí** hồi 25 HP, phần dư chuyển thành giáp. Đợt 4 và 5 cho thêm Nanh chiến và Khiên ngọc. Chỉ số cộng dồn trong màn hiện tại và đặt lại khi chơi lại hoặc sang màn khác.

Thắng để mở khóa và lưu màn kế tiếp trên trình duyệt. **Đấu nhanh** vào thẳng trận Dạ Xoa, tiến độ hành trình giữ nguyên.

### Ngũ cảnh

Gió cuốn cát ở Cồn Tro, tuyết rơi trên Cầu Băng, dung nham chảy quanh Thành Đỏ. Lôi Đài có mưa và sấm sét. Hư Không có nhật thực và tinh tú xoay quanh sân. Các hiệu ứng thời tiết chỉ tạo bối cảnh. Vùng đánh dấu đỏ trên sân báo nơi sắp nhận sát thương. Vạch trên thanh máu Boss đánh dấu lúc chuyển sang cuồng nộ ở mức 35%. Lúc này giáp Boss phát sáng và mở thêm chi tiết riêng. Sát thương tăng 42%, thời gian nghỉ giữa hai chiêu giảm từ 0,96 xuống 0,48 giây. Boss hoàn tất đòn đang báo trước khi mở chuỗi mới.

| Boss | HP | Chiêu mở đầu khi cuồng nộ |
| --- | --- | --- |
| Thạch Vương | 1.650 | Sơn băng |
| Băng Long | 2.100 | Băng ngục |
| Dạ Xoa | 2.900 (đấu nhanh 2.000) | Hỏa ngục |
| Lôi Thần | 3.600 | Tam lôi |
| Hư Vô Đế | 4.500 | Nhật thực |

### Tuyệt kỹ địa hình

Trong trận Boss, cảnh báo hiện trước khoảng 1,4 giây. Các vùng nguy hiểm tồn tại trong 4,65 giây và có thể chồng lên đòn thường. Khi Boss cuồng nộ, thời gian nghỉ giữa các lần triệu hồi ngắn hơn.

* Thạch Vương gọi hai vòi rồng và bãi cát lún. Lướt khỏi bãi cát trước khi né xoáy.
* Băng Long làm mặt sân trơn. Đứng trong vòng băng có thể bị đóng băng trong 0,52 giây. Lướt để thoát.
* Dạ Xoa tạo hai sóng lửa lan rộng. Lướt qua vành lửa vào vùng trống bên trong.
* Lôi Thần khóa vị trí nhiều lần. Đổi hướng khi thấy các vòng sét thu nhỏ.
* Hư Vô Đế kéo nhân vật về tâm và phóng hai sao xoay quanh. Giữ hướng ra ngoài, lướt ngang khi sao đến gần.

### Đồ họa và hiệu ứng

Mở **Cài đặt → Đồ họa** ở màn hình chọn nhân vật hoặc khi đang chiến đấu. Game lưu lựa chọn trên thiết bị.

| Chế độ | Khi nào nên dùng |
| --- | --- |
| Tự động | Mặc định. Game giảm tải nếu thiết bị ít tài nguyên hoặc FPS trung bình dưới 45 trong 3 giây. |
| Mượt | Khi máy nóng hoặc giật. Giảm độ phân giải, bớt hạt và mây, giữ nguyên cảnh báo né. |
| Nét | Khi muốn xem chi tiết nhân vật và sàn đấu trên máy khỏe. Có thể tốn pin hơn. |

Bật **Giảm rung và chớp sáng** để tắt rung camera, góc quay vòng lúc kết liễu và các chớp toàn màn hình. Lần đầu mở game, tùy chọn này theo cài đặt giảm chuyển động của hệ điều hành.

Khi boss nhắm đòn, viền đỏ cố định đánh dấu phạm vi sát thương. Vạch sáng chạy từ giữa ra viền báo thời gian tụ lực. Khi vạch chạm viền, đòn bắt đầu phóng ra. Trên màn hình nhỏ, tên chiêu hiện gọn về bên trái để giữ tầm nhìn ở giữa.

### Né đòn của Dạ Xoa

Boss khóa vị trí khi vùng đỏ xuất hiện. Ra khỏi vùng đó trước khi đòn đánh trúng hoặc lướt đúng thời điểm để tăng combo. Giữ khiên giảm 70% sát thương.

| Chiêu | Cách tránh |
| --- | --- |
| Pháo plasma | Rời vòng đỏ, chém đạn khi đang bay hoặc đỡ để phản đòn. |
| Tia hủy diệt | Né ngang khỏi dải dọc. |
| Mưa thiên thạch | Tìm khoảng trống giữa ba vòng tròn. |
| Địa chấn | Tiến hoặc lùi ra khỏi dải ngang. |
| Hỏa ngục | Lướt dọc khỏi vòng lửa, tránh hai dải ở hai bên. |
| Thập tự diệt | Lướt chéo qua cả hai dải. |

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
│   ├── arenaSetup.js           # Three.js Scene, Camera, Lighting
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
## Milestone 4 · Cài app và đóng gói mobile

### Cài PWA và kiểm tra trên trình duyệt

* **Android** — Mở [Hand Boss 3D](https://hand-boss-3d.vercel.app) bằng Chrome qua HTTPS. Chọn **📲 Cài App** khi trình duyệt cho phép cài, hoặc dùng menu cài ứng dụng của Chrome.
* **iPhone/iPad** — Trong Safari, chọn **Chia sẻ → Thêm vào Màn hình chính** và bật tùy chọn mở dưới dạng ứng dụng nếu có. Nút **Fullscreen** trên màn hình chờ chỉ xuất hiện nếu thiết bị cảm ứng hỗ trợ toàn màn hình.
* **Kiểm tra tại máy** — Dùng Node.js 24 trở lên, chạy `npm ci`, `npm run build`, rồi `npm run preview`. Mở địa chỉ localhost. Trên điện thoại, dùng URL HTTPS của Vercel Preview để kiểm tra camera và Service Worker.

Sau lần tải thành công, Service Worker lưu HTML, JS, CSS, manifest và các icon. Có thể tải lại màn hình chờ khi mất mạng. **Nhận diện tay vẫn cần mạng** để tải WASM MediaPipe 1.5.0 từ jsDelivr và model từ Google Storage. Hình ảnh camera được xử lý trên thiết bị. Bản dev và WebView Capacitor bỏ qua Service Worker.

Game vẽ thẳng vào canvas, giới hạn 1,55 triệu điểm ảnh mỗi khung hình. Máy báo tối đa 4 luồng CPU, tối đa 2 GB RAM hoặc FPS trung bình dưới 45 trong 3 giây sẽ dùng tối đa 850 nghìn điểm ảnh. Khi trình duyệt hỗ trợ, game giữ màn hình sáng trong trận và nhả khóa khi ẩn trang hoặc kết thúc trận.

### Capacitor 9 · Chuẩn bị dự án

`capacitor.config.json` dùng mã ứng dụng `com.nvanbao.handboss3d`, tên `Hand Boss 3D` và thư mục web `dist`. Cài [công cụ native theo nền tảng](https://capacitorjs.com/docs/getting-started/environment-setup). Từ thư mục gốc, chạy `npm ci` và `npm run build` trước khi thêm nền tảng lần đầu. Chỉ chạy `cap add` nếu chưa có thư mục dự án tương ứng.

### Android Studio và APK

1. Cài Android Studio và Android SDK Platform 37. Dùng JDK của Android Studio cho Gradle. Chạy `npx cap add android` một lần.
2. Chạy `npm run cap:android` để đồng bộ và mở Android Studio. Chọn điện thoại đã bật USB debugging hoặc máy ảo có camera, bấm **Run**, chọn **Hai tay** và cấp quyền.
3. Khi đồng bộ, `build/cameraPermissions.js` tự thêm dòng dưới đây vào `android/app/src/main/AndroidManifest.xml` nếu thiếu. Kiểm tra dòng nằm trong `<manifest>`, bên ngoài `<application>` và giữ quyền `INTERNET` có sẵn.

```xml
<uses-permission android:name="android.permission.CAMERA" />
```

Để tạo APK debug bằng PowerShell ở thư mục gốc, đặt `JAVA_HOME` trỏ tới JDK và cấu hình đường dẫn SDK trong Android Studio, rồi chạy

```powershell
npm run cap:sync
Set-Location android
.\gradlew.bat assembleDebug
Set-Location ..
```

Tệp cài thử nằm tại `android/app/build/outputs/apk/debug/app-debug.apk`. Trên macOS/Linux dùng `./gradlew assembleDebug` trong thư mục `android`. Để phát hành, dùng **Build → Generate Signed Bundle / APK** trong Android Studio và giữ khóa ký ngoài Git.

### iOS và Xcode

Trên macOS có Xcode, chạy `npx cap add ios` một lần rồi `npm run cap:ios`. Chọn Team trong **Signing & Capabilities**, chọn iPhone/iPad thật rồi bấm **Run**. Bước đồng bộ tự thêm mục sau trong `<dict>` của `ios/App/App/Info.plist` nếu chưa có.

```xml
<key>NSCameraUsageDescription</key>
<string>Hand Boss 3D dùng camera để nhận diện cử chỉ hai tay ngay trên thiết bị.</string>
```

Sau khi sửa mã web, chạy `npm run cap:sync` để build lại và cập nhật các nền tảng đã thêm, hoặc dùng `npm run cap:android` / `npm run cap:ios` để cập nhật riêng và mở IDE.

## 2. Công nghệ & Yêu cầu Real-time

* **Computer Vision (Zero Backend Latency):** `@mediapipe/tasks-vision` (`HandLandmarker`, GPU delegate, `numHands: 2`). Xử lý 100% trên trình duyệt.
* **3D Graphics Engine:** `Three.js` (WebGL). Shader trên giáp xử lý màu và ánh sáng trực tiếp, các tia lửa và vệt đạn dùng chung bộ đệm.
* **Audio Engine (Siêu nhẹ):** `Web Audio API` tổng hợp âm thanh trực tiếp bằng code (không cần tải file âm thanh nặng, phản hồi tức thì).
* **Build & Mobile Packaging:** Vite + Vanilla JS/TS -> Đóng gói **PWA** (`manifest.json` + Service Worker) hoặc **Capacitor** để xuất file cài đặt Android/iOS.
* **Tối ưu FPS:** Giới hạn Camera ở `480x360` hoặc `640x480`; tách luồng Vision và Render 60 FPS; chuẩn hóa tọa độ theo kích thước lòng bàn tay và dùng hold-time (~120ms–150ms) để chống nhiễu.

## 3. Kỹ năng của tay chiến đấu

| Kỹ năng | Cử chỉ | Tác dụng |
| --- | --- | --- |
| Bắn | Kéo · Giơ ngón trỏ và ngón giữa | Bắn đạn năng lượng về phía Boss. |
| Đỡ | Nắm tay | Giảm sát thương và phản đòn Pháo plasma. |
| Tuyệt chiêu | Giữ xòe khoảng 0,28 giây | Dùng kỹ năng đã trang bị hoặc đẩy ngược đòn khi đọ chưởng. |

## 4. Tính năng Thu hút Người dùng (Đã duyệt)

1. **Landing Page Intro Tương tác (`landingIntro.js`):**
   * Hiển thị trực tiếp Sàn đấu 3D có Boss đang thở/gầm nhẹ làm nền mờ.
   * Chọn **Hai tay** và giơ hai tay ở hai bên khung hình để vào hướng dẫn.
2. **Hệ thống Âm thanh Siêu nhẹ (`audio/`):**
   * *Nền chờ (Idle Ambient):* Âm thanh điện tử trầm nhẹ nhàng khi ở màn hình chờ hoặc lúc chưa tung chiêu.
   * *SFX Chiến đấu:* Tiếng "Pew/Zap" (Attack), tiếng kim loại "Keng!" vang (Parry chuẩn), tiếng tụ năng lượng + nổ trầm (Ultimate), và tiếng cảnh báo nhịp trước khi Boss ra đòn (Telegraph). Có nút Mute ở góc.
3. **Hướng dẫn trực quan 5 giây (`microTutorial.js`):**
   * Hiện 3 icon bàn tay nhỏ (Kéo / Búa / Bao) trước khi Boss đánh phát đầu tiên. Người chơi làm thử đúng thế nào thì icon sáng xanh lên -> Vào trận ngay không cần đọc chữ.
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
