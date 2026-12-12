
//   id matches the id of the <article> in design.html.
const works = [
  { id: 'horse-calendar',      year: 2025, type: 'Art & Design',          software: ['Illustrator'] },
  { id: '2026-goals',          year: 2026, type: 'Art & Design',          software: ['Illustrator'] },
  { id: 'manchild',            year: 2025, type: 'Art & Design',          software: ['Illustrator'] },
  { id: 'bewitched',           year: 2026, type: 'Art & Design',     software: ['Photoshop'] },
  { id: 'come-eat',            year: 2025, type: 'Art & Design',          software: ['Illustrator'] },
  { id: 'valentine',           year: 2025, type: 'Art & Design',          software: ['Illustrator'] },
  { id: 'birthday-invites',    year: 2025, type: 'Art & Design',      software: [] },
  { id: 'last-spring-concert', year: 2024, type: 'Art & Design',          software: [] },
  { id: 'paper-sons',          year: 2025, type: 'UX/UI',        software: [] },
  { id: 'mediaartx',           year: 2026, type: 'Social Graphics', software: [] },
];

const state = {
  type: 'All',
  software: 'All',
  sort: 'Featured',
};


const nav = document.querySelector('nav');
const pieces = document.querySelector('.pieces');
const sideList = document.querySelector('.side-list');
const filterBar = document.querySelector('.filter-bar');
const sortMenu = document.querySelector('#sort');


function getTypes() {
  const types = ['All'];
  for (let i = 0; i < works.length; i++) {
    if (!types.includes(works[i].type)) {
      types.push(works[i].type);
    }
  }
  return types;
}

function getSoftware() {
  const software = ['All'];
  for (let i = 0; i < works.length; i++) {
    for (let j = 0; j < works[i].software.length; j++) {
      if (!software.includes(works[i].software[j])) {
        software.push(works[i].software[j]);
      }
    }
  }
  return software;
}

function makeButtons(rowId, key, options) {
  const row = document.querySelector('#' + rowId);

  let html = '';
  for (let i = 0; i < options.length; i++) {
    html += `<button type="button" class="chip">${options[i]}</button>`;
  }
  row.innerHTML = html;

  const buttons = row.querySelectorAll('button');
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function () {
      state[key] = buttons[i].textContent;
      render();
      animateIn();
    });
  }
}

function highlight(rowId, key) {
  const buttons = document.querySelectorAll('#' + rowId + ' button');
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].classList.toggle('is-active', buttons[i].textContent === state[key]);
  }
}


function render() {
  
  const list = works.slice();
  if (state.sort === 'Newest') {
    list.sort(function (a, b) { return b.year - a.year; });
  } else if (state.sort === 'Oldest') {
    list.sort(function (a, b) { return a.year - b.year; });
  }

  for (let i = 0; i < list.length; i++) {
    const work = list[i];

    const typeOK = state.type === 'All' || work.type === state.type;
    const softwareOK = state.software === 'All' || work.software.includes(state.software);
    const visible = typeOK && softwareOK;
    const article = document.getElementById(work.id);
    article.classList.toggle('is-hidden', !visible);
    pieces.append(article); 
    const item = document.querySelector('.side-list a[href="#' + work.id + '"]').parentElement;
    item.classList.toggle('is-hidden', !visible);
    sideList.append(item);

  }

  highlight('row-type', 'type');
  highlight('row-software', 'software');

  if (window.ScrollTrigger) {
    ScrollTrigger.refresh(); // the page got taller or shorter
  }
}

function animateIn() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !window.gsap) {
    return;
  }
  gsap.from('.piece:not(.is-hidden) > :first-child', {   
    opacity: 0,
    y: 30,
    duration: 0.5,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'all',
  });
}


makeButtons('row-type', 'type', getTypes());
makeButtons('row-software', 'software', getSoftware());

sortMenu.addEventListener('change', function () {
  state.sort = sortMenu.value; // reading the value of an input
  render();
  animateIn();
});
window.addEventListener('hashchange', function () {
  const target = document.getElementById(location.hash.slice(1));
  if (target && target.classList.contains('is-hidden')) {
    state.type = 'All';
    state.software = 'All';
    render();
    target.scrollIntoView();
  }
});

function placeBar() {
  filterBar.style.top = nav.offsetHeight + 'px';
}
placeBar();
window.addEventListener('resize', placeBar);

render();