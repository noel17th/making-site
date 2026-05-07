import './style.css'

async function loadConfig() {
  const res = await fetch('/storyboard-config.json')
  return await res.json()
}

function formatDate(dateStr) {
  const d = new Date(dateStr)
  return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 公開`
}

function openModal(page) {
  const modal = document.getElementById('modal')
  document.getElementById('modal-img').src = `/storyboards/${page.filename}`
  document.getElementById('modal-title').textContent = `Page ${page.id}「${page.title}」`
  document.getElementById('modal-text').textContent = page.text
  document.getElementById('modal-note').textContent = page.note || '（制作ノートは準備中です）'
  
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

  modal.classList.add('open')
  document.body.style.overflow = 'hidden'
}

function closeModal() {
  document.getElementById('modal').classList.remove('open')
  document.body.style.overflow = ''
}

async function init() {
  const config = await loadConfig()
  const { total, published } = config
  const latest = published[published.length - 1]

  // --- 進捗インジケーター ---
  document.getElementById('published-count').textContent = published.length
  document.getElementById('total-count').textContent = total

  // プログレスバー（アニメーション付き）
  setTimeout(() => {
    const pct = (published.length / total) * 100
    document.getElementById('progress-bar').style.width = `${pct}%`
  }, 300)

  // --- ヒーロー最新画像 ---
  if (latest) {
    const latestImg = document.getElementById('latest-img')
    latestImg.src = `/storyboards/${latest.filename}`
    latestImg.alt = `Page ${latest.id}「${latest.title}」`

    document.getElementById('latest-preview').addEventListener('click', () => openModal(latest))
  }

  // --- プレビューセクション ---
  if (latest) {
    document.getElementById('preview-img').src = `/storyboards/${latest.filename}`
    document.getElementById('preview-img').alt = `Page ${latest.id}`
    document.getElementById('preview-num').textContent = `Page ${latest.id}`
    document.getElementById('preview-title').textContent = `「${latest.title}」`
    document.getElementById('preview-text').textContent = latest.text
    document.getElementById('preview-date').textContent = formatDate(latest.publishedAt)

    document.getElementById('preview-img-wrap').addEventListener('click', () => openModal(latest))
  }

  // --- モーダル閉じる ---
  document.getElementById('modal-close').addEventListener('click', closeModal)
  document.getElementById('modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal()
  })

  // --- スクロールフェードイン ---
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible')
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.1 })

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el))
}

init()
