@echo off
title Empaquetar Valcairn
cd /d "%~dp0"
echo.
echo  ==========================================
echo   VALCAIRN - armar el instalador de Windows
echo  ==========================================
echo.
where npm >nul 2>nul
if errorlevel 1 (
  echo  Falta Node.js. Instalalo desde https://nodejs.org ^(la version LTS^) y volve a abrir este archivo.
  pause
  exit /b 1
)
echo  [1/4] Copiando el juego (la version para publicar)...
for %%I in ("%~dp0..") do set "RAIZ=%%~fI"
if exist juego rmdir /s /q juego
robocopy "%RAIZ%" juego /E /NFL /NDL /NJH /NJS /NP /XD "%RAIZ%\.git" "%RAIZ%\.claude" "%RAIZ%\node_modules" "%RAIZ%\docs" "%RAIZ%\scripts" "%RAIZ%\tools" "%RAIZ%\empaquetar" /XF "%RAIZ%\package.json" "%RAIZ%\package-lock.json" "%RAIZ%\server.js" "%RAIZ%\.gitignore" "%RAIZ%\README.md" "%RAIZ%\pruebas.html" "%RAIZ%\index.html" >nul
if errorlevel 8 goto error
if not exist "juego\Valcairn.html" goto error
echo  [2/4] Bajando Electron (solo la primera vez; puede tardar unos minutos)...
call npm install --no-audit --no-fund
if errorlevel 1 goto error
echo  [3/4] Armando el instalador y la version portable...
if exist dist rmdir /s /q dist
call npx electron-builder --win --x64
if errorlevel 1 goto error
echo  [4/4] Armando la version web (zip para subir o abrir con el navegador)...
powershell -NoProfile -Command "Compress-Archive -Path 'juego\*' -DestinationPath 'dist\Valcairn_web_1.0.0.zip' -Force"
if errorlevel 1 goto error
echo.
echo  Listo. En la carpeta dist quedaron:
echo    - Valcairn_Instalador_1.0.0.exe  (instala el juego con el acceso directo de la V plateada)
echo    - Valcairn_1.0.0_x64.zip         (portable: descomprimir y abrir Valcairn.exe)
echo    - Valcairn_web_1.0.0.zip         (version web: descomprimir y abrir Valcairn.html)
echo.
start "" "%~dp0dist"
pause
exit /b 0
:error
echo.
echo  Algo fallo. Mira el mensaje de arriba (o mandame una foto de esta ventana).
pause
exit /b 1
