.PHONY: help install start device device-release android android-dev android-release ios web \
	prebuild prebuild-android lint lint-fix format test migrate \
	apk clean doctor devices logs

help:
	@echo "Common targets:"
	@echo "  install         - npm install"
	@echo "  start           - expo start (scan QR with Expo Go, or press 'a')"
	@echo "  device          - build and run DEBUG on the connected phone (needs Metro running to work after install)"
	@echo "  device-release  - build and run RELEASE on the connected phone (standalone, no Metro needed)"
	@echo "  android         - expo run:android, debug variant (needs Metro running afterward)"
	@echo "  android-dev     - dev-client build/run on android (APP_VARIANT=development)"
	@echo "  android-release - expo run:android, release variant (JS bundled in, standalone)"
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
# NOTE: debug builds load JS from Metro at runtime -- closing the `make`/expo
# process (or its Metro server) is why the app then complains it needs a dev
# backend and refuses to open. Use `device-release`/`android-release` for a
# build that has the JS bundled in and runs standalone.
device: devices
	npx expo run:android --device

device-release: devices
	npx expo run:android --device --variant release

android:
	npx expo run:android

android-release:
	npx expo run:android --variant release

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
