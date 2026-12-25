# Drop-in `.glb` Models (Optional AAA Upgrade)

Thả file `.glb` (tạo từ **Meshy / Tripo / Hyper3D Rodin / Blender**, đã gắn xương & animation) vào đúng thư mục này — `src/scene3d/gltfModelLoader.js` sẽ **tự động phát hiện, căn chỉnh chiều cao, gắn `AnimationMixer` crossfade** và giữ nguyên fallback về model code nếu chưa có file:

| Thực thể | Tên file |
| --- | --- |
| Boss 1 · Thạch Vương | `thach-vuong.glb` |
| Boss 2 · Băng Long | `bang-long.glb` |
| Boss 3 · Dạ Xoa | `da-xoa.glb` |
| Boss 4 · Lôi Thần | `loi-than.glb` |
| Boss 5 · Hư Vô Đế | `hu-vo-de.glb` |

Gợi ý đặt tên clip animation trong `.glb`: `idle`, `attack`, `roar`/`telegraph`, `enrage`/`transform`, `hit`, `death`/`defeat`.
