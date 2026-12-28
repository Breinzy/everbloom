@echo off
setlocal
pushd "%~dp0.."
if not exist "game\zone\game.js" goto missing
echo EverBloom checkout is %CD%
echo.
echo The optional test setup installs Playwright and its Chromium browser
echo for this Windows user. This does not edit the game or Claude settings.
choice /M "Set up local test tools"
if errorlevel 2 goto open
where node >nul 2>nul || goto neednode
where npm.cmd >nul 2>nul || goto neednode
set "DEPS=%USERPROFILE%\.everbloom-studio\deps"
call npm.cmd install --prefix "%DEPS%" --ignore-scripts --no-audit --no-fund --no-save --package-lock=false playwright@1.62.1
if errorlevel 1 goto issue
node "%DEPS%\node_modules\playwright\cli.js" install chromium
if errorlevel 1 goto issue
node -e "const pw=require(process.env.DEPS+'/node_modules/playwright'); pw.chromium.launch().then(async b=>{console.log('Chromium ready');await b.close()}).catch(e=>{console.error(e.message);process.exitCode=1})"
if errorlevel 1 goto issue
where python3 >nul 2>nul || echo The app and pictures suites also need python3 on PATH.
goto open
:neednode
echo Install Node.js LTS from https://nodejs.org and rerun for previews.
goto open
:issue
echo Browser setup incomplete. You can still review the game design.
:open
echo Select this trusted checkout in the Claude extension settings
echo %CD%
echo.
echo If Windows does not associate MCPB files with Claude, use Claude
echo Settings - Desktop app - Extensions - Advanced - Install Extension.
if exist "studio\EverBloom-Studio.mcpb" start "" "studio\EverBloom-Studio.mcpb"
goto end
:missing
echo Extract the complete everbloom-studio branch ZIP and rerun from its studio folder.
:end
pause
popd
endlocal
