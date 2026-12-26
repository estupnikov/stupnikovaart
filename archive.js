function showPhoto(button) {
  const img = button.querySelector('img').cloneNode()
  img.loading = 'eager'
  const box = document.getElementById('box')
  document.getElementById('cap').textContent = button.nextElementSibling.textContent
  document.getElementById('inside').replaceChildren(img)
  box.className = 'full'
  box.showModal()
}
document.querySelectorAll('video').forEach(player => {
  player.addEventListener('play', () => {
    document.querySelectorAll('video').forEach(other => { if (other !== player) other.pause() })
  })
})
