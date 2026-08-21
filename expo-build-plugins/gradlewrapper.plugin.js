const { withDangerousMod } = require('expo/config-plugins')
const fs = require('fs')
const path = require('path')

// @react-native/gradle-plugin's template pins the Gradle wrapper to a
// version newer than the AGP version it itself ships (AGP 8.12.0), which
// breaks `assembleDebug` with:
//   Class org.gradle.jvm.toolchain.JvmVendorSpec does not have member
//   field 'IBM_SEMERU'
// (AGP 8.12.0 references a JvmVendorSpec field Gradle 9 removed.) Pin the
// wrapper back to a Gradle version AGP 8.12.0 actually supports until the
// upstream template catches up.
const GRADLE_VERSION = '8.13'

module.exports = function withPinnedGradleWrapper(config) {
    return withDangerousMod(config, [
        'android',
        (config) => {
            const wrapperPropsPath = path.join(
                config.modRequest.platformProjectRoot,
                'gradle',
                'wrapper',
                'gradle-wrapper.properties'
            )
            let contents = fs.readFileSync(wrapperPropsPath, 'utf8')
            contents = contents.replace(
                /distributionUrl=.*/,
                `distributionUrl=https\\://services.gradle.org/distributions/gradle-${GRADLE_VERSION}-bin.zip`
            )
            fs.writeFileSync(wrapperPropsPath, contents)
            return config
        },
    ])
}
