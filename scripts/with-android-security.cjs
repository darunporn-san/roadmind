const { withAppBuildGradle, withAndroidManifest, withDangerousMod, AndroidConfig } = require('@expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');

const domains = ['root', 'file', 'database', 'sharedpref', 'external'];
function exclusions(names) {
  return names.map(domain => `<exclude domain="${domain}" path="." />`).join('\n');
}
const legacy = exclusions(domains);
const modern = exclusions([...domains, ...domains.slice(0, 4).map(name => 'device_' + name)]);
const rules = {
  roadmind_backup: `<full-backup-content>\n${legacy}\n</full-backup-content>\n`,
  roadmind_extraction: `<data-extraction-rules>
  <cloud-backup>
${modern}
  </cloud-backup>
  <device-transfer>
${modern}
  </device-transfer>
</data-extraction-rules>\n`,
};

const signing = `// RoadMind signing
def releaseKeys = ['STORE_FILE', 'STORE_PASSWORD', 'KEY_ALIAS', 'KEY_PASSWORD']
def credentials = releaseKeys.collect { System.getenv('ROADMIND_RELEASE_' + it) }
def isolatedTest = project.findProperty('roadmindIsolatedTest') == 'true'
if (credentials.any { it } && (isolatedTest || !credentials.every { it })) {
    throw new GradleException('Use all four release signing variables or none. Isolated tests must be unsigned.')
}
if (credentials.every { it }) {
    def store = new File(credentials[0])
    if (!store.isAbsolute() || !store.isFile() || store.canonicalFile.toPath().startsWith(rootDir.parentFile.canonicalFile.toPath())) {
        throw new GradleException('Use an absolute keystore path outside the project.')
    }
    android.signingConfigs.create('roadmindRelease') {
        storeFile store
        storePassword credentials[1]
        keyAlias credentials[2]
        keyPassword credentials[3]
    }
    android.buildTypes.release.signingConfig = android.signingConfigs.roadmindRelease
}
if (isolatedTest) {
    android.buildTypes.release.applicationIdSuffix = '.isolated'
}
`;

module.exports = function withSecurity(config) {
  config = withAppBuildGradle(config, mod => {
    const source = mod.modResults.contents;
    if (source.includes('// RoadMind signing')) return mod;
    const release = /(release\s*\{(?:\s*\/\/[^\n]*)*\s*)signingConfig signingConfigs\.debug/;
    if (!release.test(source)) throw Error('Check the generated Android release block before applying signing policy');
    mod.modResults.contents = source.replace(release, '$1signingConfig null').trimEnd() + '\n\n' + signing;
    return mod;
  });
  config = withAndroidManifest(config, mod => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    Object.assign(app.$, {
      'android:allowBackup': 'false',
      'android:fullBackupContent': '@xml/roadmind_backup',
      'android:dataExtractionRules': '@xml/roadmind_extraction',
    });
    return mod;
  });
  return withDangerousMod(config, ['android', mod => {
    const directory = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res/xml');
    fs.mkdirSync(directory, { recursive: true });
    for (const [name, xml] of Object.entries(rules)) {
      fs.writeFileSync(path.join(directory, name + '.xml'), xml);
    }
    return mod;
  }]);
};
