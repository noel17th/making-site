import '../src/style.css'

async function loadConfig() {
  const res = await fetch('/storyboard-config.json')
  return await res.json()
}

function formatDate(dateStr) {
  const d = new Date(dateStr)
  return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 公開`
}

let currentPage = null

function openModal(page) {
  currentPage = page
  const overlay = document.getElementById('modal')
  document.getElementById('modal-img').src = `/storyboards/${page.filename}`
  document.getElementById('modal-num').textContent = `Page ${page.id}`
  document.getElementById('modal-title').textContent = `「${page.title}」`
  document.getElementById('modal-text').textContent = page.text
  document.getElementById('modal-note').textContent = page.note || '（準備中）'
  document.getElementById('modal-date').textContent = formatDate(page.publishedAt)
  
  // Xポストの埋め込み
  const xPostContainer = document.getElementById('modal-x-post-container')
  const xPostArea = document.getElementById('modal-x-post')
  xPostArea.innerHTML = '' // 以前の内容をクリア
  
  if (page.xPostId) {
    xPostContainer.style.display = 'block'
    if (window.twttr && window.twttr.widgets) {
      window.twttr.widgets.createTweet(
        page.xPostId,
        xPostArea,
        { theme: 'light', maxWidth: 550, align: 'center' }
      )
    }
  } else {
    xPostContainer.style.display = 'none'
  }

  overlay.classList.add('open')
  document.body.style.overflow = 'hidden'
}

function closeModal() {
  document.getElementById('modal').classList.remove('open')
  document.body.style.overflow = ''
  currentPage = null
}

function buildPublishedCard(page, index) {
  const card = document.createElement('article')
  card.className = 'storyboard-card fade-in'
  card.setAttribute('role', 'button')
  card.setAttribute('tabindex', '0')
  card.setAttribute('aria-label', `Page ${page.id}「${page.title}」を開く`)
  card.id = `card-page-${page.id}`
  card.style.transitionDelay = `${index * 0.08}s`

  card.innerHTML = `
    <div class="storyboard-card__badge">
      <span class="tag tag--new">🆕 NEW</span>
    </div>
    <div class="storyboard-card__img">
      <img src="/storyboards/${page.filename}" alt="Page ${page.id}「${page.title}」" loading="lazy" />
    </div>
    <div class="storyboard-card__body">
      <p class="storyboard-card__num">Page ${page.id}</p>
      <h3 class="storyboard-card__title">「${page.title}」</h3>
      <p class="storyboard-card__text">${page.text.replace(/\n/g, ' ')}</p>
      <div class="storyboard-card__footer">
        <span class="storyboard-card__date">${formatDate(page.publishedAt)}</span>
        <span class="storyboard-card__arrow">詳しく見る →</span>
      </div>
    </div>
  `

  card.addEventListener('click', () => openModal(page))
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') openModal(page)
  })

  return card
}

function buildLockedCard(pageNum, totalPublished, index) {
  const card = document.createElement('article')
  card.className = 'storyboard-card storyboard-card--locked fade-in'
  card.setAttribute('aria-label', `Page ${pageNum}（近日公開予定）`)
  card.id = `card-page-${pageNum}`
  card.style.transitionDelay = `${index * 0.08}s`

  card.innerHTML = `
    <div class="storyboard-card__locked-img">
      <div class="storyboard-card__locked-icon">🔒</div>
      <div class="storyboard-card__locked-text">近日公開予定</div>
    </div>
    <div class="storyboard-card__body">
      <p class="storyboard-card__num">Page ${pageNum}</p>
      <h3 class="storyboard-card__title" style="color:var(--text-light)">制作中...</h3>
      <p class="storyboard-card__text" style="color:var(--text-light);">
        このページはただいま制作中です。応援者登録で更新をいち早くお知らせします。
      </p>
      <div class="storyboard-card__footer">
        <a href="/support/" style="font-size:.8rem; color:var(--orange); font-weight:700;">🔔 更新通知を受け取る →</a>
      </div>
    </div>
  `

  return card
}

async function init() {
  const config = await loadConfig()
  const { total, published } = config
  const publishedIds = new Set(published.map(p => p.id))

  // 進捗バー
  const pct = (published.length / total) * 100
  document.getElementById('progress-label').textContent = `${published.length} / ${total} ページ公開済み`
  setTimeout(() => {
    document.getElementById('progress-bar').style.width = `${pct}%`
  }, 200)

  // グリッド構築
  const grid = document.getElementById('gallery-grid')
  let cardIndex = 0

  // まず公開済みページ、次に未公開ページ
  for (const page of published) {
    grid.appendChild(buildPublishedCard(page, cardIndex++))
  }

  for (let i = 1; i <= total; i++) {
    if (!publishedIds.has(i)) {
      grid.appendChild(buildLockedCard(i, published.length, cardIndex++))
    }
  }

  // モーダル閉じる
  document.getElementById('modal-close').addEventListener('click', closeModal)
  document.getElementById('modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal()
  })

  // スクロールフェードイン
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible')
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.08 })

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el))
}

init()
