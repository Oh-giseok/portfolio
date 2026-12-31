// GEM(팀 프로젝트) 데모가 잠들지 않게 브라우저로 방문한다. .github/workflows/keep-gem-awake.yml이 6시간마다 실행한다.
// Streamlit Community Cloud는 방문이 약 12시간 없으면 앱을 재우고, 주소 요청만으로는 깨지 않아 실제 브라우저로 연다.
// 잠들어 있으면 깨우기 버튼을 누르고, 앱 화면이 뜰 때까지 기다린다. 끝내 뜨지 않으면 실패로 끝나 GitHub가 메일로 알린다.
//   npm i --no-save --no-package-lock playwright && node scripts/wake-gem.mjs
//   (로컬에서 설치된 Chrome을 쓰려면 BROWSER_CHANNEL=chrome)
import { chromium } from 'playwright'

const URL = process.env.GEM_URL ?? 'https://five-stack-ekfkygq3ytk62h7h9qewtr.streamlit.app/'
const WAIT_MS = 4 * 60_000

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined })
try {
  const page = await browser.newPage()
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90_000 })

  // 앱 본문은 iframe 안에 그려진다. 어느 frame이든 Streamlit 앱 뿌리 요소가 보이면 깨어 있는 것이다
  const appIsUp = async () => {
    for (const frame of page.frames()) {
      if (await frame.locator('[data-testid="stApp"]').count().catch(() => 0)) return true
    }
    return false
  }
  const wake = page.getByRole('button', { name: /get this app back up/i })

  const deadline = Date.now() + WAIT_MS
  let woke = false
  let up = false
  while (!up && Date.now() < deadline) {
    up = await appIsUp()
    if (up) break
    if (!woke && (await wake.count())) {
      console.log('앱이 잠들어 있어 깨우기 버튼을 눌렀습니다.')
      await wake.click()
      woke = true
    }
    await page.waitForTimeout(5_000)
  }
  if (up) {
    console.log(woke ? '깨우기 버튼을 누른 뒤 앱이 떴습니다.' : '앱이 깨어 있습니다.')
  } else {
    console.error(`${WAIT_MS / 60_000}분 안에 앱 화면이 뜨지 않았습니다: ${URL}`)
    process.exitCode = 1
  }
} finally {
  await browser.close()
}
