import * as THREE from "three";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const canvas = document.getElementById('bg');
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  canvas: canvas
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio || 1);

const textureLoader = new THREE.TextureLoader();
const earthTexture = textureLoader.load('img/earth.jpg');
const earthGeometry = new THREE.SphereGeometry(1.15, 64, 64);
const earthMaterial = new THREE.MeshStandardMaterial({
  map: earthTexture,
  roughness: 1,
  metalness: 0
});
const earth = new THREE.Mesh(earthGeometry, earthMaterial);
scene.add(earth);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.05);
directionalLight.position.set(5, 3, 5);
scene.add(directionalLight);

const starsGroup = new THREE.Group();
const starsGeometry = new THREE.SphereGeometry(0.02, 8, 8);
const starsMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
for (let i = 0; i < 220; i++) {
  const star = new THREE.Mesh(starsGeometry, starsMaterial);
  star.position.set(
    (Math.random() - 0.5) * 60,
    (Math.random() - 0.5) * 60,
    (Math.random() - 0.5) * 60
  );
  star.material.opacity = 0.85;
  star.material.transparent = true;
  starsGroup.add(star);
}
scene.add(starsGroup);

camera.position.z = 4;

function animateBackground() {
  requestAnimationFrame(animateBackground);
  earth.rotation.y += 0.003;
  starsGroup.rotation.x += 0.0005;
  starsGroup.rotation.y += 0.0008;
  starsGroup.children.forEach((star, index) => {
    const speed = 0.0002 + (index % 10) * 0.00002;
    star.position.y += Math.sin(Date.now() * 0.0003 + index) * speed;
    star.position.x += Math.cos(Date.now() * 0.00025 + index) * speed;
  });
  renderer.render(scene, camera);
}

animateBackground();

const navbar = document.querySelector('.navbar');
const progressBar = document.getElementById('scroll-progress');
const backToTop = document.querySelector('.back-to-top');
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
const animatedItems = document.querySelectorAll('[data-animate]');

const handleScroll = () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${percent}%`;

  navbar.classList.toggle('scrolled', scrollTop > 40);
  backToTop.classList.toggle('d-none', scrollTop < 500);

  sections.forEach((section) => {
    const top = section.offsetTop - 140;
    const bottom = top + section.offsetHeight;
    if (scrollTop >= top && scrollTop < bottom) {
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${section.id}`);
      });
    }
  });

  animatedItems.forEach((item, index) => {
    const rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight - 120) {
      setTimeout(() => item.classList.add('visible'), index * 80);
    }
  });
};

window.addEventListener('scroll', handleScroll);
window.addEventListener('load', handleScroll);
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    const navbarCollapse = document.querySelector('.navbar-collapse');
    if (navbarCollapse.classList.contains('show')) {
      const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navbarCollapse);
      bsCollapse.hide();
    }
  });
});

backToTop.addEventListener('click', (event) => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
