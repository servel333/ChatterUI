.PHONY: help install start device android android-dev ios web \
	prebuild prebuild-android lint lint-fix format test migrate \
	apk clean doctor devices logs

help:
	@echo "Common targets:"
	@echo "  install         - npm install"
	@echo "  start           - expo start (scan QR with Expo Go, or press 'a')"
	@echo "  device          - build and run on the connected/USB-debugging phone (adb)"
	@echo "  android         - expo run:android (emulator or connected device)"
	@echo "  android-dev     - dev-client build/run on android (APP_VARIANT=development)"
	@echo "  ios             - expo run:ios"
	@echo "  web             - expo start --web"
	@echo "  prebuild        - expo prebuild --clean (development variant)"
	@echo "  prebuild-android- expo prebuild --clean, android only"
	@echo "  lint            - eslint app db lib"
	@echo "  lint-fix        - eslint --fix app db lib"
	@echo "  format          - prettier --write on app db lib"
	@echo "  test            - jest --watchAll"
	@echo "  migrate         - drizzle-kit generate"
	@echo "  apk             - eas build --platform android --local (needs eas.json)"
	@echo "  clean           - remove node_modules, android/, ios/ build dirs"
	@echo "  doctor          - npx expo-doctor"
	@echo "  devices         - list adb devices (for picking a target with 'device')"
	@echo "  logs            - tail adb logcat filtered to this app"

install:
	npm install

start:
	npx expo start

# Run on your phone over USB: enable Developer Options + USB debugging on the
# phone, plug it in, confirm it shows in `make devices`, then run this.
device: devices
	npx expo run:android --device

android:
	npx expo run:android

android-dev:
	cross-env APP_VARIANT=development npx expo run:android

ios:
	npx expo run:ios

web:
	npx expo start --web

prebuild:
	cross-env APP_VARIANT=development npx expo prebuild --clean

prebuild-android:
	cross-env APP_VARIANT=development npx expo prebuild --clean --platform android

lint:
	npx eslint app db lib --ignore-pattern db/migrations

lint-fix:
	npx eslint app db lib --ignore-pattern db/migrations --fix

format:
	npx prettier --write app db lib

test:
	npx jest --watchAll

migrate:
	npx drizzle-kit generate

# Requires eas.json (copy from eas.json.example first) and a Linux/Android SDK env.
apk:
	npx eas build --platform android --local

clean:
	rm -rf node_modules android ios

doctor:
	npx expo-doctor

devices:
	adb devices -l

logs:
	adb logcat --pid=$$(adb shell pidof -s com.Vali98.ChatterUI)
