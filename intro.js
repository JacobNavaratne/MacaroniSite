;(function () {
  const html = document.documentElement
  if (!html.classList.contains('intro-play')) return

  const h1 = document.querySelector('.intro h1')
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

  let curtain
  let done = false

  function cleanup() {
    if (done) return
    done = true
    html.classList.remove('intro-play', 'intro-reveal')
    if (curtain) curtain.remove()
  }

  if (!h1) {
    cleanup()
    return
  }

  const watchdog = setTimeout(cleanup, 9000)

  async function run() {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return cleanup()
      if (!window.matchMedia('(min-width: 761px)').matches) return cleanup()

      const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()
      await Promise.race([fonts, sleep(1200)])
      if (!html.classList.contains('intro-play')) return cleanup()

      const style = getComputedStyle(h1)
      const h1Rect = h1.getBoundingClientRect()
      const fullText = h1.textContent.trim()

      curtain = document.createElement('div')
      curtain.className = 'intro-curtain'
      curtain.setAttribute('aria-hidden', 'true')

      const backdrop = document.createElement('div')
      backdrop.className = 'intro-backdrop'

      const typer = document.createElement('span')
      typer.className = 'intro-typer'
      typer.style.fontFamily = style.fontFamily
      typer.style.fontSize = style.fontSize
      typer.style.fontWeight = style.fontWeight
      typer.style.lineHeight = style.lineHeight
      typer.style.letterSpacing = style.letterSpacing
      typer.style.color = style.color

      const text = document.createElement('span')
      const cursor = document.createElement('span')
      cursor.className = 'intro-cursor'
      typer.append(text, cursor)
      curtain.append(backdrop, typer)
      document.body.append(curtain)

      text.textContent = fullText
      const width = typer.getBoundingClientRect().width
      const height = typer.getBoundingClientRect().height
      text.textContent = ''

      const finalLeft = h1Rect.right - width
      const finalTop = h1Rect.top + (h1Rect.height - height) / 2
      const scale = 1.32
      const startLeft = (window.innerWidth - width * scale) / 2
      const startTop = (window.innerHeight - height * scale) / 2
      const dx = startLeft - finalLeft
      const dy = startTop - finalTop

      typer.style.left = finalLeft + 'px'
      typer.style.top = finalTop + 'px'
      typer.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`

      await sleep(450)

      const comma = fullText.indexOf(',')
      const pauseAt = comma === -1 ? fullText.length : comma + 1

      async function typeChars(chars) {
        for (let i = 0; i < chars.length; i++) {
          if (i > 0) await sleep(75 + Math.random() * 45)
          text.textContent += chars[i]
        }
      }

      await typeChars(fullText.slice(0, pauseAt))
      await sleep(1200)
      await typeChars(fullText.slice(pauseAt))
      await sleep(320)

      if (done) return
      cursor.remove()

      html.classList.add('intro-reveal')

      backdrop.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 600,
        easing: 'ease-out',
        fill: 'forwards',
      })

      const flight = typer.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
          { transform: 'translate(0px, 0px) scale(1)' },
        ],
        { duration: 720, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
      )

      await flight.finished
      clearTimeout(watchdog)
      cleanup()
    } catch (e) {
      clearTimeout(watchdog)
      cleanup()
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run)
  } else {
    run()
  }
})()
