
let menu = document.querySelector('#menu-icon');
let navbar = document.querySelector('#navbar');

if(menu){
  menu.onclick = () => {
    navbar.classList.toggle('active');
  }
}

function qs(s){ return document.querySelector(s); }
function formatRupiah(n){
  if (n === undefined || n === null) return "-";
  return "Rp " + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
function getCurrentUser(){ return JSON.parse(localStorage.getItem('currentUser')) || null; }
function getUsers(){ return JSON.parse(localStorage.getItem('users') || '[]'); }
function saveUsers(users){ localStorage.setItem('users', JSON.stringify(users)); }
function getQueryParam(key){ return new URLSearchParams(window.location.search).get(key); }


document.addEventListener('DOMContentLoaded', () => {
  const user = getCurrentUser();
  const navLogin = qs('#nav-login');
  const navSignup = qs('#nav-signup');
  const navHistory = qs('#nav-history');
  const navLogout = qs('#nav-logout');

  if(user){
    if(navLogin) navLogin.style.display = 'none';
    if(navSignup) navSignup.style.display = 'none';
    if(navHistory) navHistory.style.display = 'inline-block';
    if(navLogout){
      navLogout.style.display = 'inline-block';
      navLogout.textContent = `Logout (${user.fullName.split(' ')[0]})`;
      navLogout.addEventListener('click', (e)=>{
        e.preventDefault();
        localStorage.removeItem('currentUser');
        alert('Logout berhasil.');
        window.location.href = 'index.html';
      });
    }
  } else {
    if(navHistory) navHistory.style.display = 'none';
    if(navLogout) navLogout.style.display = 'none';
  }
});

/* Sign Up  */
document.addEventListener('DOMContentLoaded', () => {
  const signupForm = qs('#signupForm');
  if(!signupForm) return;

  signupForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fullName = qs('#fullName').value.trim();
    const email = qs('#signupEmail').value.trim().toLowerCase();
    const password = qs('#signupPassword').value;
    const confirm = qs('#confirmPassword').value;
    const phone = qs('#phoneNumber').value.trim();
    const msg = qs('#signupMessage');
    msg.textContent = '';

    if(!fullName || fullName.length < 3 || fullName.length > 32 || /\d/.test(fullName)){
      msg.textContent = 'Nama lengkap harus 3-32 karakter dan tidak mengandung angka.';
      msg.style.color = 'red'; return;
    }
    if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      msg.textContent = 'Email harus valid.'; msg.style.color = 'red'; return;
    }
    if(!password || password.length < 8){
      msg.textContent = 'Password minimal 8 karakter.'; msg.style.color = 'red'; return;
    }
    if(password !== confirm){
      msg.textContent = 'Password dan konfirmasi tidak cocok.'; msg.style.color = 'red'; return;
    }
    if(!/^08[0-9]{8,14}$/.test(phone)){
      msg.textContent = 'Nomor HP harus diawali 08 dan panjang 10-16 digit.'; msg.style.color = 'red'; return;
    }

    const users = getUsers();
    if(users.find(u => u.email === email)){
      msg.textContent = 'Email sudah terdaftar, silakan login.';
      msg.style.color = 'red'; return;
    }

    users.push({ fullName, email, password, phone });
    saveUsers(users);

    msg.textContent = 'Registrasi berhasil. Silakan login.';
    msg.style.color = 'green';
    setTimeout(()=>{ window.location.href = 'login.html'; }, 1000);
  });
});

/* Login */
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = qs('#loginForm');
  if(!loginForm) return;

  loginForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const email = qs('#loginEmail').value.trim().toLowerCase();
    const password = qs('#loginPassword').value;
    const msg = qs('#loginMessage');
    msg.textContent = '';

    if(!email || !password){
      msg.textContent = 'Email dan password harus diisi.'; msg.style.color = 'red'; return;
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      msg.textContent = 'Format email tidak valid.'; msg.style.color = 'red'; return;
    }

    const users = getUsers();
    const found = users.find(u => u.email === email && u.password === password);

    if(found){
      localStorage.setItem('currentUser', JSON.stringify(found));
      msg.textContent = 'Login berhasil.'; msg.style.color = 'green';
      setTimeout(()=>{ window.location.href = 'index.html'; }, 700);
    } else {
      msg.textContent = 'Email atau password salah.'; msg.style.color = 'red';
    }
  });
});


document.addEventListener('DOMContentLoaded', () => {
  const form = qs('#buyCarForm');
  if(!form) return;
  if(!getCurrentUser()){ alert('Anda harus login untuk membeli.'); window.location.href='login.html'; return; }

  const calcBtn = qs('#calcCarPremium');
  const premiumText = qs('#carPremiumText');
  const checkoutBtn = qs('#toCheckoutCar');
  const msg = qs('#carMessage');

  function calcCarPremium(){
    const price = Number(qs('#carPrice').value || 0);
    const year = Number(qs('#carYear').value || 0);
    if(!price || !year){ msg.textContent = 'Isi harga & tahun.'; msg.style.color='red'; return null; }
    const age = new Date().getFullYear() - year;
    let premium = 0;
    if(age <= 3) premium = 0.025*price;
    else if(age <= 5) premium = (price < 200000000 ? 0.04 : 0.03)*price;
    else premium = 0.05*price;
    premiumText.textContent = formatRupiah(Math.round(premium));
    return Math.round(premium);
  }

  calcBtn.onclick = calcCarPremium;
  checkoutBtn.onclick = () => {
    const required = ['#carBrand','#carType','#carYear','#carPrice','#carPlate','#carEngine','#carChassis','#carOwner'];
    for(const id of required){ if(!qs(id).value.trim()){ msg.textContent='Semua field harus diisi.'; msg.style.color='red'; return; } }
    const premium = calcCarPremium(); if(premium===null) return;
    const pending = {
      type:'mobil',
      productId:getQueryParam('productId')||'car',
      productName: qs('#carBrand').value+' '+qs('#carType').value,
      premiumType:'per tahun',
      premiumAmount:premium
    };
    localStorage.setItem('pendingOrder', JSON.stringify(pending));
    window.location.href='checkout.html';
  };
});


document.addEventListener('DOMContentLoaded', () => {
  const form = qs('#buyHealthForm');
  if(!form) return;
  if(!getCurrentUser()){ alert('Login dulu.'); window.location.href='login.html'; return; }

  const calcBtn = qs('#calcHealthPremium');
  const premiumText = qs('#healthPremiumText');
  const checkoutBtn = qs('#toCheckoutHealth');
  const msg = qs('#healthMessage');

  function calcAge(dob){
    const d=new Date(dob), now=new Date();
    let age=now.getFullYear()-d.getFullYear();
    if(now.getMonth()<d.getMonth() || (now.getMonth()==d.getMonth()&&now.getDate()<d.getDate())) age--;
    return age;
  }

  function calcHealthPremium(){
    const dob=qs('#healthDob').value, smoke=+qs('#healthSmoke').value, hip=+qs('#healthHip').value, dia=+qs('#healthDia').value;
    if(!dob||isNaN(smoke)||isNaN(hip)||isNaN(dia)){ msg.textContent='Isi semua field.'; msg.style.color='red'; return null; }
    const P=2000000, u=calcAge(dob);
    let m=0.1; if(u<=20)m=0.1; else if(u<=35)m=0.2; else if(u<=50)m=0.25; else m=0.4;
    const premium=P+(m*P)+(smoke*0.5*P)+(hip*0.4*P)+(dia*0.5*P);
    premiumText.textContent=formatRupiah(Math.round(premium));
    return Math.round(premium);
  }

  calcBtn.onclick=calcHealthPremium;
  checkoutBtn.onclick=()=>{
    if(!qs('#healthName').value||!qs('#healthDob').value||!qs('#healthJob').value){ msg.textContent='Semua field harus diisi.'; msg.style.color='red'; return; }
    const premium=calcHealthPremium(); if(premium===null) return;
    const pending={type:'kesehatan', productId:getQueryParam('productId')||'health', productName:'Asuransi Kesehatan', premiumType:'per tahun', premiumAmount:premium};
    localStorage.setItem('pendingOrder',JSON.stringify(pending));
    window.location.href='checkout.html';
  };
});


document.addEventListener('DOMContentLoaded', () => {
  const form=qs('#buyLifeForm');
  if(!form) return;
  if(!getCurrentUser()){ alert('Login dulu.'); window.location.href='login.html'; return; }

  const calcBtn=qs('#calcLifePremium'), premiumText=qs('#lifePremiumText'), checkoutBtn=qs('#toCheckoutLife'), msg=qs('#lifeMessage');

  function calcAge(dob){
    const d=new Date(dob), now=new Date();
    let age=now.getFullYear()-d.getFullYear();
    if(now.getMonth()<d.getMonth()||(now.getMonth()==d.getMonth()&&now.getDate()<d.getDate())) age--;
    return age;
  }

  function calcLifePremium(){
    const dob=qs('#lifeDob').value, t=+qs('#lifeSum').value;
    if(!dob||!t){ msg.textContent='Isi tanggal lahir & pertanggungan.'; msg.style.color='red'; return null; }
    const u=calcAge(dob); let m=0.002;
    if(u<=30)m=0.002; else if(u<=50)m=0.004; else m=0.01;
    const monthly=m*t;
    premiumText.textContent=formatRupiah(Math.round(monthly));
    return Math.round(monthly);
  }

  calcBtn.onclick=calcLifePremium;
  checkoutBtn.onclick=()=>{
    if(!qs('#lifeName').value||!qs('#lifeDob').value||!qs('#lifeSum').value){ msg.textContent='Semua field harus diisi.'; msg.style.color='red'; return; }
    const premium=calcLifePremium(); if(premium===null) return;
    const pending={type:'jiwa', productId:getQueryParam('productId')||'life', productName:'Asuransi Jiwa', premiumType:'per bulan', premiumAmount:premium};
    localStorage.setItem('pendingOrder',JSON.stringify(pending));
    window.location.href='checkout.html';
  };
});


document.addEventListener('DOMContentLoaded', () => {
  const summary=qs('#checkoutSummary'); const payBtn=qs('#payButton'); if(!summary||!payBtn) return;
  const pending=JSON.parse(localStorage.getItem('pendingOrder')||'null');
  if(!pending){ summary.innerHTML='<p>Tidak ada order untuk checkout.</p>'; payBtn.disabled=true; return; }
  summary.innerHTML=`<p><strong>Produk:</strong> ${pending.productName}</p>
    <p><strong>Jenis:</strong> ${pending.type}</p>
    <p><strong>Premi (${pending.premiumType}):</strong> ${formatRupiah(pending.premiumAmount)}</p>`;
  payBtn.onclick=()=>{
    const orders=JSON.parse(localStorage.getItem('orders')||'[]');
    orders.push({id:'ORD'+Date.now(), productName:pending.productName, productType:pending.type, date:new Date().toISOString(), price:pending.premiumAmount, premiumType:pending.premiumType, status:'lunas'});
    localStorage.setItem('orders',JSON.stringify(orders));
    localStorage.removeItem('pendingOrder');
    alert('Pembayaran berhasil.'); window.location.href='history.html';
  };
});


document.addEventListener('DOMContentLoaded', () => {
  const container=qs('#ordersList'); if(!container) return;
  const orders=JSON.parse(localStorage.getItem('orders')||'[]');
  if(!orders.length){ container.innerHTML='<p>Tidak ada histori pembelian.</p>'; return; }
  orders.forEach(o=>{
    const div=document.createElement('div'); div.className='card'; div.style.marginBottom='10px';
    div.innerHTML=`<p><strong>${o.productName}</strong> (${o.productType})</p>
      <p>Harga: ${formatRupiah(o.price)} (${o.premiumType})</p>
      <p>Tanggal: ${new Date(o.date).toLocaleString()}</p>
      <p>Status: <strong style="color:green">${o.status}</strong></p>`;
    container.appendChild(div);
  });
});
