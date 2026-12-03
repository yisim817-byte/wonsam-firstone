const filmDialog = document.querySelector("#project-film");
const projectVideo = filmDialog.querySelector("video");
const siteHeader = document.querySelector(".top-nav");
const hero = document.querySelector(".first-hero");
new IntersectionObserver(
  ([entry]) => siteHeader.classList.toggle("past-cover", !entry.isIntersecting),
  { rootMargin: "-64px 0px 0px 0px" }
).observe(hero);

document.querySelector("#film-open").addEventListener("click", () => {
  filmDialog.showModal();
  projectVideo.play().catch(() => {});
});

document
  .querySelector("#film-close")
  .addEventListener("click", () => filmDialog.close());
filmDialog.addEventListener("close", () => projectVideo.pause());
