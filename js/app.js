import {activeProducts,renderFilters,selectProducts,renderCard} from './catalogo.js';
import {makeCart} from './pedido.js';
const $=id=>document.getElementById(id);let timeout;
function notify(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').hidden=true,2600);}
function openZoom(title,src){$('zoom-title').textContent=title;$('zoom-img').src=src;$('zoom-img').alt='Ficha de '+title;$('zoom').showModal();}
function setupDialogs(){for(const [dialog,close] of [['cart','close-cart'],['zoom','close-zoom']]){const d=$(dialog);$(close).onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});} $('open-cart').onclick=()=>$('cart').showModal();$('collection-zoom').onclick=()=>openZoom('Línea de gomitas','imagenes/banners/linea-gomitas.webp');}
setupDialogs();$('year').textContent=String(new Date().getFullYear());
async function getJSON(path){const r=await fetch(path,{cache:'no-store'});if(!r.ok)throw new Error(path);return r.json();}
async function start(){try{const [raw,settings]=await Promise.all([getJSON('datos/productos.json'),getJSON('datos/configuracion.json')]);const products=activeProducts(raw);let current='todos';let refreshCardQuantities=()=>{};const cart=makeCart(products,settings,{count:$('cart-count'),total:$('cart-total'),items:$('cart-items'),totals:$('totals'),checkout:$('checkout'),copy:$('copy-order'),clear:$('clear-cart'),notify,onChange:()=>refreshCardQuantities()});
 const contact=!settings.modoDemo&&/^\d{10,15}$/.test(settings.whatsapp)?'https://wa.me/'+settings.whatsapp+'?text='+encodeURIComponent('Hola, BROTA VITAL. Quisiera información sobre sus productos.'):null;
 $('demo-note').hidden=!settings.modoDemo;
 if(contact){for(const id of ['hero-link','footer-contact']){const a=$(id);a.href=contact;a.target='_blank';a.rel='noopener noreferrer';}$('footer-contact').textContent='WhatsApp';$('floating-contact').hidden=false;$('floating-contact').onclick=()=>window.open(contact,'_blank','noopener,noreferrer');}
 function renderProductCards(){const list=selectProducts(products,current,$('search').value,$('sort').value);$('products').replaceChildren(...list.map(p=>renderCard(p,settings,cart.add,openZoom,cart.getQuantity,cart.setQuantity)));$('results').textContent=list.length+' '+(list.length===1?'producto':'productos');$('no-results').hidden=list.length>0;}
 refreshCardQuantities=()=>{$('products').querySelectorAll('.product').forEach(card=>{if(typeof card.refreshQuantity==='function')card.refreshQuantity();});};
 function update(){renderFilters($('filters'),current,id=>{current=id;update();});renderProductCards();}
 $('search').addEventListener('input',update);$('sort').addEventListener('change',update);$('reset').onclick=()=>{current='todos';$('search').value='';$('sort').value='original';update();};$('view-gummies').onclick=()=>{current='gomitas';$('search').value='';update();location.hash='catalogo';};update();
 }catch(error){console.error(error);$('results').textContent='Catálogo no disponible';$('error').hidden=false;$('error').textContent=location.protocol==='file:'?'Abre la tienda desde un servidor local o alojamiento web (no directamente desde el archivo index.html). Consulta el manual.':'No se pudo cargar el catálogo. Revisa los archivos JSON y vuelve a cargar la página.';}}
start();
