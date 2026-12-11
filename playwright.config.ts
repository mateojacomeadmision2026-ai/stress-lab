import {defineConfig, devices} from '@playwright/test'

export default defineConfig({
  testDir:'./e2e',
  use:{baseURL:'http://127.0.0.1:4173/stress-lab/', reducedMotion:'reduce'},
  projects:[
    {name:'Escritorio', use:{browserName:'chromium', viewport:{width:1440,height:900},launchOptions:{executablePath:process.env.CHROMIUM_PATH}}},
    {name:'iPhone', use:{...devices['iPhone 13'],browserName:'webkit'}},
    {name:'iPad', use:{...devices['iPad (gen 7)'],browserName:'webkit'}}
  ],
  webServer:{command:'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',url:'http://127.0.0.1:4173/stress-lab/',reuseExistingServer:!process.env.CI}
})
