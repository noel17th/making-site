import '../src/style.css'

const SITE_URL = window.location.origin
const SHARE_TEXT = '元プロサッカー選手・鄭大世さんの絵本「テセ絵本」の制作過程を公開中！一緒に応援しましょう🤝⚽'

// X（Twitter）シェア
document.getElementById('share-x').addEventListener('click', () => {
  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(SITE_URL)}`
  window.open(url, '_blank', 'noopener,noreferrer')
})

// LINEシェア
document.getElementById('share-line').addEventListener('click', () => {
  const url = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(SITE_URL)}&text=${encodeURIComponent(SHARE_TEXT)}`
  window.open(url, '_blank', 'noopener,noreferrer')
})

// URLコピー
document.getElementById('share-copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(SITE_URL)
    const msg = document.getElementById('copy-msg')
    msg.style.opacity = '1'
    setTimeout(() => { msg.style.opacity = '0' }, 2500)
  } catch {
    // fallback
    const input = document.createElement('input')
    input.value = SITE_URL
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    document.body.removeChild(input)
  }
})

// スクロールフェードイン
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible')
      observer.unobserve(entry.target)
    }
  })
}, { threshold: 0.1 })

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el))
