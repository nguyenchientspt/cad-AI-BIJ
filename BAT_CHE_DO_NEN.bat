@echo off
chcp 65001 >nul
echo ===== BAT CHE DO XU LY NEN (dong trang / mat mang van co ket qua) =====
set "P=%~dp0"
if not exist "%P%wrangler1.jsonc" if not exist "%P%wrangler.jsonc" set "P=%~dp0..\"
if not exist "%P%wrangler1.jsonc" if not exist "%P%wrangler.jsonc" (
  echo LOI: Khong tim thay wrangler1.jsonc. Hay de file nay trong thu muc du an.
  pause
  exit /b 1
)
cd /d "%P%"
set "CFGFILE=wrangler.jsonc"
if not exist "%CFGFILE%" set "CFGFILE=wrangler1.jsonc"
set CFG=
if not exist wrangler.jsonc set CFG=-c wrangler1.jsonc
echo.
echo Buoc 1/3: Tao hang doi cad-ai-jobs tren Cloudflare...
call npx wrangler queues create cad-ai-jobs
call npx wrangler queues list > "%TEMP%\cad_queues.txt" 2>&1
findstr /i /c:"cad-ai-jobs" "%TEMP%\cad_queues.txt" >nul
if errorlevel 1 (
  echo.
  echo LOI: Khong tao duoc hang doi. Co the tai khoan Cloudflare chua duoc dung Queues
  echo ^(mot so goi can nang cap goi Workers Paid 5 USD/thang^). Web van chay binh thuong
  echo o che do thuong ^(can giu trang mo trong luc AI tra loi^). Chua sua gi ca.
  pause
  exit /b 1
)
echo.
echo Buoc 2/3: Them cau hinh vao %CFGFILE% ^(co luu ban sao .bak-nen^)...
node "%~dp0moi\enable-background.mjs" "%CFGFILE%"
if errorlevel 1 (
  echo LOI: Khong sua duoc file cau hinh. Chua thay doi gi.
  pause
  exit /b 1
)
echo.
echo Buoc 3/3: Cap nhat len mang...
call npx wrangler deploy %CFG%
if errorlevel 1 (
  echo.
  echo LOI khi cap nhat. Dang khoi phuc cau hinh cu...
  if exist "%CFGFILE%.bak-nen" copy /Y "%CFGFILE%.bak-nen" "%CFGFILE%" >nul
  echo Da khoi phuc. Web van chay o che do thuong.
  pause
  exit /b 1
)
echo.
echo Xong! Mo web, nhan Ctrl+F5. Thu: hoi AI mot cau dai, dong tab, mo lai sau 1 phut.
pause
