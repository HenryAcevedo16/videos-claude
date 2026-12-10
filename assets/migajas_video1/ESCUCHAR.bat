@echo off
cd /d "%~dp0..\.."
set /p VOZ=Pega el ID o enlace de la voz Adam y pulsa Enter: 
set MODELO=s1
set /p MODELO=Modelo (Enter = s1, sin saldo escribe s2.1-pro-free): 
python -I assets\migajas_video1\generar.py "%VOZ%" %MODELO%
pause
