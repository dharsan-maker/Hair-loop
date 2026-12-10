import os, re, shutil
from PIL import Image

base = 'android/app/src/main'

src = Image.open('icon-512.png').convert('RGBA')
for k, s in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    d = f'{base}/res/mipmap-{k}'
    os.makedirs(d, exist_ok=True)
    im = src.resize((s, s), Image.LANCZOS)
    for n in ('ic_launcher', 'ic_launcher_round', 'ic_launcher_foreground'):
        im.save(f'{d}/{n}.png')
shutil.rmtree(f'{base}/res/mipmap-anydpi-v26', ignore_errors=True)

pkg = f'{base}/java/com/dharsan/hairloop'
os.makedirs(pkg, exist_ok=True)
for f in ('MainActivity.java', 'ScreenLogPlugin.java'):
    shutil.copy(f'native/{f}', f'{pkg}/{f}')

mf = f'{base}/AndroidManifest.xml'
x = open(mf).read()
perms = [
    'POST_NOTIFICATIONS',
    'SCHEDULE_EXACT_ALARM',
    'USE_EXACT_ALARM',
    'RECEIVE_BOOT_COMPLETED',
    'VIBRATE',
    'WAKE_LOCK',
    'PACKAGE_USAGE_STATS',
    'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
    'FOREGROUND_SERVICE'
]
add = ''.join(f'    <uses-permission android:name="android.permission.{p}" />\n' for p in perms if p not in x)
x = x.replace('<application', add + '    <application', 1)
open(mf, 'w').write(x)
print('patched successfully')
