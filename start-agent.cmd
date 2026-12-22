@echo off
rem Starts the content agent and restarts it if it stops. Close this window to stop it.
cd /d "%~dp0"
set "PATH=%PATH%;%USERPROFILE%\.local\bin"
:again
call npm run agent
timeout /t 95
goto again
