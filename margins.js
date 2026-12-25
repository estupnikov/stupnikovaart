function showMargin(id) {
  const panel = document.getElementById(id)
  if (!panel || !panel.matches('.journal details')) return
  panel.open = true
  panel.querySelector('summary').focus({preventScroll:true})
  panel.scrollIntoView({block:'start'})
}
document.querySelectorAll('[data-margin]').forEach(link => {
  link.addEventListener('click', () => showMargin(link.dataset.margin))
})
window.addEventListener('hashchange', () => showMargin(location.hash.slice(1)))
showMargin(location.hash.slice(1))
