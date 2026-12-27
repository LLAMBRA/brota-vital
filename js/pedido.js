import {el,hasPrice,money} from './catalogo.js';
const KEY='brota-vital-pedido-v1';
export function makeCart(products,settings,ui){
 const map=new Map(products.map(p=>[p.id,p]));let lines=[];try{const stored=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(stored))lines=stored.filter(x=>x&&map.get(x.productId)?.variantes.some(v=>v.id===x.variantId)&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<=99);}catch{}
 const get=x=>{const p=map.get(x.productId);return {p,v:p.variantes.find(v=>v.id===x.variantId)};};
 const priced=v=>hasPrice(v)&&(!v.precioProvisional||settings.mostrarPreciosProvisionales);
 function subtotal(){return lines.reduce((s,x)=>{const {v}=get(x);return s+(priced(v)?v.precio*x.qty:0);},0)}
 function pending(){return lines.some(x=>!priced(get(x).v))}
 function provisional(){return lines.some(x=>{const {v}=get(x);return priced(v)&&v.precioProvisional;})}
 function summary(){let text='Hola, BROTA VITAL. Quiero consultar este pedido:\n\n';lines.forEach((x,i)=>{const {p,v}=get(x);text+=(i+1)+'. '+p.nombre+' — '+v.nombre+'\nCantidad: '+x.qty+' | '+(priced(v)?money(v.precio*x.qty)+(v.precioProvisional?' (provisional)':''):'Precio por confirmar')+'\n';});if(lines.some(x=>priced(get(x).v)))text+='\nSubtotal de precios '+(provisional()?'de referencia':'conocidos')+': '+money(subtotal());if(pending())text+='\nHay productos con precio por confirmar.';text+='\nPor favor confirmar precios, disponibilidad y domicilio. Gracias.';return text;}
 function change(){try{localStorage.setItem(KEY,JSON.stringify(lines))}catch{}render();}
 function add(productId,variantId){const p=map.get(productId);if(!p?.variantes.some(v=>v.id===variantId))return;const x=lines.find(x=>x.productId===productId&&x.variantId===variantId);if(x){if(x.qty>=99){ui.notify('Cantidad máxima: 99');return;}x.qty++;}else lines.push({productId,variantId,qty:1});change();ui.notify(p.nombre+' agregado al pedido.');}
 function render(){ui.count.textContent=String(lines.reduce((s,x)=>s+x.qty,0));ui.items.replaceChildren();ui.totals.replaceChildren();
 if(!lines.length){ui.items.append(el('p','cart-empty','Tu pedido está vacío. Agrega productos del catálogo.'));}
 for(const [i,x] of lines.entries()){const {p,v}=get(x);const row=el('div','cart-item');const img=el('img');img.src=p.imagen;img.alt=p.nombre;const info=el('div');info.append(el('h3','',p.nombre),el('p','',v.nombre),el('p','line-price',priced(v)?money(v.precio*x.qty)+(v.precioProvisional?' · provisional':''):'Precio por confirmar'));const qty=el('div','qty');const minus=el('button','','−'),plus=el('button','','+'),remove=el('button','remove','Quitar');minus.type=plus.type=remove.type='button';minus.setAttribute('aria-label','Disminuir '+p.nombre);plus.setAttribute('aria-label','Aumentar '+p.nombre);remove.setAttribute('aria-label','Quitar '+p.nombre);minus.onclick=()=>{if(x.qty===1)lines.splice(i,1);else x.qty--;change();};plus.onclick=()=>{if(x.qty<99)x.qty++;change();};plus.disabled=x.qty>=99;remove.onclick=()=>{lines.splice(i,1);change()};qty.append(minus,el('span','',String(x.qty)),plus,remove);info.append(qty);row.append(img,info);ui.items.append(row);}
 const row=el('div','total-row');row.append(el('span','',pending()?'Subtotal conocido':provisional()?'Subtotal de referencia':'Subtotal'),el('span','',money(subtotal())));if(lines.some(x=>priced(get(x).v))||!lines.length)ui.totals.append(row);if(pending())ui.totals.append(el('p','small','Total definitivo: por confirmar.'));if(provisional())ui.totals.append(el('p','small','Incluye precios de muestra, no definitivos.'));
 const allowed=lines.length>0&&!settings.modoDemo&&/^\d{10,15}$/.test(settings.whatsapp);ui.checkout.setAttribute('aria-disabled',String(!allowed));if(allowed)ui.checkout.href='https://wa.me/'+settings.whatsapp+'?text='+encodeURIComponent(summary());else ui.checkout.removeAttribute('href');ui.copy.disabled=!lines.length;ui.clear.disabled=!lines.length;
 }
 ui.copy.onclick=async()=>{if(!lines.length)return;try{await navigator.clipboard.writeText(summary());ui.notify('Resumen copiado.');}catch{const input=el('textarea');input.value=summary();ui.items.prepend(input);input.select();ui.notify('Selecciona y copia el resumen.');}};
 ui.clear.onclick=()=>{if(lines.length&&confirm('¿Vaciar todos los productos del pedido?')){lines=[];change();}};
 render();return {add,summary};
}
