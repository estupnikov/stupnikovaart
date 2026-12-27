function showPhoto(button) {
  const img = button.querySelector("img").cloneNode();
  img.loading = "eager";

  document.getElementById("cap").textContent = button.nextElementSibling.textContent;
  document.getElementById("inside").replaceChildren(img);
  box.className = "full";
  box.showModal();
}
document.querySelectorAll("video").forEach((player) => {
  player.addEventListener("play", () => {
    document.querySelectorAll("video").forEach((other) => {
      if (other !== player) other.pause();
    });
  });
});

const box = document.querySelector("#box");
if (box) {
  document
    .querySelectorAll("[data-photo]")
    .forEach((button) => button.addEventListener("click", () => showPhoto(button)));
  box.querySelector(".close").addEventListener("click", () => box.close());
  box.addEventListener("click", (event) => {
    const rect = box.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      box.close();
  });
}
