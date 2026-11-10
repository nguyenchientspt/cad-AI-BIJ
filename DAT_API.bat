@echo off
chcp 65001 >nul
:menu
set N=
echo.
echo ===== DAT API KEY (khi dan key vao se khong hien chu, cu nhan Enter) =====
echo 1. DeepSeek
echo 2. GLM (Z.ai)
echo 3. Claude (Anthropic)
echo 4. Qwen
echo 5. ChatGPT (OpenAI)
echo 0. Thoat
set /p c=Chon so: 
if "%c%"=="0" exit /b
if "%c%"=="1" set N=DEEPSEEK_API_KEY
if "%c%"=="2" set N=GLM_API_KEY
if "%c%"=="3" set N=ANTHROPIC_API_KEY
if "%c%"=="4" set N=QWEN_API_KEY
if "%c%"=="5" set N=OPENAI_API_KEY
if not defined N goto menu
set CFG=
if not exist wrangler.jsonc set CFG=-c wrangler1.jsonc
call npx wrangler secret put %N% %CFG%
goto menu
