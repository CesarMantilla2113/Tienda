
let cart=[];

const whatsappNumber = "573195147810"; // Reemplaza con tu número de WhatsApp real (incluyendo código de país, sin +)
const preciosPorTamaño={30:18000,60:32000,100:45000};

function fmt(n){return'$'+n.toLocaleString('es-CO')}
function placeholderHTML(){
  return `<div class="img-placeholder">
    <div class="placeholder-bottle">
      <div class="pb-body"></div><div class="pb-neck"></div><div class="pb-cap"></div>
    </div>
    <div class="placeholder-label">sin imagen</div>
  </div>`;
}

function imgHTML(p){
  /* Intenta cargar la imagen local; si falla muestra el placeholder */
  return `<img src="${p.imagen}" alt="${p.name}"
    onerror="this.parentElement.innerHTML='${placeholderHTML().replace(/'/g,'&apos;').replace(/"/g,'&quot;')}'"
    style="width:100%;height:100%;object-fit:cover;display:block">`;
}

function cardHTML(p){
  return `<div class="product-card" onclick="abrirModal(${p.id})">
    <div class="card-img">
      ${p.masVendido?'<div class="card-badge mas-vendido">Más vendido</div>':''}
      ${imgHTML(p)}
      ${p.agotado ? '<div class="sold-out">Agotado</div>' : ''}
    </div>
    <div class="card-body">
      <div class="card-brand">${p.brand}</div>
      <div class="card-name">${p.name}</div>
      <div class="card-desc">${p.desc}</div>
      <div class="card-footer">
        <button class="add-btn" onclick="event.stopPropagation(); abrirModal(${p.id})">+ Ver</button>
      </div>
    </div>
  </div>`;
}

function cartImgHTML(p){
  return `<img src="${p.imagen}" alt="${p.name}"
    onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
    style="width:100%;height:100%;object-fit:cover">
    <div class="ci-img-placeholder" style="display:none">
      <div class="ci-mini-bottle"><div class="b"></div><div class="n"></div><div class="c"></div></div>
    </div>`;
}

const catalogFilters={family:'todos',search:'',soloMasVendidos:false};
let catalogView='grid';

function normalizeFilterValue(value){
  const normalized=String(value||'').trim().toLowerCase();
  const aliases={
    todos:'todos',
    all:'todos',
    inspirada:'inspirada',
    inspirado:'inspirada',
    hombre:'hombre',
    mujer:'mujer',
    original:'original',
    decants:'original',
    decantsoriginal:'original',
    amaderado:'amaderado',
    fresco:'fresco',
    dulce:'dulce',
    aromatico:'aromatico'
  };
  return aliases[normalized] || normalized;
}

function familyMatchesProduct(product, selectedFilter){
  const selected=normalizeFilterValue(selectedFilter);
  if(selected==='todos') return true;
  const productFamily=normalizeFilterValue(product.family);
  if(selected==='inspirada'){
    return productFamily==='original' || /inspirado/.test((product.brand||'').toLowerCase()) || /inspirado/.test((product.name||'').toLowerCase());
  }
  return productFamily===selected;
}

function getFilteredProducts(list){
  const searchText=catalogFilters.search.trim().toLowerCase();
  return (list||products).filter(p=>{
    const familyOk=familyMatchesProduct(p, catalogFilters.family);
    const text=`${p.brand} ${p.name} ${p.desc}`.toLowerCase();
    const searchOk=!searchText||text.includes(searchText);
    const bestSellerOk=!catalogFilters.soloMasVendidos||p.masVendido===true;
    return familyOk&&searchOk&&bestSellerOk;
  });
}

function renderCatalog(){
  const filtered=getFilteredProducts();
  const container=document.getElementById('catalog-grid');
  const emptyMessage=catalogFilters.soloMasVendidos
    ? 'No hay productos marcados como más vendidos que coincidan con los filtros.'
    : 'No hay resultados que coincidan con los filtros.';
  container.innerHTML=filtered.length?filtered.map(cardHTML).join(''):`<div class="no-results">${emptyMessage}</div>`;
  container.classList.remove('grid-view','list-view');
  container.classList.add(catalogView==='list'?'list-view':'grid-view');
}
function renderOfertas(){document.getElementById('ofertas-grid').innerHTML=products.filter(p=>p.oferta).map(cardHTML).join('')}

function setCatalogView(view){
  catalogView=view;
  const container=document.getElementById('catalog-grid');
  if(container){
    container.classList.remove('grid-view','list-view');
    container.classList.add(view==='list'?'list-view':'grid-view');
  }
  document.querySelectorAll('.view-btn').forEach(el=>el.classList.toggle('active', el.dataset.view===view));
}

function setFamilyFilter(value, btn){
  const normalized=normalizeFilterValue(value);
  catalogFilters.family=normalized;
  document.querySelectorAll('.filter-option').forEach(el=>el.classList.toggle('active', normalizeFilterValue(el.dataset.family)===normalized));
  document.querySelectorAll('.filter-btn:not(#best-sellers-filter)').forEach(el=>el.classList.toggle('active', normalizeFilterValue(el.textContent)===normalized));
  if(btn)btn.classList.add('active');
}

function toggleBestSellers(btn){
  catalogFilters.soloMasVendidos=!catalogFilters.soloMasVendidos;
  btn.classList.toggle('active',catalogFilters.soloMasVendidos);
  renderCatalog();
}

function updateSearchFilter(value){catalogFilters.search=value}
function clearFilters(){
  catalogFilters.family='todos';
  catalogFilters.search='';
  catalogFilters.soloMasVendidos=false;
  document.getElementById('filter-search').value='';
  document.getElementById('best-sellers-filter').classList.remove('active');
  const defaultBtn=document.querySelector('.filter-option[data-family="todos"]');
  setFamilyFilter('todos', defaultBtn);
  renderCatalog();
}
function applyFilters(){renderCatalog();toggleFilterSidebar(false)}

function toggleFilterSidebar(open){const sidebar=document.getElementById('filter-sidebar');const backdrop=document.getElementById('filter-backdrop');
  sidebar.classList.toggle('open',open);
  backdrop.classList.toggle('show',open);
}

function filterCatalog(f,btn){setFamilyFilter(f,btn);renderCatalog()}

function renderCart(){
  const el=document.getElementById('cart-content');
  if(!cart.length){
    el.innerHTML=`<div class="cart-empty"><div class="empty-icon">∅</div><p>Tu carrito está vacío</p><button class="btn-primary" onclick="showPage('catalogo')">Explorar catálogo</button></div>`;
    return;
  }
  el.innerHTML=`<div class="cart-items">${cart.map(item=>`
    <div class="cart-item">
      <div class="ci-img">${cartImgHTML(item)}</div>
      <div class="ci-info">
        <div class="ci-brand">${item.brand}</div>
        <div class="ci-name">${item.name}</div>
        <div class="ci-ml">${item.ml}</div>
        <div class="ci-ml">${item.presentacion}</div>
        <div class="ci-ml">Precio unitario: ${fmt(item.price)} COP</div>
      </div>
      <div class="ci-qty">
        <button class="qty-btn" onclick="changeQty(${item.id},-1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id},1)">+</button>
      </div>
      <button class="ci-remove" onclick="removeItem(${item.id})">×</button>
    </div>`).join('')}</div>
  <div class="checkout-form">
    <h3>Información de envío</h3>
    <div class="form-group">
      <label for="fullname">Nombre completo</label>
      <input type="text" id="fullname" name="fullname" required>
    </div>
    <div class="form-group">
      <label for="address">Dirección</label>
      <input type="text" id="address" name="address" required>
    </div>
    <div class="form-group">
      <label for="city">Ciudad</label>
      <input type="text" id="city" name="city" required>
    </div>
    <div class="form-group">
      <label for="email">Correo electrónico</label>
      <input type="email" id="email" name="email" required>
    </div>
    <div class="form-group">
      <label for="phone">Número de teléfono</label>
      <input type="tel" id="phone" name="phone" required>
    </div>
    <div class="form-group">
      <label for="notes">Observaciones de la dirección</label>
      <textarea id="notes" name="notes"></textarea>
    </div>
    <div class="payment-methods">
      <h4>Método de pago</h4>
      <div class="payment-option">
        <input type="radio" id="transferencia" name="payment" value="transferencia" required>
        <label for="transferencia">Transferencia bancaria</label>
      </div>
      <div class="payment-option">
        <input type="radio" id="pagoenefectivo" name="payment" value="pagoenefectivo" required>
        <label for="pagoenefectivo">Pago en efectivo</label>
      </div>
    </div>
  </div>
  <button class="checkout-btn" onclick="proceedToPayment()">Proceder al pago</button>`;
}

function changeQty(id,d){
  const item=cart.find(x=>x.id===id);
  if(!item)return;
  item.qty+=d;
  if(item.qty<=0){removeItem(id);return;}
  renderCart();
}

function removeItem(id){
  cart=cart.filter(x=>x.id!==id);
  updateCartCount();renderCart();renderAll();
}

function updateCartCount(){
  const t=cart.reduce((s,i)=>s+i.qty,0);
  const el=document.getElementById('cart-count');
  el.textContent=t;el.classList.toggle('show',t>0);
}

function showPage(name){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-links a').forEach(a=>a.classList.remove('active'));
  document.getElementById('page-'+name).classList.add('active');
  document.getElementById('nav-'+name).classList.add('active');
  if(name==='carrito')renderCart();
  window.scrollTo(0,0);
}

function showToast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg;t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2500);
}

function proceedToPayment(){
  // Validar formulario
  const fullname = document.getElementById('fullname').value.trim();
  const address = document.getElementById('address').value.trim();
  const city = document.getElementById('city').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const notes = document.getElementById('notes').value.trim();
  const payment = document.querySelector('input[name="payment"]:checked');

  if(!fullname || !address || !city || !email || !phone || !payment){
    showToast('Por favor, completa todos los campos requeridos.');
    return;
  }

  // Generar mensaje
  let message = `Hola, quiero hacer un pedido.\n\nProductos:\n`;
  cart.forEach(item => {
    message += `- ${item.brand} ${item.name} (${item.ml}, ${item.presentacion}) x${item.qty} — ${fmt(item.price)} COP c/u\n`;
  });
  message += `\nDatos de envío:\nNombre: ${fullname}\nDirección: ${address}\nCiudad: ${city}\nEmail: ${email}\nTeléfono: ${phone}\nObservaciones: ${notes || 'Ninguna'}\n\nMétodo de pago: ${payment.value === 'transferencia' ? 'Transferencia bancaria' : 'Pago en efectivo'}`;


  // Codificar mensaje
  const encodedMessage = encodeURIComponent(message);

  // Abrir WhatsApp
  const url = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
  window.open(url, '_blank');

  // Opcional: mostrar toast
  showToast('Abriendo WhatsApp con tu pedido...');
}

function renderAll(){renderCatalog();renderOfertas()}

/* VARIABLES MODAL */
let modalTamaño=null;
let modalPrecio=null;
let modalProductoId=null;
let modalPresentacion=null;

const presentacionesPorTamaño={
  30:[
    {nombre:'30 ML',imagen:'imagenes/treinta.png'},
    {nombre:'60 ML',imagen:'imagenes/sesenta.png'},
    {nombre:'100 ML',imagen:'imagenes/noventa.png'},
  ],
  50:[
    {nombre:'30 ML',imagen:'imagenes/treinta.png'},
    {nombre:'60 ML',imagen:'imagenes/sesenta.png'},
    {nombre:'100 ML',imagen:'imagenes/noventa.png'},
  ],
  60:[
    {nombre:'30 ML',imagen:'imagenes/treinta.png'},
    {nombre:'60 ML',imagen:'imagenes/sesenta.png'},
    {nombre:'100 ML',imagen:'imagenes/noventa.png'},
  ],
  90:[
     {nombre:'30 ML',imagen:'imagenes/treinta.png'},
    {nombre:'60 ML',imagen:'imagenes/sesenta.png'},
    {nombre:'100 ML',imagen:'imagenes/noventa.png'},
  ],
  100:[
      {nombre:'30 ML',imagen:'imagenes/treinta.png'},
    {nombre:'60 ML',imagen:'imagenes/sesenta.png'},
    {nombre:'100 ML',imagen:'imagenes/noventa.png'},
  ],

};

function renderPresentationOptions(ml){
  const options=(presentacionesPorTamaño[ml]||presentacionesPorTamaño[30]).slice(0,3);
  modalPresentacion=options[0].nombre;
  document.getElementById('presentationButtons').innerHTML=options.map((option,index)=>
    `<button class="presentation-btn${index===0?' selected':''}" onclick="seleccionarPresentacion('${option.nombre}')"><img src="${option.imagen}" alt="${option.nombre}"><span>${option.nombre}</span></button>`
  ).join('');
  renderPresentationPreview(options[0]);
}

function renderPresentationPreview(option){
  document.getElementById('presentationPreview').innerHTML=`<img src="${option.imagen}" alt="${option.nombre}"><p>${option.nombre}</p>`;
}

function actualizarPrecioModal(ml){
  modalTamaño=ml;
  modalPrecio=preciosPorTamaño[ml];
  const priceElement=document.getElementById('modalPrice');
  const addButton=document.querySelector('.modal-add');
  if(modalPrecio===undefined){
    priceElement.textContent=`Precio no disponible para ${ml} ml`;
    addButton.disabled=true;
  }else{
    priceElement.textContent=`Precio para ${ml} ml: ${fmt(modalPrecio)} COP`;
    addButton.disabled=false;
  }
}

function seleccionarPresentacion(nombre){
  const options=presentacionesPorTamaño[modalTamaño]||presentacionesPorTamaño[30];
  const selectedOption=options.find(option=>option.nombre===nombre)||options[0];
  const selectedSize=parseInt(selectedOption.nombre,10);
  if(Number.isNaN(selectedSize)){
    showToast('No se pudo determinar el tamaño de esta presentación.');
    return;
  }
  modalPresentacion=selectedOption.nombre;
  document.querySelectorAll('.presentation-btn').forEach(btn=>btn.classList.toggle('selected',btn.textContent.trim()===nombre));
  actualizarPrecioModal(selectedSize);
  renderPresentationPreview(selectedOption);
}

function abrirModal(id){
  const p=products.find(x=>x.id===id);
  if(!p)return;
  
  modalProductoId=id;
  document.getElementById('modalBrand').textContent=p.brand;
  document.getElementById('modalName').textContent=p.name;
  document.getElementById('modalDesc').textContent=p.desc;
  document.getElementById('modalImg').innerHTML=`<img src="${p.imagen}" alt="${p.name}">`;
  
  modalTamaño=p.tamaños[0].ml;
  renderPresentationOptions(modalTamaño);
  seleccionarPresentacion(modalPresentacion);
  document.getElementById('modalBg').classList.add('active');
}

function cerrarModal(){
  document.getElementById('modalBg').classList.remove('active');
}

function agregarDelModal(){
  if(!modalTamaño||modalPrecio===undefined||!modalProductoId||!modalPresentacion)return;
  const p=products.find(x=>x.id===modalProductoId);
  const ex=cart.find(x=>x.id===modalProductoId&&x.tamaño===modalTamaño&&x.presentacion===modalPresentacion);
  if(ex){
    ex.qty++;
  }else{
    const item={...p,qty:1,tamaño:modalTamaño,price:modalPrecio,ml:modalTamaño+'ml',presentacion:modalPresentacion};
    cart.push(item);
  }
  updateCartCount();
  showToast(`${p.name} (${modalTamaño}ml) agregado al carrito`);
  cerrarModal();
  renderCatalog();
}

document.getElementById('modalBg').addEventListener('click',function(e){
  if(e.target===this)cerrarModal();
});

setCatalogView('grid');
renderAll();
