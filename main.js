const containerPosts = document.getElementById('posts-container');

if (containerPosts) {
  const posts = ['post1.html', 'post2.html', 'post3.html'].reverse();
  posts.forEach(file => {
    fetch(`posts/${file}`)
      .then(response => {
        if (!response.ok) throw new Error(`Could not load ${file}`);
        return response.text();
      })
      .then(html => {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = html;
        containerPosts.appendChild(wrapper);
        setupPostInteractions(wrapper);
      })
      .catch(error => console.error(error));
  });
}

function setupPostInteractions(wrapper) {
  const likeButtons = wrapper.querySelectorAll(".like-button");

  likeButtons.forEach(button => {
    const postId = button.dataset.post;
    const heart = button.querySelector(".heart");
    const count = button.querySelector(".like-count");

    let likeCount = parseInt(localStorage.getItem(`likecount-${postId}`)) || 0;
    const storedLiked = localStorage.getItem(`liked-${postId}`) === "true";
    count.textContent = likeCount;

    if (storedLiked) {
      button.classList.add("liked");
      heart.textContent = "❤︎";
    }

    button.addEventListener("click", () => {
      if (!button.classList.contains("liked")) {
        likeCount++;
        count.textContent = likeCount;
        button.classList.add("liked");
        heart.textContent = "❤︎";
        localStorage.setItem(`liked-${postId}`, "true");
        localStorage.setItem(`likecount-${postId}`, likeCount);
      }
    });
  });

  if (localStorage.getItem('darkMode') === 'enabled') {
    wrapper.querySelectorAll('.post').forEach(post => post.classList.add('dark-mode'));
    wrapper.querySelectorAll('.like-button').forEach(btn => btn.classList.add('dark-mode'));
  }
}

function toggleSidebar() {
  const sidebars = document.querySelectorAll('.sidebar');
  sidebars.forEach(sidebar => sidebar.classList.toggle('show'));
}

let lastScrollY = window.scrollY;
const topbar = document.querySelector('.mobile-topbar');

window.addEventListener('scroll', () => {
  if (!topbar) return;
  if (window.scrollY <= 0) topbar.style.top = '0';
  else if (window.scrollY > lastScrollY) topbar.style.top = '-80px';
  else topbar.style.top = '0';
  lastScrollY = window.scrollY;
});

const scrollToTopBtn = document.getElementById("scrollToTopBtn");

window.addEventListener("scroll", () => {
  if (!scrollToTopBtn) return;
  if (window.scrollY > 200) scrollToTopBtn.classList.add("show");
  else scrollToTopBtn.classList.remove("show");
});

scrollToTopBtn?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem('darkMode') === 'enabled') enableDarkMode();

  const darkModeToggle = document.getElementById('darkModeToggle');
  if (darkModeToggle) {
    darkModeToggle.addEventListener('click', () => {
      if (document.body.classList.contains('dark-mode')) disableDarkMode();
      else enableDarkMode();
    });
  }

  const hamburger = document.querySelector(".hamburger-menu");
  if (hamburger) {
    hamburger.addEventListener("click", toggleSidebar);
  }

  const container = document.getElementById("galleryContainer");
  if (!container) return;

  const wrappers = Array.from(container.querySelectorAll(".cd-wrapper"));
  const playPauseBtn = document.getElementById("playPauseBtn");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const skipStart = document.getElementById("skipStart");
  const skipEnd = document.getElementById("skipEnd");

  let isPlaying = false;
  let currentIndex = 0;
  let programmaticScroll = false;
  let programmaticTimer = null;

  wrappers.forEach((wrapper, i) => {
    if (!wrapper.dataset.cdIndex) wrapper.dataset.cdIndex = i;
  });

  function updateActive() {
    wrappers.forEach((w, i) => {
      if (i === currentIndex) w.classList.add("active");
      else w.classList.remove("active");

      const newLabel = w.querySelector(".new-label");
      const comingLabel = w.querySelector(".coming-label");
      if (newLabel) newLabel.style.opacity = i === currentIndex ? "1" : "0";
      if (comingLabel) comingLabel.style.opacity = i === currentIndex ? "1" : "0";
    });
  }

  function scrollToIndex(index, smooth = true) {
    if (index < 0) index = 0;
    if (index >= wrappers.length) index = wrappers.length - 1;
    currentIndex = index;

    const wrapper = wrappers[currentIndex];
    if (!wrapper) return;

    programmaticScroll = true;
    clearTimeout(programmaticTimer);
    programmaticTimer = setTimeout(() => { programmaticScroll = false; }, 700);

    container.scrollTo({
      left: wrapper.offsetLeft - (container.clientWidth / 2 - wrapper.clientWidth / 2),
      behavior: smooth ? "smooth" : "auto"
    });

    updateActive();
  }

  container.addEventListener("scrollend", () => {
    programmaticScroll = false;
    clearTimeout(programmaticTimer);
  });

  function handleButton(action) {
    switch (action) {
      case "playPauseBtn":
        isPlaying = !isPlaying;
        playPauseBtn.src = isPlaying ? "../images/pause.png" : "../images/play.png";
        const link = wrappers[currentIndex].querySelector("a")?.href;
        if (isPlaying && link) window.location.href = link;
        break;

      case "prevBtn":
        scrollToIndex(currentIndex - 1);
        break;

      case "nextBtn":
        scrollToIndex(currentIndex + 1);
        break;

      case "skipStart":
        scrollToIndex(0);
        break;

      case "skipEnd":
        scrollToIndex(wrappers.length - 1);
        break;
    }
  }

  [playPauseBtn, prevBtn, nextBtn, skipStart, skipEnd].forEach(btn => {
    if (!btn) return;
    btn.addEventListener("click", () => handleButton(btn.id));
  });

  scrollToIndex(currentIndex, false);

  container.addEventListener("scroll", () => {
    if (programmaticScroll) return;
    const containerCenter = container.scrollLeft + container.clientWidth / 2;
    let nearestIndex = 0;
    let minDistance = Infinity;

    wrappers.forEach((w, i) => {
      const wrapperCenter = w.offsetLeft + w.clientWidth / 2;
      const distance = Math.abs(containerCenter - wrapperCenter);
      if (distance < minDistance) {
        minDistance = distance;
        nearestIndex = i;
      }
    });

    if (nearestIndex !== currentIndex) {
      currentIndex = nearestIndex;
      updateActive();
    }
  });
});

function enableDarkMode() {
  document.body.classList.add('dark-mode');
  document.querySelector('.content')?.classList.add('dark-mode');
  document.querySelectorAll('.sidebar').forEach(el => el.classList.add('dark-mode'));
  document.querySelectorAll('.post').forEach(el => el.classList.add('dark-mode'));
  document.querySelectorAll('.logo').forEach(el => el.classList.add('dark-mode'));
  document.querySelectorAll('.site-title').forEach(el => el.classList.add('dark-mode'));
  document.querySelectorAll('.like-button').forEach(el => el.classList.add('dark-mode'));
  document.getElementById('scrollToTopBtn')?.classList.add('dark-mode');
  localStorage.setItem('darkMode', 'enabled');
}

function disableDarkMode() {
  document.body.classList.remove('dark-mode');
  document.querySelector('.content')?.classList.remove('dark-mode');
  document.querySelectorAll('.sidebar').forEach(el => el.classList.remove('dark-mode'));
  document.querySelectorAll('.post').forEach(el => el.classList.remove('dark-mode'));
  document.querySelectorAll('.logo').forEach(el => el.classList.remove('dark-mode'));
  document.querySelectorAll('.site-title').forEach(el => el.classList.remove('dark-mode'));
  document.querySelectorAll('.like-button').forEach(el => el.classList.remove('dark-mode'));
  document.getElementById('scrollToTopBtn')?.classList.remove('dark-mode');
  localStorage.setItem('darkMode', 'disabled');
}