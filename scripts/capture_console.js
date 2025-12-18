const fs = require('fs')
const path = require('path')
const puppeteer = require('puppeteer-core')

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const URL = process.env.URL || 'http://localhost:9530'
const outDir = '/tmp'
const screenshotPath = path.join(outDir, 'vue_admin_puppeteer.png')
const logPath = path.join(outDir, 'vue_admin_console.log')

;(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })
  const page = await browser.newPage()

  const logs = []
  const requests = []
  const responses = []

  page.on('console', msg => {
    const text = msg.text()
    const type = msg.type()
    const loc = msg.location ? msg.location() : {}
    const entry = { ts: Date.now(), kind: 'console', type, text, loc }
    logs.push(entry)
    console.log('[console]', type, text)
  })

  page.on('pageerror', err => {
    const entry = { ts: Date.now(), kind: 'pageerror', message: err.message, stack: err.stack }
    logs.push(entry)
    console.error('[pageerror]', err.message)
  })

  page.on('request', req => {
    requests.push({ ts: Date.now(), method: req.method(), url: req.url() })
  })

  page.on('response', res => {
    responses.push({ ts: Date.now(), status: res.status(), url: res.url() })
  })

  page.on('requestfailed', req => {
    requests.push({ ts: Date.now(), method: req.method(), url: req.url(), failed: true })
  })

  try {
    await page.goto(URL, { waitUntil: 'networkidle2', timeout: 30000 })
  } catch (err) {
    logs.push({ ts: Date.now(), kind: 'navigation-error', message: err.message })
    console.error('Navigation error', err.message)
  }

  // extra wait for lazy loaded scripts
  await new Promise(r => setTimeout(r, 2000))

  // ensure we have a valid token and navigate to the custom SMS page
  try {
    // set auth cookie used by the app
    await page.evaluate(() => {
      document.cookie = 'shufu_new_token=admin-token; path=/'
    })
    await page.goto(URL + '/#/sndcustomsms', { waitUntil: 'networkidle2', timeout: 30000 })
    await new Promise(r => setTimeout(r, 1500))
  } catch (err) {
    console.error('navigation to sndcustomsms error', err)
  }

  // fill minimal form data and trigger preview
  try {
    await page.evaluate(() => {
      function findComponent(vm, name) {
        if (!vm) return null
        if (vm.$options && vm.$options.name === name) return vm
        for (const child of vm.$children || []) {
          const found = findComponent(child, name)
          if (found) return found
        }
        return null
      }
      const root = document.querySelector('#app') && document.querySelector('#app').__vue__
      if (!root) {
        console.warn('root app not found')
        return
      }
      // try to set user role to bypass getCurrentUserInfo network dependency
      try {
        if (root.$store) {
          root.$store.commit('user/SET_TOKEN', 'admin-token')
          root.$store.commit('user/SET_ROLES', ['admin'])
          root.$store.commit('user/SET_LOGINACCT', 'admin')
        }
      } catch (e) {
        console.warn('store patch failed', e)
      }

      const comp = findComponent(root, 'sndcustomsms')
      if (comp) {
        console.log('found sndcustomsms component')
        // set required fields
        comp.formModel.Branch = comp.formModel.Branch || (comp.datalist && comp.datalist[0] && comp.datalist[0].entpid) || ''
        comp.formModel.custno = comp.formModel.custno || (comp.showModel && comp.showModel.custList && comp.showModel.custList[0] && comp.showModel.custList[0].value) || ''
        comp.formModel.prdtid = comp.formModel.prdtid || (comp.showModel && comp.showModel.prdtTypeOptions && comp.showModel.prdtTypeOptions[0] && comp.showModel.prdtTypeOptions[0].value) || 'QFDX'
        comp.formModel.bcode = comp.formModel.bcode || (comp.inchnlLists && comp.inchnlLists[0] && comp.inchnlLists[0].value) || 'SMSS'
        comp.formModel.filename = comp.formModel.filename || 'testfile.csv'
        comp.formModel.content = comp.formModel.content || '测试短信内容'
        // call preview function
        comp.PrvAndSend()
      } else {
        console.warn('sndcustomsms component not found after navigation')
      }
    })
  } catch (err) {
    console.error('evaluate error', err)
  }

  await new Promise(r => setTimeout(r, 2000))

  await page.screenshot({ path: screenshotPath, fullPage: false })

  const content = {
    capturedAt: new Date().toISOString(),
    url: URL,
    logs,
    requests,
    responses
  }
  fs.writeFileSync(logPath, JSON.stringify(content, null, 2))
  console.log('Wrote logs to', logPath)
  console.log('Wrote screenshot to', screenshotPath)

  await browser.close()
})().catch(err => {
  console.error(err)
  process.exit(1)
})
