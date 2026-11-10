@echo off
chcp 65001 >nul
set "SRC=%~dp0moi"
set "P=%~dp0"
if not exist "%P%wrangler1.jsonc" if not exist "%P%wrangler.jsonc" set "P=%~dp0..\"
if not exist "%P%wrangler1.jsonc" if not exist "%P%wrangler.jsonc" (
  echo LOI: Khong tim thay wrangler1.jsonc.
  echo Hay de file UPDATE.bat va thu muc moi vao thu muc du an, cho co wrangler1.jsonc.
  pause
  exit /b
)
cd /d "%P%"
set "CFGFILE=wrangler.jsonc"
if not exist "%CFGFILE%" set "CFGFILE=wrangler1.jsonc"
echo ===== CAP NHAT CAD AI LEN CLOUDFLARE =====
if not exist "%SRC%\index.ts" (
  echo LOI: Khong thay thu muc moi ben canh file UPDATE.bat.
  echo Hay giai nen zip moi CAD_AI_Update_v3_4_7.zip roi de UPDATE.bat canh thu muc moi.
  pause
  exit /b
)
findstr /c:"3.4.7" "%SRC%\index.ts" >nul 2>&1
if errorlevel 1 (
  echo CANH BAO: thu muc moi hien KHONG phai ban v3.4.7 - co the ban chua giai nen zip moi de nen.
  echo Nhan phim bat ky de van deploy ban dang co, hoac dong cua so nay de giai nen zip moi truoc.
  pause
)
if not exist src mkdir src
if not exist public mkdir public
copy /Y "%SRC%\index.ts" "src\index.ts" >nul
xcopy /Y /E /I /Q "%SRC%\public" "public" >nul
echo Da chep file moi vao src va public.
echo Dang cap nhat len mang, cho chut...
set CFG=
if not exist wrangler.jsonc set CFG=-c wrangler1.jsonc
findstr /i /c:"r2_buckets" "%CFGFILE%" >nul
if not errorlevel 1 (
  echo LOI: v3.2 khong dung R2. Hay xoa muc r2_buckets khoi %CFGFILE% roi chay lai.
  pause
  exit /b 1
)
call npx wrangler deploy %CFG%
echo.
echo Xong. Mo web, nhan Ctrl+F5 de tai phien ban v3.4.7.
echo Bam Ket noi Dropbox va lam theo huong dan OAuth trong DROPBOX_SYNC.txt.
pause
