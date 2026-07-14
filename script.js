const products = [
  {id:1,name:'Journey Together',set:'Scarlet & Violet',type:'new',label:'New',soft:'#dce9ff',accent:'#4383e8',pack:'linear-gradient(145deg,#183b8f,#4b93ef,#14275e)'},
  {id:2,name:'Prismatic Evolutions',set:'Scarlet & Violet',type:'new',label:'Popular',hot:true,soft:'#f2e3ff',accent:'#a85fda',pack:'linear-gradient(145deg,#58258a,#b96ae0,#351456)'},
  {id:3,name:'Surging Sparks',set:'Scarlet & Violet',type:'new',label:'',soft:'#fff0cd',accent:'#f3a727',pack:'linear-gradient(145deg,#9b3f14,#f2a832,#64200d)'},
  {id:4,name:'Crown Zenith',set:'Sword & Shield',type:'classic',label:'Favourite',soft:'#dff7fa',accent:'#29abc0',pack:'linear-gradient(145deg,#12526d,#32b8c9,#0d314a)'},
  {id:5,name:'Silver Tempest',set:'Sword & Shield',type:'classic',label:'',soft:'#e7eaf0',accent:'#8492a8',pack:'linear-gradient(145deg,#34445e,#8797ad,#202c40)'},
  {id:6,name:'Mystery Mix',set:'Pack Party exclusive',type:'bundle',label:'Surprise!',soft:'#ffe2ea',accent:'#fa6d91',pack:'linear-gradient(145deg,#9b284b,#fa6d91,#63152f)'}
];

const PRICE = 11;
let cart = JSON.parse(localStorage.getItem('pack-party-cart') || '{}');
let filter = 'all';
let search = '';
const $ = selector => document.querySelector(selector);
const money = value => `$${value.toFixed(2)}`;
const styleFor = p => `--soft:${p.soft};--accent:${p.accent};--pack:${p.pack}`;

function visibleProducts() {
  return products.filter(p => (filter === 'all' || p.type === filter) && `${p.name} ${p.set}`.toLowerCase().includes(search));
}

function renderProducts() {
  const list = visibleProducts();
  $('#product-grid').innerHTML = list.map(p => `
    <article class="product-card" style="${styleFor(p)}">
      <div class="product-picture">${p.label ? `<span class="sticker ${p.hot ? 'hot':''}">${p.label}</span>`:''}<div class="product-pack"></div></div>
      <div class="product-info"><span class="product-set">${p.set}</span><h3>${p.name}</h3><p>Sealed booster pack • 10 game cards</p>
      <div class="product-buy"><span class="price">$11 <small>AUD</small></span><button class="add-button" data-add="${p.id}" type="button">ADD +</button></div></div>
    </article>`).join('');
  $('.no-results').hidden = list.length > 0;
}

function entries() {
  return Object.entries(cart).filter(([,qty]) => qty > 0);
}

function subtotal() {
  return entries().reduce((sum,[,qty]) => sum + PRICE * qty, 0);
}

function saveCart() {
  localStorage.setItem('pack-party-cart', JSON.stringify(cart));
  renderCart();
}

function add(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  const toast = $('.toast');
  toast.textContent = `${products.find(p => p.id === id).name} added!`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1500);
}

function renderCart() {
  const items = entries();
  $('.cart-count').textContent = items.reduce((sum,[,qty]) => sum + qty, 0);
  $('.empty-bag').hidden = items.length > 0;
  $('.cart-bottom').hidden = items.length === 0;
  $('.cart-list').innerHTML = items.map(([id,qty]) => {
    const p = products.find(item => item.id === Number(id));
    return `<div class="cart-row" style="${styleFor(p)}"><div class="cart-thumb"></div><div><h3>${p.name}</h3><p>${money(PRICE * qty)}</p><div class="qty"><button data-change="-1" data-id="${id}">−</button><span>${qty}</span><button data-change="1" data-id="${id}">+</button></div></div><button class="remove" data-remove="${id}" aria-label="Remove ${p.name}">×</button></div>`;
  }).join('');
  $('.cart-subtotal strong').textContent = money(subtotal());
}

function openLayer(name, open) {
  $(name).classList.toggle('open', open);
  $(name).setAttribute('aria-hidden', !open);
  $('.shade').classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

function checkoutTotals() {
  const sub = subtotal();
  const shipping = sub > 30 ? 0 : 2;
  return {sub, shipping, total:sub + shipping};
}

function renderCheckout() {
  const totals = checkoutTotals();
  $('.order-items').innerHTML = entries().map(([id,qty]) => {
    const p = products.find(item => item.id === Number(id));
    return `<div class="order-item" style="${styleFor(p)}"><div class="order-item-img"><span>${qty}</span></div><div><strong>${p.name}</strong><small>${p.set}</small></div><b>${money(PRICE * qty)}</b></div>`;
  }).join('');
  $('.order-subtotal').textContent = money(totals.sub);
  $('.order-shipping').textContent = totals.shipping ? money(totals.shipping) : 'FREE';
  $('.order-total b').textContent = money(totals.total);
  $('.place-order strong').textContent = money(totals.total);
}

$('#product-grid').addEventListener('click', e => { const button=e.target.closest('[data-add]'); if(button) add(Number(button.dataset.add)); });
$('.add-mystery').addEventListener('click', () => add(6));
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => { $('.filter.active').classList.remove('active'); button.classList.add('active'); filter=button.dataset.filter; renderProducts(); }));
$('#search').addEventListener('input', e => { search=e.target.value.trim().toLowerCase(); renderProducts(); });
$('.cart-trigger').addEventListener('click', () => openLayer('.cart',true));
$('.drawer-close').addEventListener('click', () => openLayer('.cart',false));
$('.cart-list').addEventListener('click', e => {
  const change=e.target.closest('[data-change]');
  const remove=e.target.closest('[data-remove]');
  if(change){ const id=change.dataset.id; cart[id]+=Number(change.dataset.change); if(cart[id]<=0) delete cart[id]; saveCart(); }
  if(remove){ delete cart[remove.dataset.remove]; saveCart(); }
});
$('.checkout-trigger').addEventListener('click', () => { openLayer('.cart',false); renderCheckout(); $('#checkout-form').hidden=false; $('.order-side').hidden=false; $('.success').hidden=true; openLayer('.checkout',true); });
$('.checkout-close').addEventListener('click', () => openLayer('.checkout',false));
$('.shade').addEventListener('click', () => { openLayer('.cart',false); openLayer('.checkout',false); });
document.addEventListener('keydown', e => { if(e.key==='Escape'){ openLayer('.cart',false); openLayer('.checkout',false); } });
$('#checkout-form').addEventListener('submit', e => {
  e.preventDefault();
  if(!e.currentTarget.reportValidity()) return;
  const data=new FormData(e.currentTarget);
  const order={number:`PP-${Date.now().toString().slice(-6)}`,email:data.get('email'),items:{...cart},total:checkoutTotals().total,date:new Date().toISOString()};
  localStorage.setItem('pack-party-last-order',JSON.stringify(order));
  cart={}; saveCart();
  e.currentTarget.hidden=true;
  $('.order-side').hidden=true;
  $('.order-number').textContent=`#${order.number}`;
  $('.success').hidden=false;
});
$('.done-button').addEventListener('click', () => { $('#checkout-form').reset(); $('.order-side').hidden=false; openLayer('.checkout',false); $('#packs').scrollIntoView({behavior:'smooth'}); });

renderProducts();
renderCart();
