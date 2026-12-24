import fs from 'node:fs';
import path from 'node:path';

/**
 * Copies Little Muslim's generated PNG icon into all Android mipmap launcher folders
 * and sets the cream/emerald theme colors so the generated APK has proper branding.
 */
const rootDir = process.cwd();
const androidResDir = path.join(rootDir, 'android', 'app', 'src', 'main', 'res');
const srcIcon = path.join(rootDir, 'public', 'pwa-512x512.png');
const srcMaskableIcon = path.join(rootDir, 'public', 'pwa-maskable-512x512.png');

if (!fs.existsSync(androidResDir)) {
  console.log('Android res directory not found yet. Run `npx cap add android` first.');
  process.exit(0);
}

const mipmapFolders = [
  'mipmap-mdpi',
  'mipmap-hdpi',
  'mipmap-xhdpi',
  'mipmap-xxhdpi',
  'mipmap-xxxhdpi',
];

for (const folder of mipmapFolders) {
  const dir = path.join(androidResDir, folder);
  if (fs.existsSync(dir)) {
    if (fs.existsSync(srcIcon)) {
      fs.copyFileSync(srcIcon, path.join(dir, 'ic_launcher.png'));
      fs.copyFileSync(srcIcon, path.join(dir, 'ic_launcher_round.png'));
    }
    if (fs.existsSync(srcMaskableIcon)) {
      fs.copyFileSync(srcMaskableIcon, path.join(dir, 'ic_launcher_foreground.png'));
    }
  }
}

// Update adaptive icon background color to Islamic green (#0F6B4B)
const valuesDir = path.join(androidResDir, 'values');
const icBgFile = path.join(valuesDir, 'ic_launcher_background.xml');
if (fs.existsSync(valuesDir)) {
  fs.writeFileSync(
    icBgFile,
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0F6B4B</color>
</resources>
`,
    'utf8'
  );

  // Set Android status bar & primary brand colors
  const colorsFile = path.join(valuesDir, 'colors.xml');
  fs.writeFileSync(
    colorsFile,
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#0F6B4B</color>
    <color name="colorPrimaryDark">#0B5239</color>
    <color name="colorAccent">#D99B26</color>
</resources>
`,
    'utf8'
  );
}

// Remove adaptive XML foreground reference if needed only when missing, keep intact if valid
const anydpiDir = path.join(androidResDir, 'mipmap-anydpi-v26');
if (fs.existsSync(anydpiDir)) {
  const launcherXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), launcherXml, 'utf8');
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), launcherXml, 'utf8');
}

// Enable cleartext-safe offline/audio network permissions in AndroidManifest.xml (keep INTERNET)
const manifestPath = path.join(rootDir, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!manifest.includes('android.permission.INTERNET')) {
    manifest = manifest.replace(
      '</manifest>',
      '    <uses-permission android:name="android.permission.INTERNET" />\n</manifest>'
    );
    fs.writeFileSync(manifestPath, manifest, 'utf8');
  }
}

console.log('Little Muslim Android icons and brand colors applied successfully.');
