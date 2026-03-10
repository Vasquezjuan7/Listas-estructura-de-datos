@echo off
echo Subiendo a GitHub...
cd /d "%~dp0"

git init
git add .
git commit -m "Taller de Listas - Proceso de orden en restaurante"
git remote add origin https://github.com/Vasquezjuan7/Listas-estructura-de-datos.git
git branch -M main
git push -u origin main

pause
