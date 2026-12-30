'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const toggle = one('.toggle'), nav = one('#nav');
const menuMode = matchMedia('(max-width:900px)');
function menu(open) {
  toggle.hidden = !menuMode.matches;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? (toggle.dataset.close || '메뉴 닫기') : (toggle.dataset.open || '메뉴 열기'));
  nav.classList.toggle('open', open);
}
nav.classList.add('enhanced');
menu(false);
nav.addEventListener('click', e => { if (e.target.closest('a') && nav.classList.contains('open')) menu(false); });
toggle.addEventListener('click', () => menu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener('click', e => {
  if ((!e.target.closest('header') || e.target.closest('header .language')) && nav.classList.contains('open')) menu(false);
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


const jobFilters = one('#team .filters');
if (jobFilters) {
  const bakers = all('.power');
  const filter = button => {
    const job = button.textContent;
    all('button',jobFilters).forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    bakers.forEach(b => b.hidden = job !== '전체' && b.dataset.job !== job);
    one('#found').textContent = job+' · 햄찌 '+bakers.filter(b => !b.hidden).length+'명';
  };
  all('button',jobFilters).forEach(b => b.addEventListener('click', () => filter(b)));
  filter(one('button',jobFilters));
  jobFilters.hidden=false;
}

function nextVisit(visits,heart,delivery,chat) {
  const after = Math.min(100,heart+delivery+chat);
  return {after,loyal:visits+1>=2 && after>=10};
}
function medalResult(goals,oven,topping,inTime,clear,mix,fold,beat,tier) {
  const penalty = Math.min(600,55*clear+125*mix+65*fold+beat);
  const heatLoss = Math.max(0,375-5*oven);
  const orderLoss = topping===150 ? 0 : Math.floor(tier/3)*20;
  const score = inTime ? Math.max(0,Math.min(1000,500+oven+topping-penalty-heatLoss-orderLoss)) : 0;
  const rank = goals.filter(goal => score >= goal).length;
  return {score,rank,penalty,heatLoss,orderLoss};
}
all('.interactive').forEach(panel=>{
  const value = id=>Number(one('#'+id,panel).value);
  function renderResult(title,note) {
    const strong=document.createElement('strong');
    strong.textContent=title;
    one('.receipt',panel).replaceChildren(strong,document.createTextNode(note));
  }
  function compute() {
    all('input[type="range"]',panel).forEach(input => {
      const amount=input.value+input.dataset.unit;
      one('#'+input.id+'Value',panel).textContent=amount;
      input.setAttribute('aria-valuetext',amount);
      all('button',input.parentElement).forEach(b=>{
        b.setAttribute('aria-disabled',String(input.value===(b.dataset.move==='1' ? input.max : input.min)));
      });
    });
    if (one('#bond',panel)) {
      const visits=value('visits'), heart=value('heart');
      const {after,loyal}=nextVisit(visits,heart,value('delivery'),value('chat'));
      const need=[];
      if (!visits) need.push('완료 주문 한 번');
      if (after<10) need.push('호감도 '+(10-after)+'점');
      const status=loyal ? (visits>=2 && heart>=10 ? '단골 유지' : '오늘부터 단골!') : '단골까지 조금 더';
      renderResult('호감도 '+after+'점 · '+status,'이번에 '+(after-heart)+'점 올라요. '+(loyal ? '두 조건을 모두 채웠어요.' : need.join('과 ')+'이 더 필요해요.'));
    } else {
      const goals=one('#event',panel).selectedOptions[0].dataset.goals.split(',').map(Number);
      const entry=one('#event',panel).selectedOptions[0];
      const inTime=value('deadline');
      const {score,rank,penalty,heatLoss,orderLoss}=medalResult(goals,value('oven'),value('topping'),inTime,
        value('clearBowl'),value('wrongMix'),value('fold'),value('beat'),Number(entry.dataset.tier));
      const grade=['메달 없음','동메달','은메달','금메달'];
      if (!inTime) return renderResult('시간 초과 · 0점','시간 안에 심사대에 올려야 해요.');
      const gap=rank===3 ? '금메달 기준을 채웠어요.' : grade[rank+1]+'까지 '+(goals[rank]-score)+'점 남았어요.';
      renderResult(score+'점 · '+grade[rank],'손기술 감점 '+penalty+'점, 가열 추가 감점 '+heatLoss+'점, 주문 불일치 추가 감점 '+orderLoss+'점. '+gap);
    }
  }
  all('[data-move]',panel).forEach(b => b.addEventListener('click',()=>{
    const input=one('input',b.parentElement);
    if (b.getAttribute('aria-disabled')==='true') return;
    input.stepUp(Number(b.dataset.move));
    compute();
  }));
  panel.addEventListener('input',compute);
  panel.addEventListener('change',compute);
  panel.hidden=false;
  compute();
  window.addEventListener('pageshow',compute);
});

