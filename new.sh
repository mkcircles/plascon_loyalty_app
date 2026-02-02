#!/bin/bash

# Force the terminal to use Android Studio's bundled JDK (compatible with Gradle)
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"

echo "Using Java version:"
java -version

# Clean previous failed attempts
cd android
./gradlew clean
cd ..

# Build the project
npm run build
npx cap sync android

# Run on emulator
npx cap run android
