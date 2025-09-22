const STORAGE_KEY = 'tokoBunga.products'
const ORDERS_KEY = 'tokoBunga.orders'

const productsEl = document.getElementById('products')
const dialogAdd = document.getElementById('dialog-add')
const btnAdd = document.getElementById('btn-add')
const formAdd = document.getElementById('form-add')
const preview = document.getElementById('preview')
const inputImage = document.getElementById('p-image')
const dialogOrder = document.getElementById('dialog-order')
const btnOrders = document.getElementById('btn-orders')
const ordersList = document.getElementById('orders-list')
const dialogCheckout = document.getElementById('dialog-checkout')
const formOrder = document.getElementById('form-order')

const formatRupiah = n => n.toLocaleString('id-ID')
function uid(){return 'p_'+Math.random().toString(36).slice(2,9)}

const sample = [
  {id: uid(), name:'Pink Rose', price:120000, desc:'Bunga mawar warna pink lembut, cocok untuk hadiah romantis.', image:'rose pink.jpg'},
  {id: uid(), name:'Lily Putih', price:90000, desc:'Lily putih harum, cocok untuk ucapan selamat dan acara formal.', image:'5-LILY-PUTIH-500K-1.jpg'},
  {id: uid(), name:'Tulip Merah Muda', price:80000, desc:'Tulip dengan nuansa pink pastel, tampak manis dan elegan.', image:'tulip pink.jpg'}
]

function loadProducts(){
  const raw = localStorage.getItem(STORAGE_KEY)
  if(!raw){ localStorage.setItem(STORAGE_KEY, JSON.stringify(sample)); return sample }
  try{ return JSON.parse(raw) }catch(e){ localStorage.removeItem(STORAGE_KEY); return sample }
}
function saveProducts(arr){ localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)) }
function loadOrders(){ const raw = localStorage.getItem(ORDERS_KEY); return raw?JSON.parse(raw):[] }
function saveOrders(arr){ localStorage.setItem(ORDERS_KEY, JSON.stringify(arr)) }

function renderProducts(){
  const products = loadProducts()
  if(!products.length){ productsEl.innerHTML = '<div class="empty">Belum ada produk. Tambah produk baru.</div>'; return }
  productsEl.innerHTML = products.map(p=>`
    <article class="card" data-id="${p.id}">
      <img src="${p.image}" alt="Foto ${p.name}" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'"/>
      <div class="meta">'"/>
      <div class="meta">
        <h4>${p.name}</h4>
        <div class="price">Rp ${formatRupiah(p.price)}</div>
        <p>${p.desc}</p>
      </div>
      <div class="actions">
        <button class="btn" data-action="order">Pesan</button>
      </div>
    </article>
  `).join('')
}

btnAdd.addEventListener('click',()=> dialogAdd.showModal())

inputImage.addEventListener('change', e=>{
  const f = e.target.files[0]
  if(!f){ preview.style.display='none'; return }
  const reader = new FileReader()
  reader.onload = ev => { preview.src = ev.target.result; preview.style.display='block' }
  reader.readAsDataURL(f)
})

formAdd.addEventListener('submit', e=>{
  e.preventDefault()
  const name = document.getElementById('p-name').value.trim()
  const price = Number(document.getElementById('p-price').value)
  const desc = document.getElementById('p-desc').value.trim()
  const file = inputImage.files[0]

  const addAndClose = imageSrc => {
    const products = loadProducts()
    products.unshift({id: uid(), name, price, desc, image: imageSrc || 'images/no-image.jpg'})
    saveProducts(products); renderProducts(); formAdd.reset(); preview.style.display='none'; dialogAdd.close()
  }
  if(file){ const reader = new FileReader(); reader.onload = ev => addAndClose(ev.target.result); reader.readAsDataURL(file) }
  else addAndClose('images/no-image.jpg')
})
document.getElementById('add-cancel').addEventListener('click',()=>{ formAdd.reset(); preview.style.display='none'; dialogAdd.close() })

productsEl.addEventListener('click', e=>{
  const btn = e.target.closest('button')
  if(!btn) return
  const article = e.target.closest('.card')
  if(btn.dataset.action === 'order') openCheckout(article.dataset.id)
})

function openCheckout(productId){
  const products = loadProducts()
  const p = products.find(x=>x.id===productId)
  if(!p) return
  document.getElementById('checkout-title').textContent = 'Pesan: '+p.name
  document.getElementById('order-product-id').value = p.id
  document.getElementById('order-qty').value = 1
  document.getElementById('order-price').textContent = 'Total: Rp '+formatRupiah(p.price)
  dialogCheckout.showModal()
  const qtyEl = document.getElementById('order-qty')
  qtyEl.oninput = ()=> document.getElementById('order-price').textContent = 'Total: Rp '+formatRupiah(p.price * (Number(qtyEl.value)||1))
}

formOrder.addEventListener('submit', e=>{
  e.preventDefault()
  const prodId = document.getElementById('order-product-id').value
  const name = document.getElementById('order-name').value.trim()
  const address = document.getElementById('order-address').value.trim()
  const qty = Number(document.getElementById('order-qty').value)
  const p = loadProducts().find(x=>x.id===prodId)
  if(!p) return
  const total = p.price * qty
  const orders = loadOrders()
  orders.unshift({id:'o_'+Math.random().toString(36).slice(2,9), productId:prodId, productName:p.name, name, address, qty, total, date:new Date().toISOString()})
  saveOrders(orders); dialogCheckout.close(); formOrder.reset(); alert('Pesanan berhasil dibuat!')
})

btnOrders.addEventListener('click',()=>{ renderOrders(); dialogOrder.showModal() })
document.getElementById('close-orders').addEventListener('click',()=> dialogOrder.close())

function renderOrders(){
  const orders = loadOrders()
  if(!orders.length){ ordersList.innerHTML='<div class="empty">Belum ada pesanan.</div>'; return }
  ordersList.innerHTML = orders.map(o=>`
    <div class="card" style="padding:10px; margin-bottom:8px">
      <strong>${o.productName}</strong>
      <p>Pemesan: ${o.name} — Jumlah: ${o.qty} — Total: Rp ${formatRupiah(o.total)}</p>
      <p style="color:var(--muted);font-size:0.85rem">${new Date(o.date).toLocaleString()}</p>
    </div>
  `).join('')
}

renderProducts()
document.getElementById('year').textContent = new Date().getFullYear()
window.addEventListener('keydown', e=>{ if(e.key==='Escape'){ [dialogAdd, dialogCheckout, dialogOrder].forEach(d=> d.open && d.close()) }})
