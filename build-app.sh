#!/bin/bash
set -euo pipefail

APP_NAME="BBrain"
BUNDLE_DIR="$APP_NAME.app"
CONTENTS_DIR="$BUNDLE_DIR/Contents"
MACOS_DIR="$CONTENTS_DIR/MacOS"
RESOURCES_DIR="$CONTENTS_DIR/Resources"

go build -o "$MACOS_DIR/bbrain" ./cmd/bbrain
mkdir -p "$RESOURCES_DIR"
cp -r web "$RESOURCES_DIR/web"
cp web/icon.icns "$RESOURCES_DIR/"

cat > "$CONTENTS_DIR/Info.plist" << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleExecutable</key>
    <string>bbrain</string>
    <key>CFBundleIdentifier</key>
    <string>com.brain.brains</string>
    <key>CFBundleName</key>
    <string>BBrain</string>
    <key>CFBundleDisplayName</key>
    <string>Brian's Brain</string>
    <key>CFBundleVersion</key>
    <string>1.0</string>
    <key>CFBundleShortVersionString</key>
    <string>1.0</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleIconFile</key>
    <string>icon</string>
    <key>LSMinimumSystemVersion</key>
    <string>10.15</string>
</dict>
</plist>
EOF

echo "Created $BUNDLE_DIR"
