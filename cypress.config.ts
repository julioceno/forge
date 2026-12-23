import { defineConfig } from 'cypress'

export default defineConfig({
  video: false,
  screenshotsFolder: 'artifacts/cypress',
  viewportWidth: 390,
  viewportHeight: 844,
  e2e: {
    baseUrl: 'http://127.0.0.1:5173',
    supportFile: false,
    setupNodeEvents(on) {
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.family === 'chromium' && browser.name !== 'electron') {
          launchOptions.args.push('--force-device-scale-factor=1', '--lang=pt-BR')
          if (browser.isHeadless) launchOptions.args.push('--window-size=1600,1200')
        }
        return launchOptions
      })
    },
  },
})
