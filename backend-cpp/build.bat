@echo off
echo Building Tuition Manager C++ Backend...
echo.

where g++ >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: g++ not found.
    echo.
    echo Please install MinGW-w64:
    echo 1. Go to: https://winlibs.com
    echo 2. Download the latest GCC release ^(Win64, UCRT, without LLVM^)
    echo 3. Extract to C:\mingw64
    echo 4. Add C:\mingw64\bin to your PATH
    echo 5. Restart this terminal and run build.bat again
    pause
    exit /b 1
)

g++ -std=c++17 -o tuition-backend.exe src/main.cpp -lws2_32

if %errorlevel% neq 0 (
    echo.
    echo BUILD FAILED. See errors above.
    pause
    exit /b 1
)

echo.
echo ✅ Build successful!
echo.
echo Starting backend server...
echo Open http://localhost:8080/api/batches/names to test
echo Press Ctrl+C to stop
echo.
tuition-backend.exe
