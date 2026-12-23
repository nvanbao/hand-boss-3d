import { readFile, writeFile } from 'node:fs/promises';

// Capacitor also runs sync during "cap add" when dist/ already exists.
async function insertPermission(path, existing, anchor, permission) {
  const xml = await readFile(path, 'utf8');
  if (existing.test(xml)) return;
  if (!xml.includes(anchor)) throw new Error('Kiểm tra cấu trúc XML trong ' + path);
  const newline = xml.includes('\r\n') ? '\r\n' : '\n';
  const updated = xml.replace(anchor, anchor + newline + permission.join(newline));
  await writeFile(path, updated);
}

if (process.env.CAPACITOR_PLATFORM_NAME === 'android') {
  await insertPermission(
    'android/app/src/main/AndroidManifest.xml',
    /<uses-permission\b[^>]*android:name=["']android\.permission\.CAMERA["']/,
    '</application>',
    ['    <uses-permission android:name="android.permission.CAMERA" />']
  );
} else if (process.env.CAPACITOR_PLATFORM_NAME === 'ios') {
  await insertPermission(
    'ios/App/App/Info.plist',
    /<key>\s*NSCameraUsageDescription\s*<\/key>/,
    '<dict>',
    [
      '\t<key>NSCameraUsageDescription</key>',
      '\t<string>Hand Boss 3D dùng camera để nhận diện cử chỉ hai tay ngay trên thiết bị.</string>'
    ]
  );
}
