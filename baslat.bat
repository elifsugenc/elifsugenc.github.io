@echo off
setlocal EnableExtensions EnableDelayedExpansion
title Elifsu Genc Portfolio - MAIN (yerel sunucu)
color 0B

:: her zaman bu .bat dosyasinin bulundugu klasorde calis
cd /d "%~dp0"

echo ===============================================================================
echo   ELIFSU GENC - PORTFOLIO [MAIN]
echo   Yerel onizleme sunucusu
echo ===============================================================================
echo.

if not exist "index.html" (
    color 0C
    echo [HATA] Bu klasorde index.html bulunamadi:
    echo   %CD%
    echo.
    pause
    exit /b 1
)

:: bos bir port bul (eski surum 8026'da, ikisi yan yana acilabilir)
set "PORT="
for %%P in (8001 8002 8003 8080 5500) do (
    if not defined PORT (
        netstat -ano 2>nul | findstr /R /C:":%%P .*LISTENING" >nul 2>&1
        if errorlevel 1 set "PORT=%%P"
    )
)
if not defined PORT set "PORT=8090"

:: tarayici eski sayfayi hafizadan gostermesin diye adrese zaman damgasi ekle
set "STAMP=%RANDOM%%RANDOM%"
set "URL=http://localhost:%PORT%/?v=%STAMP%"

set "PYCMD="
where python >nul 2>&1 && python --version >nul 2>&1 && set "PYCMD=python"
if not defined PYCMD (
    where py >nul 2>&1 && py -3 --version >nul 2>&1 && set "PYCMD=py -3"
)

if defined PYCMD (
    echo [OK] Sunucu baslatiliyor: http://localhost:%PORT%/
    echo [BILGI] Tarayici otomatik aciliyor...
    echo [BILGI] Durdurmak icin bu pencereyi kapat.
    echo.
    start "" "%URL%"
    if exist "serve.py" (
        %PYCMD% serve.py %PORT%
    ) else (
        %PYCMD% -m http.server %PORT% --bind 127.0.0.1
    )
    goto :end
)

where npx >nul 2>&1
if not errorlevel 1 (
    echo [OK] Node.js ile sunucu baslatiliyor: http://localhost:%PORT%/
    echo.
    start "" "%URL%"
    call npx --yes serve -l %PORT% .
    goto :end
)

color 0C
echo [HATA] Python veya Node.js bulunamadi.
echo   Python 3: https://www.python.org/downloads/
echo.

:end
echo.
echo Sunucu durdu.
pause
