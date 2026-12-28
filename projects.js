const controls = document.getElementById('project-controls')
const list = document.getElementById('project-list')
const search = document.getElementById('project-search')
const empty = document.getElementById('project-empty')
const count = document.getElementById('project-count')
const buttons = [...document.querySelectorAll('.filter')]
const rows = [...list.children]

let active = 'all'

controls.hidden = false

function apply() {
  const query = search.value.trim().toLowerCase()
  let visible = 0

  for (const row of rows) {
    const matchTag = active === 'all' || row.dataset.category === active
    const matchQuery = !query || row.textContent.toLowerCase().includes(query)
    const show = matchTag && matchQuery

    row.hidden = !show
    if (show) visible += 1
  }

  count.textContent =
    visible === rows.length ? `${visible} project${visible === 1 ? '' : 's'}` : `${visible} of ${rows.length} projects`

  empty.hidden = visible !== 0
}

function setFilter(name) {
  active = name

  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === name))
  }

  try {
    history.replaceState(null, '', name === 'all' ? location.pathname : `#${name}`)
  } catch (e) {}

  apply()
}

for (const button of buttons) {
  button.addEventListener('click', () => setFilter(button.dataset.filter))
}

search.addEventListener('input', apply)

document.addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.target instanceof HTMLInputElement) return
  event.preventDefault()
  search.focus()
})

const hash = location.hash.slice(1)
if (buttons.some((button) => button.dataset.filter === hash)) {
  active = hash
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === hash))
  }
}

apply()
