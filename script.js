const menu=document.getElementById('menu'),nav=document.getElementById('nav');
menu.addEventListener('click',()=>nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));

// Leonida Archive V8 — local demo registration (no backend required).
const authOverlay=document.getElementById('authOverlay');
const accountBtn=document.getElementById('accountBtn');
const walletAction=document.getElementById('walletAction');
const authClose=document.getElementById('authClose');
const authForm=document.getElementById('authForm');
const authMode=document.getElementById('authMode');
const authMessage=document.getElementById('authMessage');
const authTitle=document.getElementById('authTitle');
const authHint=document.getElementById('authHint');
const authLogout=document.getElementById('authLogout');
const walletStatus=document.getElementById('walletStatus');
const walletBalance=document.getElementById('walletBalance');
const usernameField=document.getElementById('usernameField');
const usernameInput=document.getElementById('authUsername');
const emailInput=document.getElementById('authEmail');
const emailWarning=document.getElementById('emailWarning');
const allowedEmailDomains=new Set(['gmail.com','googlemail.com','mail.ru','inbox.ru','list.ru','bk.ru','yandex.ru','ya.ru','outlook.com','hotmail.com','live.com','yahoo.com','icloud.com']);
const DB_KEY='leonida_demo_accounts_v1', SESSION_KEY='leonida_demo_session_v1';
let loginMode=false,currentUser=null;
function showAuth(){authOverlay.hidden=false;document.body.classList.add('auth-open');}
function hideAuth(){authOverlay.hidden=true;document.body.classList.remove('auth-open');}
function message(t){authMessage.textContent=t;}
function supportedEmail(value){const p=value.trim().toLowerCase().split('@');return p.length===2&&p[0].length>0&&allowedEmailDomains.has(p[1]);}
function updateEmailWarning(){const bad=emailInput.value.length>0&&!supportedEmail(emailInput.value);emailWarning.hidden=!bad;emailInput.setCustomValidity(bad?'Используйте поддерживаемую почту.':'');}
emailInput?.addEventListener('input',updateEmailWarning);
function readAccounts(){try{return JSON.parse(localStorage.getItem(DB_KEY)||'[]')}catch{return []}}
function writeAccounts(a){localStorage.setItem(DB_KEY,JSON.stringify(a))}
async function hashPassword(password,salt){const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:120000,hash:'SHA-256'},key,256);return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('')}
function openAuth(){if(currentUser){showProfile();return;}loginMode=false;authForm.hidden=false;authMode.hidden=false;authLogout.hidden=true;authSubmitText();showAuth();message('');}
accountBtn?.addEventListener('click',openAuth);
walletAction?.addEventListener('click',()=>{if(!currentUser){openAuth();return;}showAuth();});
authClose?.addEventListener('click',hideAuth);
authOverlay?.addEventListener('click',e=>{if(e.target===authOverlay)hideAuth()});
function authSubmitText(){authForm.querySelector('button[type="submit"]').textContent=loginMode?'Войти':'Зарегистрироваться';authMode.textContent=loginMode?'Нет аккаунта? Зарегистрироваться':'Уже есть аккаунт? Войти';usernameField.hidden=loginMode;usernameInput.required=!loginMode;usernameInput.disabled=loginMode;authTitle.textContent=loginMode?'Войти':'Создать аккаунт';authHint.textContent=loginMode?'Введите поддерживаемую почту и пароль.':'Введите поддерживаемую почту, пароль и придумайте логин.';document.getElementById('authPassword').autocomplete=loginMode?'current-password':'new-password';}
authMode?.addEventListener('click',()=>{loginMode=!loginMode;authSubmitText();message('')});
function finishLogin(user){
 currentUser=user;
 localStorage.setItem(SESSION_KEY,JSON.stringify({email:user.email}));
 authForm.hidden=true;authMode.hidden=true;authLogout.hidden=false;
 accountBtn.textContent='Мой профиль';
 if(walletAction)walletAction.textContent='Мой профиль';
 walletStatus.textContent='Вы вошли как '+user.username;
 walletBalance.textContent='0 ₽';
 message('');
 hideAuth();
}
authForm?.addEventListener('submit',async e=>{
 e.preventDefault();
 const email=emailInput.value.trim().toLowerCase(),password=document.getElementById('authPassword').value,username=usernameInput.value.trim();
 if(!supportedEmail(email)){emailWarning.hidden=false;message('Вход недоступен: используйте Gmail, Mail.ru, Яндекс, Outlook, Yahoo или iCloud.');return;}
 if(password.length<8){message('Пароль должен содержать минимум 8 символов.');return;}
 if(!loginMode&&!/^[a-zA-Z0-9_]{3,24}$/.test(username)){message('Логин: 3–24 символа, латинские буквы, цифры и _.');return;}
 if(!crypto?.subtle){message('Для регистрации открой сайт через HTTPS.');return;}
 message('Обрабатываем…');const accounts=readAccounts();
 if(loginMode){const user=accounts.find(a=>a.email===email);if(!user){message('Аккаунт не найден в этом браузере.');return;}const hash=await hashPassword(password,user.salt);if(hash!==user.passwordHash){message('Неверная почта или пароль.');return;}finishLogin(user);return;}
 if(accounts.some(a=>a.email===email)){message('Эта почта уже зарегистрирована. Переключись на «Войти».');return;}
 if(accounts.some(a=>a.username.toLowerCase()===username.toLowerCase())){message('Этот логин уже занят.');return;}
 const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');const passwordHash=await hashPassword(password,salt);const user={email,username,salt,passwordHash};accounts.push(user);writeAccounts(accounts);finishLogin(user);
});
authLogout?.addEventListener('click',()=>{localStorage.removeItem(SESSION_KEY);currentUser=null;accountBtn.textContent='Войти / Профиль';if(walletAction)walletAction.textContent='Войти / Регистрация';walletStatus.textContent='Войдите или создайте аккаунт, чтобы открыть профиль.';walletBalance.textContent='— ₽';authForm.hidden=false;authMode.hidden=false;authLogout.hidden=true;loginMode=false;authSubmitText();hideAuth();});
try{const saved=JSON.parse(localStorage.getItem(SESSION_KEY)||'null');if(saved?.email){const user=readAccounts().find(a=>a.email===saved.email);if(user)finishLogin(user);}}catch{}

// Profile page and local avatar (V8.5)
const profilePage=document.getElementById('profilePage');
const profileAvatar=document.getElementById('profileAvatar');
const avatarPlaceholder=document.getElementById('avatarPlaceholder');
const avatarInput=document.getElementById('avatarInput');
function showProfile(){if(!currentUser){openAuth();return;}document.body.classList.add('profile-view');profilePage.hidden=false;document.querySelectorAll('main > section:not(#profilePage)').forEach(s=>s.hidden=true);document.getElementById('top').scrollIntoView({behavior:'smooth'});document.getElementById('profileUsername').textContent=currentUser.username;document.getElementById('profileEmail').textContent=currentUser.email;const savedAvatar=localStorage.getItem('leonida_avatar_'+currentUser.email);if(savedAvatar){profileAvatar.src=savedAvatar;profileAvatar.style.display='block';avatarPlaceholder.style.display='none';}else{profileAvatar.style.display='none';avatarPlaceholder.style.display='grid';avatarPlaceholder.textContent=(currentUser.username||'LA').slice(0,2).toUpperCase();}}
accountBtn?.addEventListener('click',()=>{if(currentUser)showProfile();});
walletAction?.addEventListener('click',()=>{if(currentUser)showProfile();});
document.getElementById('backHome')?.addEventListener('click',()=>{document.body.classList.remove('profile-view');profilePage.hidden=true;document.querySelectorAll('main > section:not(#profilePage)').forEach(s=>s.hidden=false);document.getElementById('top').scrollIntoView({behavior:'smooth'});});
avatarInput?.addEventListener('change',()=>{const file=avatarInput.files?.[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)){alert('Выбери изображение PNG, JPG или WEBP.');avatarInput.value='';return;}if(file.size>2*1024*1024){alert('Размер аватара должен быть не больше 2 МБ.');avatarInput.value='';return;}const reader=new FileReader();reader.onload=()=>{try{localStorage.setItem('leonida_avatar_'+currentUser.email,reader.result);profileAvatar.src=reader.result;profileAvatar.style.display='block';avatarPlaceholder.style.display='none';}catch{alert('Не удалось сохранить изображение. Попробуй файл меньшего размера.');}};reader.readAsDataURL(file);});
