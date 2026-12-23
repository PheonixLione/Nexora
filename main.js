const header = document.querySelector('.masthead')
const menuToggle = document.querySelector('.menu-toggle')
const nav = document.querySelector('#main-nav')
const links = [...nav.querySelectorAll('a')]
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function showChange(element, delay = 0) {
  if (reducedMotion.matches) return
  element.getAnimations().forEach(animation => animation.cancel())
  element.animate(
    [{ opacity: 0, translate: '0 7px' }, { opacity: 1, translate: '0 0' }],
    { duration: 320, delay, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' }
  )
}

function setMenu(open) {
  header.classList.toggle('menu-open', open)
  menuToggle.setAttribute('aria-expanded', String(open))
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  if (open) links[0].focus({ preventScroll: true })
}

menuToggle.addEventListener('click', () => setMenu(!header.classList.contains('menu-open')))
document.addEventListener('click', event => {
  if (header.classList.contains('menu-open') && !menuToggle.contains(event.target)) setMenu(false)
})
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('menu-open')) {
    setMenu(false)
    menuToggle.focus()
  }
})

const sections = links.map(link => document.querySelector(link.hash))

function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 10)
  const visible = sections.findLastIndex(section => section.getBoundingClientRect().top <= window.innerHeight * 0.35)
  if (links[visible]?.hasAttribute('aria-current')) return
  links.forEach((link, index) => {
    if (index === visible) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}

updateHeader()
window.addEventListener('scroll', updateHeader, { passive: true })
window.addEventListener('resize', updateHeader)
window.matchMedia('(max-width: 920px)').addEventListener('change', () => setMenu(false))

// Keep the active tab and the displayed example in sync for keyboard and pointer input.
const tabs = [...document.querySelectorAll('[role=tab]')]
function selectTab(selected) {
  tabs.forEach(tab => {
    const active = tab === selected
    tab.setAttribute('aria-selected', String(active))
    tab.tabIndex = active ? 0 : -1
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active
  })
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab))
  tab.addEventListener('keydown', event => {
    const destinations = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }
    const next = tabs[destinations[event.key]]
    if (!next) return
    event.preventDefault()
    next.focus()
    selectTab(next)
  })
})

// Each example uses local sample data.
const conversations = {
  delivery: ['Where’s my order?', 'Order #1048 is out for delivery. Your parcel should arrive today between 2 and 4 pm.'],
  returns: ['Can I return an item?', 'Yes. You have 30 days from delivery. Select the item in your orders to get a prepaid return label.'],
  receipt: ['Where can I get a receipt?', 'Open order #1048 in your account and choose “Download receipt” to save a PDF.'],
}

document.querySelectorAll('[data-question]').forEach(button => {
  button.addEventListener('click', () => {
    const [question, answer] = conversations[button.dataset.question]
    document.querySelector('#question').textContent = question
    document.querySelector('#answer').textContent = answer
    showChange(document.querySelector('#question'))
    showChange(document.querySelector('#answer'), 110)
    document.querySelectorAll('[data-question]').forEach(option => {
      option.setAttribute('aria-pressed', String(option === button))
    })
  })
})

const checkInvoice = document.querySelector('#check-invoice')
const invoiceResult = document.querySelector('#invoice-result')
checkInvoice.addEventListener('click', () => {
  const checked = invoiceResult.classList.toggle('checked')
  invoiceResult.textContent = checked
    ? 'Flagged for review. The invoice is £40 over the order total.'
    : 'Ready to check against the purchase order.'
  checkInvoice.textContent = checked ? 'Reset example' : 'Check invoice'
  showChange(invoiceResult)
})

const deliveries = {
  shipped: [192, 215, 182, 233, 274, 162, 126],
  delayed: [5, 9, 13, 4, 3, 7, 6],
}
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const chartOptions = document.querySelectorAll('[data-chart]')
function showChart(button) {
  const values = deliveries[button.dataset.chart]
  const peak = Math.max(...values)
  document.querySelector('#total').textContent = values.reduce((a, b) => a + b).toLocaleString('en-GB')
  document.querySelector('#metric').textContent = 'orders ' + button.textContent.toLowerCase()
  const chart = document.querySelector('#chart')
  values.forEach((value, i) => {
    let bar = chart.children[i]
    if (!bar) {
      bar = document.createElement('li')
      bar.append(document.createElement('span'), days[i])
      chart.append(bar)
    }
    bar.dataset.value = value
    bar.setAttribute('aria-label', days[i] + ', ' + value + ' orders')
    bar.style.setProperty('--size', (value / peak * 62) + '%')
    bar.classList.toggle('peak', value === peak)
  })
  chartOptions.forEach(option => option.setAttribute('aria-pressed', String(option === button)))
}
chartOptions.forEach(button => button.addEventListener('click', () => showChart(button)))
showChart(chartOptions[0])

// Native dialogs provide focus trapping, Escape and focus restoration.
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
})
document.querySelectorAll('[data-dialog]').forEach(button => {
  button.addEventListener('click', () => {
    const dialog = document.getElementById(button.dataset.dialog)
    dialog.showModal()
    dialog.scrollTop = 0
  })
})

const contact = document.querySelector('#contact')
const form = document.querySelector('#brief')
const prepared = document.querySelector('#prepared')
const download = document.querySelector('#download')

function editEnquiry() {
  form.hidden = false
  prepared.hidden = true
  contact.scrollTop = 0
  if (download.hasAttribute('href')) {
    URL.revokeObjectURL(download.href)
    download.removeAttribute('href')
  }
}

document.querySelectorAll('[data-contact]').forEach(button => {
  button.setAttribute('aria-haspopup', 'dialog')
  button.addEventListener('click', () => {
    button.closest('dialog')?.close()
    if (button.dataset.contact) form.elements.interest.value = button.dataset.contact
    contact.showModal()
    contact.scrollTop = 0
  })
})
contact.addEventListener('close', editEnquiry)
form.elements.message.addEventListener('input', event => {
  event.target.setCustomValidity(event.target.value.trim() ? '' : 'Please add your project details.')
})
form.addEventListener('submit', event => {
  event.preventDefault()
  const data = new FormData(form)
  const summary = [
    data.get('name').trim(),
    data.get('email').trim(),
    '',
    data.get('interest'),
    data.get('message').trim()
  ].join('\n')
  document.querySelector('#brief-text').textContent = summary
  const file = new Blob(['NEXORA — Project enquiry\n\n', summary], { type: 'text/plain;charset=utf-8' })
  download.href = URL.createObjectURL(file)
  form.hidden = true
  prepared.hidden = false
  prepared.querySelector('h3').focus()
  contact.scrollTop = 0
})
document.querySelector('#edit').addEventListener('click', () => {
  editEnquiry()
  form.elements.name.focus()
})

// Reveal individual items once, without holding the page back on anchor jumps.
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      target.classList.remove('pending')
      target.classList.add('arrived')
      observer.unobserve(target)
    }
  }, { rootMargin: '0px 0px -4%' })
  const items = document.querySelectorAll(
    '.stack, .section .overline, .section .title, .intro-copy, .tabs, .solution, .services-list, .project, .team, .closing .container'
  )
  items.forEach(item => {
    item.classList.add('pending')
    observer.observe(item)
  })
}

// Small depth adjustment on fine pointers only. Touch scrolling stays native.
const hero = document.querySelector('.hero')
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
hero.addEventListener('pointermove', event => {
  if (reducedMotion.matches || !finePointer.matches) return
  const rect = hero.getBoundingClientRect()
  const y = (event.clientY - rect.top) / rect.height - .5
  const x = (event.clientX - rect.left) / rect.width - .5
  hero.style.setProperty('--drift', (y * 16 + x * 8).toFixed(1) + 'px')
})
hero.addEventListener('pointerleave', () => hero.style.removeProperty('--drift'))
