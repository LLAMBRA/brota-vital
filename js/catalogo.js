export const categories={todos:'Todos',gomitas:'Gomitas',capsulas:'Cápsulas',polvos:'Polvos',tabletas:'Tabletas'};
export const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const hasPrice=v=>Number.isFinite(v?.precio)&&v.precio>=0;
export const money=n=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n);
export function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;}
export function activeProducts(data){if(!Array.isArray(data))throw new Error('El catálogo debe ser una lista.');return data.filter(p=>p.visible===true&&p.estadoRegistro!=='pendiente'&&p.id&&p.nombre&&p.imagen&&categories[p.categoria]&&p.categoria!=='todos'&&Array.isArray(p.variantes)&&p.variantes.length);}
export function renderFilters(container,current,onClick){container.replaceChildren(...Object.entries(categories).map(([id,name])=>{const b=el('button','tab',name);b.type='button';b.dataset.category=id;b.setAttribute('aria-pressed',String(current===id));b.onclick=()=>onClick(id);return b;}));}
export function selectProducts(products,cat,query,sort){let data=products.filter(p=>(cat==='todos'||p.categoria===cat)&&normalize([p.nombre,p.presentacion,p.descripcion,categories[p.categoria],...p.variantes.map(v=>v.nombre)].join(' ')).includes(normalize(query.trim())));if(sort==='name')data.sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));if(sort.startsWith('price-')){const value=p=>{const x=p.variantes.filter(hasPrice).map(v=>v.precio);return x.length?Math.min(...x):null;};data.sort((a,b)=>{const x=value(a),y=value(b);if(x===null)return y===null?0:1;if(y===null)return -1;return sort==='price-asc'?x-y:y-x;});}return data;}
export function renderCard(p,settings,onAdd,onZoom,getQuantity=()=>0,setQuantity=()=>{}){
 const article=el('article','product');article.dataset.id=p.id;
 const thumb=el('button','product-image');thumb.type='button';thumb.setAttribute('aria-label','Ampliar ficha de '+p.nombre);const img=el('img');img.src=p.imagen;img.alt='Ficha de '+p.nombre;img.loading='lazy';img.width=1451;img.height=2048;thumb.append(img,el('span','zoom-mark','＋'));thumb.onclick=()=>onZoom(p.nombre,p.imagen);
 const body=el('div','product-body');body.append(el('p','category',categories[p.categoria]),el('h3','',p.nombre),el('p','presentation',p.presentacion),el('p','description',p.descripcion));
 let selected=p.variantes[0];if(p.variantes.length>1){const select=el('select','variant');select.setAttribute('aria-label','Presentación de '+p.nombre);for(const v of p.variantes){const o=el('option','',v.nombre);o.value=v.id;select.append(o);}select.onchange=()=>{selected=p.variantes.find(v=>v.id===select.value);updatePrice();renderQuantityControl();};body.append(select);}
 const priceArea=el('div','price-area'),price=el('p','price'),note=el('p','price-note'),lineSubtotal=el('p','price-subtotal');lineSubtotal.hidden=true;priceArea.append(price,note,lineSubtotal);body.append(priceArea);
 const quantityArea=el('div','product-quantity-area');body.append(quantityArea);
 function updateLineSubtotal(){
  const qty=getQuantity(p.id,selected.id);
  if(qty<=0){lineSubtotal.hidden=true;lineSubtotal.textContent='';return;}
  lineSubtotal.hidden=false;
  const show=hasPrice(selected)&&(!selected.precioProvisional||settings.mostrarPreciosProvisionales);
  lineSubtotal.textContent=show
   ?'Subtotal por '+qty+' '+(qty===1?'unidad':'unidades')+': '+money(selected.precio*qty)
   :'Subtotal: por confirmar';
 }
 function renderQuantityControl(){
  const qty=getQuantity(p.id,selected.id);quantityArea.replaceChildren();
  if(qty===0){const add=el('button','button','Agregar al pedido');add.type='button';add.setAttribute('aria-label','Agregar '+p.nombre+' al pedido');add.onclick=()=>setQuantity(p.id,selected.id,1);quantityArea.append(add);updateLineSubtotal();return;}
  const control=el('div','product-quantity');control.setAttribute('role','group');control.setAttribute('aria-label','Cantidad de '+p.nombre+' en el pedido');
  const minus=el('button','product-quantity-button','−');minus.type='button';minus.setAttribute('aria-label','Disminuir cantidad de '+p.nombre);minus.onclick=()=>setQuantity(p.id,selected.id,Math.max(0,qty-1));
  const value=el('span','product-quantity-value',String(qty));value.setAttribute('aria-live','polite');
  const plus=el('button','product-quantity-button','+');plus.type='button';plus.setAttribute('aria-label','Aumentar cantidad de '+p.nombre);plus.disabled=qty>=99;plus.onclick=()=>setQuantity(p.id,selected.id,Math.min(99,qty+1));
  control.append(minus,value,plus);quantityArea.append(control);updateLineSubtotal();
 }
 function updatePrice(){const provisional=selected.precioProvisional===true;const show=hasPrice(selected)&&(!provisional||settings.mostrarPreciosProvisionales);price.textContent=show?money(selected.precio):'Consultar precio';note.textContent=show?(provisional?'Precio provisional por unidad · muestra':'Precio por unidad'):'Por confirmar';updateLineSubtotal();}
 article.refreshQuantity=()=>{renderQuantityControl();updateLineSubtotal();};updatePrice();renderQuantityControl();article.append(thumb,body);return article;
}
