'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const toggle = one('.toggle'), nav = one('#nav');
const menuMode = matchMedia('(max-width:900px)');
function menu(open) {
  toggle.hidden = !menuMode.matches;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  nav.classList.toggle('open', open);
}
nav.classList.add('enhanced');
menu(false);
toggle.addEventListener('click', () => menu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener('click', e => {
  if (!e.target.closest('header') && nav.classList.contains('open')) menu(false);
});
if (menuMode.addEventListener) menuMode.addEventListener('change', () => menu(false));
else menuMode.addListener(() => menu(false));

const viewer = one('dialog');
if (viewer && viewer.showModal) {
  all('[data-view]').forEach(link => link.addEventListener('click', e => {
    if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    const picture = one('img', viewer);
    picture.src = link.href;
    picture.alt = one('img', link).alt;
    viewer.showModal();
  }));
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
}
const find = one('#find');
if (find) {
  find.hidden = false;
  const cards = all('.people article');
  one('input',find).addEventListener('input', e => {
    const query = e.target.value.replace(/\s/g,'').normalize('NFC');
    let count = 0;
    for (const card of cards) {
      const key = [one('h3',card),one('a',card)].map(el=>el.textContent.replace(/\s/g,''));
      card.hidden = !key.some(k=>k.includes(query));
      if (!card.hidden) count++;
    }
    one('#matches').textContent = !query ? '' : count ? '친구 '+count+'명을 찾았어요.' : '일치하는 친구가 없어요. 이름이나 빵 이름을 짧게 입력해 보세요.';
  });
}
const practice = one('#practice');
if (practice) {
  practice.hidden = false;
  const pick = one('#target'), result = one('#feedback');
  const parts = all('[data-ing]'), breads = all('[data-mix]');
  const labels = parts.map(b=>b.firstChild.textContent.trim());
  let moves = [];
  const counts = () => parts.map((_,i)=>moves.filter(n=>n===i).length);
  function refresh(reset=false) {
    if (reset) moves = [];
    const amounts = counts();
    parts.forEach((b,i) => {
      one('b',b).textContent = amounts[i];
      b.classList.toggle('used',amounts[i]>0);
    });
    result.textContent = moves.length ? '지금까지 재료를 '+moves.length+'번 넣었어요.' : '재료를 골라 주세요.';
    one('#undo').disabled = one('#clear').disabled = !moves.length;
  }
  pick.addEventListener('change',()=>refresh(true));
  parts.forEach((b,i)=>b.addEventListener('click',()=>{
    if (moves.length >= 30) { result.textContent = '재료가 너무 많아요. 배합을 확인한 뒤 한 번 취소하거나 초기화하세요.'; return; }
    moves.push(i);
    refresh();
  }));
  one('#undo').addEventListener('click',()=>{moves.pop();refresh();});
  one('#clear').addEventListener('click',()=>refresh(true));
  one('#check').addEventListener('click',()=>{
    const goal = breads[Number(pick.value)].dataset.mix.split(',').map(Number);
    const hints = counts().map((n,i)=>{
      const diff = n - goal[i];
      return diff ? labels[i]+' '+Math.abs(diff)+'번 '+(diff > 0 ? '초과' : '부족') : '';
    }).filter(Boolean);
    result.textContent = hints.length ? hints.join(' · ') : '정확해요! '+pick.selectedOptions[0].textContent+' 기본 배합 완성.';
  });
  all('.rehearse').forEach(link=>{
    link.hidden=false;
    link.addEventListener('click',()=>{
      pick.value = link.dataset.index;
      refresh(true);
      setTimeout(()=>pick.focus({preventScroll:true}),0);
    });
  });
  refresh(true);
  if (location.hash === '#practice') practice.scrollIntoView();
}

