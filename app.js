(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var KEY='salaryapp.v2';
var CUR=['SAR','USD','EUR','EGP','AED','GBP'];
var FALLBACK={USD:1,SAR:3.75,EUR:0.92,EGP:48,AED:3.6725,GBP:0.79};
var T={en:{appName:'Salary App',passcode:'Passcode',pinNote:'This passcode only locks the screen on this device. Data stays in this browser and is not encrypted.',settings:'Settings',lock:'Lock',employees:'Employees',totalGross:'Total gross',totalTax:'Total tax',totalNet:'Total net',addEmployee:'Add employee',editEmployee:'Edit employee',name:'Name',role:'Role',currency:'Currency',basic:'Basic salary',bonus:'Bonus',penalty:'Penalty',extraHours:'Extra hours',add:'Add',save:'Save',cancel:'Cancel',close:'Close',search:'Search',sortAdded:'Newest',sortName:'Name',sortNet:'Net salary',exportCsv:'Export CSV',clearAll:'Clear all',overtime:'Overtime',gross:'Gross',tax:'Tax',net:'Net',actions:'Actions',empty:'No employees yet.',payCurrency:'Payout currency code',workHours:'Working hours per month',otMult:'Overtime multiplier',taxAdmin:'Tax rate, Admin (%)',taxEmp:'Tax rate, Employee (%)',rates:'Exchange rates (1 unit = payout currency)',fetchRates:'Update rates online',Admin:'Admin',Employee:'Employee',edit:'Edit',del:'Delete',setPin:'Create passcode',unlock:'Unlock',createHint:'Create a passcode (4+ digits) to lock the app on this device.',unlockHint:'Enter your passcode.',wrongPin:'Wrong passcode.',needName:'Enter a name.',needNum:'Enter valid non-negative numbers.',confirmDel:'Delete this employee?',confirmClear:'Delete all employees?',ratesOk:'Rates updated online.',ratesFail:'Could not fetch rates, using saved rates.',ratesSaved:'Using saved rates.',bad:'Check the values.'},
ar:{appName:'تطبيق الرواتب',passcode:'رمز الدخول',pinNote:'هذا الرمز يقفل الشاشة على هذا الجهاز فقط. البيانات تبقى في هذا المتصفح وغير مشفرة.',settings:'الإعدادات',lock:'قفل',employees:'الموظفون',totalGross:'إجمالي الراتب',totalTax:'إجمالي الضريبة',totalNet:'إجمالي الصافي',addEmployee:'إضافة موظف',editEmployee:'تعديل موظف',name:'الاسم',role:'الوظيفة',currency:'العملة',basic:'الراتب الأساسي',bonus:'مكافأة',penalty:'خصم',extraHours:'ساعات إضافية',add:'إضافة',save:'حفظ',cancel:'إلغاء',close:'إغلاق',search:'بحث',sortAdded:'الأحدث',sortName:'الاسم',sortNet:'صافي الراتب',exportCsv:'تصدير CSV',clearAll:'مسح الكل',overtime:'الإضافي',gross:'الإجمالي',tax:'الضريبة',net:'الصافي',actions:'إجراءات',empty:'لا يوجد موظفون بعد.',payCurrency:'رمز عملة الصرف',workHours:'ساعات العمل شهريا',otMult:'معامل الساعة الإضافية',taxAdmin:'ضريبة المدير (%)',taxEmp:'ضريبة الموظف (%)',rates:'أسعار الصرف (1 وحدة = عملة الصرف)',fetchRates:'تحديث الأسعار',Admin:'مدير',Employee:'موظف',edit:'تعديل',del:'حذف',setPin:'إنشاء رمز',unlock:'فتح',createHint:'أنشئ رمزا (4 أرقام أو أكثر) لقفل التطبيق على هذا الجهاز.',unlockHint:'أدخل الرمز.',wrongPin:'الرمز غير صحيح.',needName:'أدخل الاسم.',needNum:'أدخل أرقاما صحيحة غير سالبة.',confirmDel:'حذف هذا الموظف؟',confirmClear:'حذف كل الموظفين؟',ratesOk:'تم تحديث الأسعار.',ratesFail:'تعذر جلب الأسعار، تم استخدام المحفوظة.',ratesSaved:'يتم استخدام الأسعار المحفوظة.',bad:'راجع القيم.'}};
var def={lang:(navigator.language||'').slice(0,2)==='ar'?'ar':'en',pin:null,editId:null,employees:[],settings:{out:'SAR',hours:160,ot:2,taxAdmin:22,taxEmp:15,perUSD:FALLBACK,fetched:null}};
var S=load();
function load(){try{var r=JSON.parse(localStorage.getItem(KEY));if(r&&r.settings){r.settings.perUSD=Object.assign({},FALLBACK,r.settings.perUSD);return Object.assign({},def,r,{editId:null})}}catch(e){}return JSON.parse(JSON.stringify(def))}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function t(k){return (T[S.lang]&&T[S.lang][k])||T.en[k]||k}
function num(v){var n=parseFloat(v);return isFinite(n)?n:NaN}
function fmt(n){return new Intl.NumberFormat(S.lang==='ar'?'ar-EG':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)}
function conv(a,cur){var o=S.settings.out,p=S.settings.perUSD;var from=p[cur]||1,to=p[o]||1;return a/from*to}
function calc(e){var s=S.settings,hourly=e.basic/s.hours,ot=e.hours*hourly*s.ot,g=e.basic+e.bonus-e.penalty+ot,rate=(e.role==='Admin'?s.taxAdmin:s.taxEmp)/100,tax=Math.max(g,0)*rate;return{ot:conv(ot,e.cur),gross:conv(g,e.cur),tax:conv(tax,e.cur),net:conv(g-tax,e.cur)}}
function i18n(){document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='ar'?'rtl':'ltr';
document.querySelectorAll('[data-i18n]').forEach(function(n){n.textContent=t(n.getAttribute('data-i18n'))});
document.querySelectorAll('[data-i18n-ph]').forEach(function(n){n.placeholder=t(n.getAttribute('data-i18n-ph'))});
$('langBtn').textContent=S.lang==='ar'?'English':'العربية';
$('fRole').innerHTML=['Admin','Employee'].map(function(r){return '<option value="'+r+'">'+t(r)+'</option>'}).join('');
document.title=t('appName');
$('formTitle').textContent=S.editId?t('editEmployee'):t('addEmployee');
$('saveBtn').textContent=S.editId?t('save'):t('add');
lockText();}
function lockText(){$('lockHint').textContent=S.pin?t('unlockHint'):t('createHint');$('lockBtn').textContent=S.pin?t('unlock'):t('setPin')}
function render(){var q=$('search').value.trim().toLowerCase(),so=$('sort').value;
var rows=S.employees.map(function(e,i){return{e:e,c:calc(e),i:i}}).filter(function(r){return !q||r.e.name.toLowerCase().indexOf(q)>-1});
rows.sort(function(a,b){return so==='name'?a.e.name.localeCompare(b.e.name):so==='net'?b.c.net-a.c.net:b.i-a.i});
var tb=document.querySelector('#salaryTable tbody');tb.textContent='';
var out=S.settings.out;
rows.forEach(function(r){var e=r.e,tr=document.createElement('tr');
function td(txt,cls){var c=document.createElement('td');c.textContent=txt;if(cls)c.className=cls;tr.appendChild(c);return c}
td(e.name,'name');td(t(e.role));td(fmt(e.basic)+' '+e.cur);td(fmt(e.bonus));td(fmt(e.penalty));td(String(e.hours));
td(fmt(r.c.ot)+' '+out);td(fmt(r.c.gross)+' '+out);td(fmt(r.c.tax)+' '+out);td(fmt(r.c.net)+' '+out);
var a=td('');var b1=btn(t('edit'),function(){startEdit(e.id)}),b2=btn(t('del'),function(){if(confirm(t('confirmDel'))){S.employees=S.employees.filter(function(x){return x.id!==e.id});if(S.editId===e.id)stopEdit();persist();render()}});b2.className='btn danger';a.appendChild(b1);a.appendChild(document.createTextNode(' '));a.appendChild(b2);
tb.appendChild(tr)});
function btn(l,f){var b=document.createElement('button');b.type='button';b.className='btn';b.textContent=l;b.setAttribute('aria-label',l+' '+'');b.onclick=f;return b}
var g=0,x=0,n=0;S.employees.forEach(function(e){var c=calc(e);g+=c.gross;x+=c.tax;n+=c.net});
$('sCount').textContent=String(S.employees.length);$('sGross').textContent=fmt(g)+' '+out;$('sTax').textContent=fmt(x)+' '+out;$('sNet').textContent=fmt(n)+' '+out;
$('emptyMsg').hidden=S.employees.length>0}
function startEdit(id){var e=S.employees.filter(function(x){return x.id===id})[0];if(!e)return;S.editId=id;$('fName').value=e.name;$('fRole').value=e.role;$('fCur').value=e.cur;$('fBasic').value=e.basic;$('fBonus').value=e.bonus;$('fPenalty').value=e.penalty;$('fHours').value=e.hours;$('cancelEdit').hidden=false;i18n();$('fName').focus()}
function stopEdit(){S.editId=null;$('empForm').reset();$('cancelEdit').hidden=true;i18n()}
$('empForm').addEventListener('submit',function(ev){ev.preventDefault();var name=$('fName').value.trim(),b=num($('fBasic').value),bo=num($('fBonus').value||0),p=num($('fPenalty').value||0),h=num($('fHours').value||0);
if(!name){$('formError').textContent=t('needName');return}
if([b,bo,p,h].some(function(v){return isNaN(v)||v<0})){$('formError').textContent=t('needNum');return}
$('formError').textContent='';
var rec={name:name,role:$('fRole').value,cur:$('fCur').value,basic:b,bonus:bo,penalty:p,hours:h};
if(S.editId){S.employees=S.employees.map(function(x){return x.id===S.editId?Object.assign({id:x.id},rec):x})}else{rec.id=Date.now()+Math.floor(Math.random()*1000);S.employees.push(rec)}
persist();stopEdit();render()});
$('cancelEdit').onclick=stopEdit;
$('search').oninput=render;$('sort').onchange=render;
$('clearBtn').onclick=function(){if(S.employees.length&&confirm(t('confirmClear'))){S.employees=[];stopEdit();persist();render()}};
function csvCell(v){v=String(v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
$('csvBtn').onclick=function(){var h=['Name','Role','Currency','Basic','Bonus','Penalty','Extra hours','Overtime','Gross','Tax','Net','Payout currency'];
var lines=[h.map(csvCell).join(',')];S.employees.forEach(function(e){var c=calc(e);lines.push([e.name,e.role,e.cur,e.basic,e.bonus,e.penalty,e.hours,c.ot.toFixed(2),c.gross.toFixed(2),c.tax.toFixed(2),c.net.toFixed(2),S.settings.out].map(csvCell).join(','))});
var blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='salaries.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)};
$('langBtn').onclick=function(){S.lang=S.lang==='ar'?'en':'ar';persist();i18n();render();buildRates()};
function buildRates(){var g=$('ratesGrid');g.textContent='';CUR.forEach(function(c){if(c===$('sOut').value.toUpperCase())return;var d=document.createElement('div');d.className='field';var l=document.createElement('label');l.htmlFor='rate-'+c;l.textContent=c;var i=document.createElement('input');i.id='rate-'+c;i.type='number';i.step='any';i.min='0';i.dataset.cur=c;i.value=(S.settings.perUSD[S.settings.out]/S.settings.perUSD[c]).toFixed(4);d.appendChild(l);d.appendChild(i);g.appendChild(d)})}
$('settingsBtn').onclick=function(){var s=S.settings;$('sOut').value=s.out;$('sHours').value=s.hours;$('sOt').value=s.ot;$('sTaxAdmin').value=s.taxAdmin;$('sTaxEmp').value=s.taxEmp;$('settingsError').textContent='';$('rateStatus').textContent=t('ratesSaved')+(s.fetched?' ('+s.fetched+')':'');buildRates();$('settingsDlg').showModal()};
$('sOut').addEventListener('change',buildRates);
$('settingsClose').onclick=function(){$('settingsDlg').close()};
$('fetchRates').onclick=function(){var c=new AbortController();var to=setTimeout(function(){c.abort()},6000);
fetch('https://open.er-api.com/v6/latest/USD',{signal:c.signal}).then(function(r){return r.json()}).then(function(d){clearTimeout(to);if(!d||!d.rates)throw 0;CUR.forEach(function(k){if(d.rates[k]>0)S.settings.perUSD[k]=d.rates[k]});S.settings.fetched=new Date().toISOString().slice(0,10);persist();buildRates();$('rateStatus').textContent=t('ratesOk');render()}).catch(function(){$('rateStatus').textContent=t('ratesFail')})};
$('settingsForm').addEventListener('submit',function(ev){ev.preventDefault();var out=$('sOut').value.trim().toUpperCase(),h=num($('sHours').value),o=num($('sOt').value),ta=num($('sTaxAdmin').value),te=num($('sTaxEmp').value);
if(CUR.indexOf(out)<0||!(h>0)||!(o>=0)||!(ta>=0&&ta<=100)||!(te>=0&&te<=100)){$('settingsError').textContent=t('bad')+' ('+CUR.join(', ')+')';return}
var oldOut=S.settings.out,p=S.settings.perUSD,rr={};
document.querySelectorAll('#ratesGrid input').forEach(function(i){var v=num(i.value);if(v>0)rr[i.dataset.cur]=v});
// rr[c] = payout units per 1 c ; store per USD relative to payout
var pay=p[out]||1;
Object.keys(rr).forEach(function(c){p[c]=pay/rr[c]});
S.settings={out:out,hours:h,ot:o,taxAdmin:ta,taxEmp:te,perUSD:p,fetched:S.settings.fetched};
persist();render();$('settingsDlg').close()});
function sha(s){var d=new TextEncoder().encode('salaryapp:'+s);return crypto.subtle.digest('SHA-256',d).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')})}
$('lockForm').addEventListener('submit',function(ev){ev.preventDefault();var v=$('pin').value;
if(!S.pin){if(v.length<4){$('lockError').textContent=t('bad');return}sha(v).then(function(h){S.pin=h;persist();unlock()})}
else sha(v).then(function(h){if(h===S.pin)unlock();else $('lockError').textContent=t('wrongPin')})});
function unlock(){$('pin').value='';$('lockError').textContent='';$('lockSection').hidden=true;$('appSection').hidden=false;render()}
$('lockNowBtn').onclick=function(){$('appSection').hidden=true;$('lockSection').hidden=false;lockText();$('pin').focus()};
$('fCur').innerHTML=CUR.map(function(c){return '<option>'+c+'</option>'}).join('');
i18n();
$('lockSection').hidden=false;
})();
