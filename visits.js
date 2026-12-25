// Keep in-page notes out of the trail between paintings.
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = event.target.closest('a')
  if (!link) return
  if (link.matches('[data-back]')) {
    if (!document.referrer) return
    const previous = new URL(document.referrer)
    if (previous.origin !== location.origin || !previous.pathname.startsWith(new URL('.',location.href).pathname)) return
    if (window.navigation ? navigation.canGoBack : history.length > 1) {
      event.preventDefault()
      history.back()
    }
    return
  }
  if (!link.getAttribute('href')?.startsWith('#')) return
  const target = document.getElementById(link.hash.slice(1))
  if (!target) return
  event.preventDefault()
  history.replaceState(history.state, '', link.hash)
  target.tabIndex = -1
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
})
