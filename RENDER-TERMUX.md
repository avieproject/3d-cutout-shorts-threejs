# Render di Termux (tanpa proot) — resep yang berhasil

SwiftShader (di Termux Chromium maupun Chrome di proot Debian) crash saat draw
geometri pertama. Yang bekerja: **GPU asli Adreno lewat driver Turnip (Mesa)**,
Chromium Termux native, ANGLE Vulkan.

Sekali setup:

```sh
pkg install mesa-vulkan-icd-freedreno vulkan-tools tur-repo   # tur-repo bila chromium belum ada
pkg install chromium   # dari repo TUR/X11
```

Render (dari folder proyek, mis. ~/cutout-host yang sudah berisi node_modules):

```sh
export LD_LIBRARY_PATH=$PREFIX/lib
export VK_ICD_FILENAMES=$PREFIX/share/vulkan/icd.d/freedreno_icd.aarch64.json
export CHROME=$PREFIX/bin/chromium-browser
export FFMPEG=$PREFIX/bin/ffmpeg
node tools/render.mjs videos/chester-carlson-copier --board --workers 1
```

Catatan: salinan kerja yang dipakai adalah `~/cutout-host` (flag render.mjs
ditambah `--headless=new --no-sandbox --disable-dev-shm-usage` karena binary-nya
Chromium penuh, bukan headless-shell). Log sukses: `GPU: ANGLE (Qualcomm, Vulkan
... Turnip Adreno ...)`. Board terakhir: framing clean, 0 masalah.
