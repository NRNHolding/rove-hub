/* ================= APP ROVE — app kecil di HP, terpisah dari HUB (18 Des 2026) =================
   Berkas ini dimuat HANYA oleh rove-hub/app/index.html (salinan HUB versi yang sama, dibuat buat-app.js saat terbit).
   User: "ini app lain ya, jangan masuk ke yang sudah kamu bangun" → app terpisah dengan mesin HUB yang sama
   ("yes, sementara itu dulu … nantinya kita lanjut pakai yang sistem terakhir kita bangun per orang itu").
   User (board): app kecil seperti logbook sales, nyambung ke ERP → mockup per orang & alur satu order → "dari sales".
   Keputusan user: di HP Sales mendarat di beranda app kecil; tanpa tanggal follow-up — "semua di tagih sampai kita menginput
   jawaban untuk bisa ke next step". Semua isian lewat fungsi HUB yang sama (leadNote, kirimKeInquiry, leadBatal, leadAdd,
   leadItemAdd, pl26Jual, mjSales/mjSelesai). ST.view='app', ST._ap = {a:'home'|'log'|'kal'|'jwb', l, o, f, p, q, c, cat, cari} */
const AP_SALES=[['log','Logbook','L','#4b49dc','Catat kunjungan, telepon, atau chat'],['kal','Kalkulator','Rp','#0b716c','Harga katalog Rove 2026'],['jwb','Jawaban client','J','#8f5600','Quotation, DP, sketsa, barang diterima']];
const AP_LEWAT=['Kunjungan','Telepon','WhatsApp','Pameran','Email'];
const AP_JWB=['jwb','dp','skt','tst'];
function apHP(){try{return (window.innerWidth||1200)<=760;}catch(e){return false;}}
function apBoleh(){return !!ST.user&&!!apProfil();}
function apKe(a,x){ST._ap=Object.assign({a:a||'home'},x||{});ST.view='app';ST.cur=null;ST._mj=null;ST._mjAtas=1;render();}
function apSet(k,v){ST._ap=ST._ap||{a:'home'};ST._ap[k]=v;render();}
function apTeks(k,v){ST._ap=ST._ap||{a:'home'};ST._ap[k]=v;}
function apTombol(id,ikon,warna,nama,js,mati){return '<button type="button" class="ap-i'+(mati?' mati':'')+'"'+(mati?' disabled':(' data-f="apBuka_'+id+'" onclick="'+js+'"'))+'><i style="background:'+warna+'">'+esc(ikon)+'</i>'+esc(nama)+'</button>';}
function apKepala(judul,kembali){return '<div class="ap-top">'+(kembali?('<button type="button" class="mj-a" data-f="apKembali" onclick="'+kembali+'">‹ Kembali</button>'):'')+'<b>'+esc(judul)+'</b></div>'+sinkronHtml();}   /* patch315: jam data terakhir diperbarui */
/* ---------- beranda ---------- */
function apHomeSales(){var A=[];try{A=mjSemua().filter(function(x){return x.kel==='kerja'||x.kel==='client';});}catch(e){}
  var buka=function(x){if(x.l)return 'apKe(\'log\','+'{l:'+jsArg(x.id)+'})';if(x.o&&AP_JWB.indexOf(x.f)>=0)return 'apKe(\'jwb\',{o:'+jsArg(x.id)+',f:'+jsArg(x.f)+'})';return 'apKe(\'order\',{o:'+jsArg(x.id)+'})';};
  return apKepala('Rove')+'<div class="ap-isi"><p class="mj-m">'+esc(mjSapa())+' · Sales</p>'+(ST.user==='Holding'?'':notifAjakBlok())+lhAjak()+'<div class="ap-grid">'+AP_SALES.map(function(a){return apTombol(a[0],a[2],a[3],a[1],'apKe(\''+a[0]+'\')');}).join('')+
    apGDTombol()+apTombol('lap','H','#19713f','Laporan harian','lhBuka()')+apTombol('biaya','B','#8a8f9c','Pengajuan biaya','',1)+'</div>'+
    '<div class="mj-kt"><h3>Hari ini</h3>'+(A.length?A.slice(0,6).map(function(x){return '<div class="mj-b">'+mjFoto(x,'kc')+'<div><button type="button" class="mj-n" onclick="'+buka(x)+'">'+esc(x.n)+'</button>'+(x.tg?('<span class="mj-tg">'+esc(x.tg)+'</span>'):'')+'<small>'+esc(x.t)+'</small></div></div>';}).join(''):'<p class="mj-m">Tidak ada yang menunggumu.</p>')+'</div>'+
    '<div class="mj-ak"><a class="mj-t2" data-f="apHub" href="../" style="text-align:center;text-decoration:none">Buka HUB lengkap</a>'+(ST.user==='Sales'?'<button type="button" class="mj-t2" onclick="logout()">Keluar</button>':'')+'</div>'+
    '<p class="mj-m" style="font-size:13.5px">Pengajuan biaya menyusul untuk semua orang.</p>'+apVersiKaki()+'</div>';}
/* ---------- logbook ---------- */
function apLeadAktif(){var q=String((ST._ap||{}).cari||'').toLowerCase();return leadsHidup().filter(function(l){return leadAktif(l)&&(!q||[l.nama,l.kontak,l.produk].join(' ').toLowerCase().indexOf(q)>=0);}).sort(function(a,b){return leadDiam(b)-leadDiam(a);});}
function apBaru(lanjut){ST._apL=lanjut||{a:'log'};leadAdd();}
function apLog(){var S=ST._ap||{},l=S.l?leadsAll().filter(function(x){return x.id===S.l;})[0]:null;
  if(!l||!leadAktif(l)){var L=apLeadAktif();
    return apKepala('Logbook kunjungan','apKe(\'home\')')+'<div class="ap-isi"><div class="mj-sr"><input id="apCari" type="search" placeholder="Cari nama client atau nomor HP" value="'+esc(S.cari||'')+'" onchange="apSet(\'cari\',this.value)"></div>'+
      '<button type="button" class="mj-t1" data-f="apClientBaru" onclick="apBaru()">＋ Client baru</button>'+
      '<div class="mj-kt"><h3>Prospek yang masih ditagih</h3>'+(L.length?L.slice(0,40).map(function(x){var n=Math.max(0,leadDiam(x));return '<div class="mj-b">'+mjFoto({l:x,n:x.nama},'kc')+'<div><button type="button" class="mj-n" data-f="apPilihLead" onclick="apSet(\'l\','+jsArg(x.id)+')">'+esc(x.nama||'Prospek')+'</button>'+(n>=1?('<span class="mj-tg">sudah '+n+' hari</span>'):'')+'<small>'+esc([leadJudul(x),leadQty(x)?(leadQty(x)+' pcs'):''].filter(Boolean).join(', '))+'</small></div></div>';}).join(''):'<p class="mj-m">Tidak ada prospek aktif.</p>')+'</div></div>';}
  var c=S.c||'',G=(Array.isArray(l.log)?l.log:[]).slice(-3).reverse(),id=jsArg(l.id);
  return apKepala('Logbook kunjungan','apSet(\'l\',\'\')')+'<div class="ap-isi"><div class="mj-kt mj-b">'+mjFoto({l:l,n:l.nama},'kc')+'<div><b>'+esc(l.nama||'Prospek')+'</b><small>'+esc([leadJudul(l),leadQty(l)?(leadQty(l)+' pcs'):'',l.kontak].filter(Boolean).join(', '))+'</small></div></div>'+
    mjK('Lewat',AP_LEWAT.map(function(x){return mjC(x,c===x,'apSet(\'c\','+(c===x?'\'\'':jsArg(x))+')');}).join(''),1)+
    '<label class="mj-i lb"><span>Hasilnya</span><textarea id="apCatat" data-f="apCatat" placeholder="mis. client minta contoh warna, keputusan minggu depan" oninput="apTeks(\'catat\',this.value)">'+esc(S.catat||'')+'</textarea></label>'+
    '<div class="ap-ak"><button type="button" class="mj-t1" data-f="apSimpanLog" onclick="apSimpanLog('+id+')">Simpan, masih dibicarakan</button>'+
    '<button type="button" class="mj-t2" data-f="apJadiOrder" onclick="apJadiOrder('+id+')">Jadi order</button><button type="button" class="mj-t2" data-f="apBatal" onclick="apBatalLead('+id+')">Tidak jadi</button></div>'+
    '<p class="mj-m" style="font-size:13.5px">Prospek tetap ditagih tiap hari sampai jadi order atau dicatat tidak jadi.</p>'+
    (G.length?('<div class="mj-kt"><h3>Catatan sebelumnya</h3>'+G.map(function(x){return '<div class="mj-lg"><span>'+esc(x.t||'')+(x.by?(', '+esc(x.by)):'')+'</span>'+esc(String(x.txt||'').replace(/<[^>]+>/g,''))+'</div>';}).join('')+'</div>'):'')+'</div>';}
function apCatatan(){var S=ST._ap||{},e=document.getElementById('apCatat'),t=String((e&&e.value)||S.catat||'').trim();return t?((S.c?('['+S.c+'] '):'')+t):'';}
function apSimpanLog(id){var t=apCatatan();if(!t){alert('Tulis dulu hasilnya, mis. client minta contoh warna.');return;}
  ST._ap={a:'log',ok:'Tersimpan di prospek. Tetap ditagih sampai ada jawaban.'};leadNote(id,t);kilat('✓ Kunjungan dicatat');}
function apJadiOrder(id){var t=apCatatan();if(t){var R0=render;render=function(){};try{leadNote(id,t);}finally{render=R0;}}
  var l=leadsAll().filter(function(x){return x.id===id;})[0],n=(l&&l.nama)||'Prospek';ST.view='app';kirimKeInquiry(id);ST.cur=null;ST.view='app';
  var o=(ST.orders||[]).filter(function(x){return !x.deleted&&x.fromLead===id;})[0];ST._ap=o?{a:'log',ok:n+' jadi order. Lengkapi detail pesanannya di HUB (Meja kerja).',hub:1}:{a:'log',l:id};render();}
function apBatalLead(id){var t=apCatatan();if(t){var R0=render;render=function(){};try{leadNote(id,t);}finally{render=R0;}}leadBatal(id);}
/* ---------- kalkulator ---------- */
function apProduk(){var q=String((ST._ap||{}).cariP||'').toLowerCase();return catalog().filter(function(r){return r&&r.name&&pl26(r)&&(!q||String(r.name).toLowerCase().indexOf(q)>=0);});}
function apKal(){var S=ST._ap||{},P=apProduk(),r=S.p?catalog().filter(function(x){return x.name===S.p;})[0]:null,q=+S.q||100;
  var h=apKepala('Kalkulator harga','apKe(\'home\')')+'<div class="ap-isi">';
  if(!r)return h+'<div class="mj-sr"><input type="search" placeholder="Cari produk katalog" value="'+esc(S.cariP||'')+'" onchange="apSet(\'cariP\',this.value)"></div><div class="ap-pk">'+(P.length?P.slice(0,60).map(function(x){return '<button type="button" data-f="apProduk" onclick="apSet(\'p\','+jsArg(x.name)+')">'+(x.img?imgTag(x.img,'width:100%;aspect-ratio:1;object-fit:cover;border-radius:9px',''):'<span class="ap-ko"></span>')+'<b>'+esc(x.name)+'</b><small>'+esc(pl26Rb(pl26Jual(x,PL26_QTY[PL26_QTY.length-1])))+' – '+esc(pl26Rb(pl26Jual(x,PL26_QTY[0])))+'</small></button>';}).join(''):'<p class="mj-m">Belum ada produk berharga Katalog Rove 2026.</p>')+'</div></div>';
  var hp=pl26Jual(r,q),tier=PL26_QTY.filter(function(t){return q>=t;}).slice(-1)[0];
  return h+'<div class="mj-kt mj-b">'+(r.img?('<span class="mj-f kc">'+imgTag(r.img,'width:100%;height:100%;object-fit:cover','')+'</span>'):'<span class="mj-f kc mj-fk">'+esc(String(r.name).charAt(0))+'</span>')+'<div><b>'+esc(r.name)+'</b><small>Katalog Rove 2026</small></div><button type="button" class="mj-t2" onclick="apSet(\'p\',\'\')">Ganti</button></div>'+
    '<label class="mj-i lb"><span>Jumlah (pcs)</span><input type="number" min="1" inputmode="numeric" data-f="apQty" value="'+q+'" onchange="apSet(\'q\',Math.max(1,+this.value||1))"></label>'+
    mjK('Tingkat harga',PL26_QTY.map(function(t){return mjC(t+'+ pcs',tier===t,'apSet(\'q\','+t+')');}).join(''),1)+
    (hp?('<div class="ap-tot"><small>'+esc(r.name)+', '+q+' pcs'+(tier?(', harga tingkat '+tier+'+'):'')+'</small><b>'+fmt0(hp)+' / pcs</b><small>Total '+fmt0(hp*q)+'</small></div>'):'<p class="mj-wn">Jumlah di bawah '+PL26_QTY[0]+' pcs belum ada harga katalognya. Tanyakan ke Danis.</p>')+
    '<p class="mj-m" style="font-size:13.5px">Soft pouch dan thank you card sudah termasuk harga katalog. Logo dan tambahan lain dihitung di harga jual.</p>'+
    '<div class="ap-ak"><button type="button" class="mj-t1" data-f="apKalBaru" onclick="apKalProspek()">Jadikan prospek baru</button><button type="button" class="mj-t2" data-f="apKalTambah" onclick="apSet(\'pilihL\',1)">Tambah ke prospek yang ada</button></div>'+
    (S.pilihL?('<div class="mj-kt"><h3>Tambah ke prospek</h3>'+apLeadAktif().slice(0,30).map(function(x){return '<div class="mj-b nf"><div><b>'+esc(x.nama||'Prospek')+'</b><small>'+esc(leadJudul(x)||'')+'</small></div><button type="button" class="mj-t2" data-f="apKalKe" onclick="apKalKe('+jsArg(x.id)+')">Tambah</button></div>';}).join('')+'</div>'):'')+'</div>';}
function apKalItem(id){var S=ST._ap||{},r=catalog().filter(function(x){return x.name===S.p;})[0],l=leadsAll().filter(function(x){return x.id===id;})[0];if(!r||!l)return;
  var q=Math.max(1,+S.q||1),R0=render;render=function(){};try{leadItemAdd(id,r.name,r.img||'');}finally{render=R0;}
  var I=leadItems(l),it=I.filter(function(x){return x.nama===r.name;})[0];if(it){it.qty=q;if(I.length===1){l.qty=q;}}l._m=Date.now();saveLeads();}
function apKalKe(id){apKalItem(id);ST._ap={a:'log',l:id};render();kilat('✓ Produk ditambahkan ke prospek');}
function apKalProspek(){var S=ST._ap||{};apBaru({a:'log',kal:{p:S.p,q:S.q}});}
/* sesudah prospek baru dibuat dari app: tambahkan produk kalkulator, buka logbook prospek itu */
function apSesudahLead(id){var L=ST._apL;ST._apL=0;if(L&&L.kal){ST._ap={a:'kal',p:L.kal.p,q:L.kal.q};apKalItem(id);}ST._ap={a:'log',l:id};ST.view='app';render();}
/* ---------- jawaban client ---------- */
function apJwbDaftar(){var A=[];try{A=mjSemua().filter(function(x){return x.o&&AP_JWB.indexOf(x.f)>=0&&(x.kel==='client'||x.kel==='kerja');});}catch(e){}return A;}
function apJwb(){var S=ST._ap||{},o=S.o?mjOrder(S.o):null;
  if(o){var T=mjTugas(o);if(AP_JWB.indexOf(T.f)<0){ST._ap={a:'jwb',ok:'Tercatat. '+(o.customer||'Order')+' sudah pindah ke langkah berikutnya.'};o=null;}}
  if(!o){var A=apJwbDaftar();return apKepala('Jawaban client','apKe(\'home\')')+'<div class="ap-isi">'+(S.ok?('<p class="ap-ok">'+esc(S.ok)+'</p>'):'')+'<div class="mj-kt"><h3>Menunggu client</h3>'+(A.length?A.map(function(x){return '<div class="mj-b">'+mjFoto(x,'kc')+'<div><b>'+esc(x.n)+'</b><small>'+esc(x.t)+'</small></div><button type="button" class="mj-t2" data-f="apJwbBuka" onclick="apKe(\'jwb\',{o:'+jsArg(x.id)+',f:'+jsArg(x.f)+'})">Catat</button></div>';}).join(''):'<p class="mj-m">Tidak ada yang menunggu jawaban client.</p>')+'</div></div>';}
  var f=mjTugas(o).f,B=mjSales(o,f),id=jsArg(o.id);
  return apKepala('Jawaban client','apKe(\'jwb\')')+'<div class="ap-isi"><div class="mj-kt mj-b">'+mjFoto({o:o,n:o.customer},'kc')+'<div><b>'+esc(o.customer||'')+'</b><small>'+esc([o.product,o.qty?(o.qty+' pcs'):''].filter(Boolean).join(', '))+'</small></div></div>'+gjBlok(o)+
    B.map(function(x){return '<div class="mj-q"><div><h2>'+esc(x.t)+'</h2>'+(x.s?('<p class="mj-m">'+esc(x.s)+'</p>'):'')+'</div><div class="mj-g">'+x.h+'</div></div>'+(x.pilih?'':('<div class="mj-ak kn"><button type="button" class="mj-t1" data-f="apJwbSelesai" onclick="apJwbSelesai('+id+','+jsArg(f)+')">Selesai</button></div>'));}).join('')+'</div>';}
function apJwbSelesai(id,f){ST._mj={o:id,f:f,s:0};mjSelesai(id);ST._mj=null;ST.view='app';render();}
function apOrder(){var S=ST._ap||{},o=S.o?mjOrder(S.o):null;if(!o)return apHome();var T=mjTugas(o);
  return apKepala(o.customer||'Order','apKe(\'home\')')+'<div class="ap-isi"><div class="mj-kt mj-b">'+mjFoto({o:o,n:o.customer},'kc')+'<div><b>'+esc(o.customer||'')+'</b><small>'+esc([o.product,o.qty?(o.qty+' pcs'):''].filter(Boolean).join(', '))+'</small></div></div>'+
    '<div class="mj-kt"><h3>Sekarang</h3><p>'+esc(T.t)+'</p><p class="mj-m">Bagian ini dikerjakan di HUB lengkap.</p><a class="mj-t1" href="../" style="text-align:center;text-decoration:none">Buka HUB lengkap</a></div></div>';}

/* ================= APP ROVE UNTUK SEMUA ORANG (19 Des 2026) =================
   User: "lanjutkan app kecil untuk semua, ga hanya danis, langsung gas aja".
   Tiap orang mendapat app sesuai profil Meja kerjanya (MJ_ORANG: pf = Danis, ep = Andhika, cm = Jessica). Daftar tugas = pfSemua /
   pfTugas; isian = pfLangkah (panel HUB yang sama); Selesai = pfSelesai (syarat fase HUB). Tak ada aturan kedua. */
const AP_ORANG={
  pf:[['hrg','Harga vendor','H','#0b716c','Minta & catat harga vendor, tanggal, biaya lain',[1,2,7]],
      ['dok','Dokumen','D','#4b49dc','Quotation, faktur pajak, invoice pelunasan',[4,6,16]],
      ['uang','Uang','U','#8f5600','DP, pelunasan, bayar vendor',[11,15,17,20]],
      ['prod','Produksi','P','#a3265a','PO Radja, produksi, tutup order',[10,12,21]]],
  ep:[['pov','PO vendor','V','#8f5600','PO box, pouch, kartu, dan vendor lain',[10,12]],
      ['gud','Gudang','G','#0b716c','Terima barang, foto barang jadi',[13,14,16]],
      ['kirim','Kirim','K','#4b49dc','Ongkir, resi, serah terima',[2,18,22]],
      ['live','Live event','E','#a3265a','Operator & persiapan acara',[19]]],
  cm:[['skt','Sketsa','S','#a3265a','Logo, preview desain, warna logo',[0,1,2,3,4,5,6,7,8,9,10]],
      ['dk','Dokumentasi','F','#4b49dc','Foto produk jadi & catatan konten',[14]],
      ['kon','Konten','K','#0b716c','Planner Konten',[]]],
  /* patch304 (user: "app rove untuk direktur boleh"): isinya sama dengan Dashboard Direktur di HUB */
  dr:[['ord','Order','O','#4b49dc','Setujui atau tolak order, dan spesifikasi sebelum PO',[3,10]],
      ['byr','Pembayaran','B','#8f5600','Setujui pembayaran vendor dan biaya rutin',[]],
      ['lain','Keputusan lain','L','#a3265a','PO gabungan, tambahan order, tanpa DP, client VIP, pembelian',[]],
      ['tim','Pekerjaan tim','T','#0b716c','Siapa mengerjakan apa, dan order sudah sampai mana',[]]]};
/* tombol di kartu HUB yang membuka halaman order lengkap diarahkan ke HUB */
function apHubBuka(id){location.href='../?o='+encodeURIComponent(id);}
function apHubkan(h){return String(h||'').split('openOrder(').join('apHubBuka(').split("ST._mj=null;ST.cur=null;ST.view=\\'buy\\';render()").join("location.href=\\'../?ke=beli\\'").split("ST._mj=null;ST.cur=null;ST.view='buy';render()").join("location.href='../?ke=beli'");}
function apDrJumlah(D){return {ord:D.order.length,byr:D.bayar.length,lain:D.gab.length+D.tbh.length+D.dp.length+D.vip.length+D.beli.length,tim:0};}
function apDrHome(){var D=drData(),N=apDrJumlah(D),A=AP_ORANG.dr;
  return apKepala('Rove')+'<div class="ap-isi">'+apProfilChip()+'<p class="mj-m">'+esc(pfSapa())+' · Direktur</p>'+(ST.user==='Holding'?'':notifAjakBlok())+
    '<div class="ap-grid">'+A.map(function(a){return apTombol(a[0],a[2],a[3],a[1]+(N[a[0]]?(' ('+N[a[0]]+')'):''),'apKe(\'dr\',{app:'+jsArg(a[0])+'})');}).join('')+apAUTombol()+apGDTombol()+'</div>'+
    '<div class="mj-kt"><h3>'+(D.n?(D.n+' keputusan menunggu'):'Semua sudah diputuskan')+'</h3>'+(D.n?A.filter(function(a){return N[a[0]];}).map(function(a){return '<div class="mj-b nf"><div><b>'+esc(a[1])+' ('+N[a[0]]+')</b><small>'+esc(a[4])+'</small></div><button type="button" class="mj-t1" onclick="apKe(\'dr\',{app:'+jsArg(a[0])+'})">Buka</button></div>';}).join(''):'<p class="mj-m">Tidak ada yang menunggu persetujuanmu sekarang.</p>')+'</div>'+
    '<div class="mj-ak"><a class="mj-t2" data-f="apHub" href="../" style="text-align:center;text-decoration:none">Buka HUB lengkap</a>'+(ST.user!=='Holding'?'<button type="button" class="mj-t2" onclick="logout()">Keluar</button>':'')+'</div>'+apVersiKaki()+'</div>';}
function apDr(){var S=ST._ap||{},a=AP_ORANG.dr.filter(function(x){return x[0]===S.app;})[0];if(!a)return apDrHome();var h='';
  if(a[0]==='tim')h=timHtml().replace('<h1>Pekerjaan tim</h1>','');
  else{var D=drData(),X=drKartu(D);h=a[0]==='ord'?X.order.split('pfBuka(').join('apDrOrder('):a[0]==='byr'?(D.bayar.length?('<div class="mj-hub">'+bayarAjuDirekturBlok()+'</div>'):''):(X.dp+X.tbh+X.vip+X.beli+X.gab);
    if(!h)h='<div class="mj-kt"><p class="mj-m">Tidak ada yang menunggu di sini.</p></div>';}
  return apKepala(a[1],'apKe(\'home\')')+'<div class="ap-isi">'+(S.ok?('<p class="ap-ok">'+esc(S.ok)+'</p>'):'')+'<p class="mj-m">'+esc(a[4])+'</p>'+apHubkan(h)+'</div>';}
/* patch305: layar laporan sama dengan di HUB; Holding yang melihat app orang lain mendapat laporan timnya */
function apLapor(){return apKepala('Laporan harian','apKe(\'home\')')+'<div class="ap-isi">'+(timBoleh()?('<div class="tim">'+(apHubkan(lhTim()).replace('<h2>Laporan harian</h2>','')||'<p>Laporan harian butuh sambungan ke server. Coba muat ulang.</p>')+'</div>'):lhHtml().replace('<h1>Laporan harian</h1>',''))+'</div>';}
function apDrOrder(id){apBukaOrder('ord',id);}
const AP_NAMA={sales:'Sales',pf:'PM & Finance',ep:'Event, Packing & Gudang',cm:'Creative & Marketing',dr:'Direktur',au:'Sales AU'};
/* profil app: Holding memilih; yang lain dari jabatannya */
function apProfil(){if(!ST.user)return '';if(ST.user==='Holding'){var p=ST._apSiapa||'sales';ST._mjSiapa=(p==='sales')?'':p;return p;}
  if(myRoles().indexOf('Sales')>=0)return 'sales';var m=pfMode();return AP_NAMA[m]?m:'';}
function apPilihProfil(p){ST._apSiapa=p;ST._mjSiapa=(p==='sales')?'':p;apKe('home');}
function apProfilChip(){if(ST.user!=='Holding')return '';var p=apProfil();
  return mjK('Lihat app sebagai',Object.keys(AP_NAMA).map(function(k){return mjC(AP_NAMA[k],p===k,'apPilihProfil('+jsArg(k)+')');}).join(''),1);}
function apDaftarApp(id){var P=apProfil(),A=(AP_ORANG[P]||[]).filter(function(x){return x[0]===id;})[0];if(!A)return [];
  return pfSemua().filter(function(x){if(x.kel!=='kerja'&&x.kel!=='tunggu')return false;var f=x.o.phase||0;
    if(P==='cm'&&id==='skt')return f<=10&&(f===8||f===10||x.t==='Buat preview lebih awal');
    return A[5].indexOf(f)>=0;});}
function apHome(){var P=apProfil();if(P==='dr')return apDrHome();if(P==='au')return apAUHome();if(P==='sales')return apHomeSales().replace('<div class="ap-isi">','<div class="ap-isi">'+apProfilChip());
  var A=AP_ORANG[P]||[],K=pfSemua().filter(function(x){return x.kel==='kerja'||x.kel==='tunggu';});
  var buka=function(x){var id='';A.forEach(function(a){if(!id&&apDaftarApp(a[0]).some(function(y){return y.id===x.id;}))id=a[0];});return id?('apBukaOrder('+jsArg(id)+','+jsArg(x.id)+')'):('apKe(\'order\',{o:'+jsArg(x.id)+'})');};
  var samping='';try{samping=P==='pf'?pfUangKartu():P==='ep'?pfGudangKartu():'';}catch(e){}
  samping=samping.replace(/<button type="button" class="mj-a" onclick="mjKe\([^"]*\)">[^<]*<\/button>/g,'');
  return apKepala('Rove')+'<div class="ap-isi">'+apProfilChip()+'<p class="mj-m">'+esc(pfSapa())+' · '+esc(AP_NAMA[P]||'')+'</p>'+(ST.user==='Holding'?'':notifAjakBlok())+lhAjak()+
    '<div class="ap-grid">'+A.map(function(a){var n=a[0]==='kon'?0:apDaftarApp(a[0]).length;return apTombol(a[0],a[2],a[3],a[1]+(n?(' ('+n+')'):''),'apKe('+jsArg(a[0]==='kon'?'kon':'m')+','+(a[0]==='kon'?'{}':'{app:'+jsArg(a[0])+'}')+')');}).join('')+
      apAUTombol()+apGDTombol()+apAgTombol()+apTombol('lap','H','#19713f','Laporan harian','lhBuka()')+apTombol('biaya','B','#8a8f9c','Pengajuan biaya','',1)+'</div>'+
    '<div class="mj-kt"><h3>Hari ini</h3>'+(K.length?K.slice(0,6).map(function(x){return '<div class="mj-b">'+mjFoto(x,'kc')+'<div><button type="button" class="mj-n" onclick="'+buka(x)+'">'+esc(x.n)+'</button>'+pfTopiH(x.h)+(x.tg?('<span class="mj-tg">'+esc(x.tg)+'</span>'):'')+'<small>'+esc(x.t)+'</small></div></div>';}).join(''):'<p class="mj-m">Tidak ada yang menunggumu.</p>')+'</div>'+
    samping+'<div class="mj-ak"><a class="mj-t2" data-f="apHub" href="../" style="text-align:center;text-decoration:none">Buka HUB lengkap</a>'+(ST.user!=='Holding'?'<button type="button" class="mj-t2" onclick="logout()">Keluar</button>':'')+'</div>'+apVersiKaki()+'</div>';}
function apListApp(){var S=ST._ap||{},P=apProfil();if(P==='dr')return apDr();var A=(AP_ORANG[P]||[]).filter(function(x){return x[0]===S.app;})[0];if(!A)return apHome();var L=apDaftarApp(A[0]);
  return apKepala(A[1],'apKe(\'home\')')+'<div class="ap-isi">'+(S.ok?('<p class="ap-ok">'+esc(S.ok)+'</p>'):'')+'<p class="mj-m">'+esc(A[4])+'</p><div class="mj-kt">'+
    (L.length?L.map(function(x){return '<div class="mj-b">'+mjFoto(x,'kc')+'<div><b>'+esc(x.n)+'</b>'+pfTopiH(x.h)+(x.tg?('<span class="mj-tg">'+esc(x.tg)+'</span>'):'')+'<small>'+esc(x.t)+'</small><small>'+esc(x.p)+'</small></div><button type="button" class="mj-t'+(x.kel==='kerja'?'1':'2')+'" data-f="apBukaOrder" onclick="apBukaOrder('+jsArg(A[0])+','+jsArg(x.id)+')">'+(x.kel==='kerja'?'Kerjakan':'Catat')+'</button></div>';}).join(''):'<p class="mj-m">Tidak ada yang menunggu di sini.</p>')+'</div></div>';}
function apBukaOrder(app,id){var o=mjOrder(id);if(!o)return;ST._ap={a:'d',app:app,o:id,ph:o.phase||0};ST._mj={o:id,f:'pf',ph:o.phase||0,s:tjMulai(o)};ST._tjK='';ST.view='app';ST._mjAtas=1;render();}
function apDetail(){var S=ST._ap||{},o=S.o?mjOrder(S.o):null;if(!o){ST._ap={a:'m',app:S.app};return apListApp();}
  if((o.phase||0)!==S.ph||o.status==='Cancel'||o.done){ST._mj=null;ST._ap={a:'m',app:S.app,ok:(o.customer||'Order')+' sudah pindah ke langkah berikutnya.'};return apListApp();}
  if(!ST._mj||ST._mj.o!==o.id)ST._mj={o:o.id,f:'pf',ph:o.phase||0,s:0};
  var h=pfAlur(o).split("mjKe(ST._mjP||'kerja')").join('apKe(\'m\',{app:'+jsArg(S.app)+'})');
  return '<div class="ap-isi">'+h+'</div>';}
/* konten (Jessica) */
function apKon(){var S=ST._ap||{},T=[],D=[];try{T=konTugasDaftar();D=pfKontenDekat();}catch(e){}var k=S.k?konCari(S.k):null;
  if(k)return apKepala(k.judul||'Konten','apKe(\'kon\')')+'<div class="ap-isi"><div class="mj-kt"><b>'+esc(k.judul||'')+'</b><small class="mj-m">'+esc([k.platform,k.tipe,k.jenis].filter(Boolean).join(' · '))+'</small></div>'+
    mjK('Status',KON_ST.map(function(x){return mjC(x,k.status===x,'konSet('+jsArg(k.id)+',\'status\','+jsArg(x)+')');}).join(''),1)+
    '<label class="mj-i lb"><span>Tanggal tayang</span><input type="date" value="'+esc(k.tgl||'')+'" onchange="konSet('+jsArg(k.id)+',\'tgl\',this.value)"></label>'+
    '<label class="mj-i lb"><span>Tanggal produksi</span><input type="date" value="'+esc(k.prod||'')+'" onchange="konSet('+jsArg(k.id)+',\'prod\',this.value)"></label>'+
    '<p class="mj-m" style="font-size:13.5px">Isian lengkap (output, agency, yang mengunggah) ada di Planner Konten HUB.</p></div>';
  var ada={},L=[];T.forEach(function(x){ada[x.k.id]=1;L.push([x.k,x.teks]);});D.forEach(function(x){if(!ada[x.k.id])L.push([x.k,'tayang '+tglID(x.k.tgl)]);});
  return apKepala('Konten','apKe(\'home\')')+'<div class="ap-isi"><div class="mj-kt">'+(L.length?L.map(function(r){return '<div class="mj-b nf"><div><b>'+esc(r[0].judul||'Konten')+'</b><span class="mj-pr mk">'+esc(r[0].status||'')+'</span><small>'+esc(r[1])+'</small></div><button type="button" class="mj-t2" data-f="apKonBuka" onclick="apKe(\'kon\',{k:'+jsArg(r[0].id)+'})">Buka</button></div>';}).join(''):'<p class="mj-m">Tidak ada konten dalam 2 minggu ke depan.</p>')+'</div>'+
    '<a class="mj-t2" href="../" style="text-align:center;text-decoration:none">Buat konten baru di HUB</a></div>';}

/* ---------- tampilan ---------- */
function renderApp(){var m=document.getElementById('main')||document.querySelector('#main');if(!m)return;
  if(!apBoleh()){m.innerHTML='<div class="mejaS apS">'+apKepala('Rove')+'<div class="ap-isi"><div class="mj-kt"><h3>App untuk jabatanmu belum ada</h3><p class="mj-m">Sementara itu, pakai HUB lengkap.</p><a class="mj-t1" href="../" style="text-align:center;text-decoration:none">Buka HUB lengkap</a><button type="button" class="mj-t2" onclick="logout()">Keluar</button></div></div></div>';return;}
  var S=ST._ap||(ST._ap={a:'home'}),h='';
  try{h=S.a==='log'?apLog():S.a==='kal'?apKal():S.a==='jwb'?apJwb():S.a==='order'?apOrder():S.a==='m'?apListApp():S.a==='d'?apDetail():S.a==='kon'?apKon():S.a==='dr'?apDr():S.a==='au'?apAU():S.a==='stok'?apGD('stok'):S.a==='agensi'?apAg():S.a==='tm'?apGD('tm'):S.a==='lapor'?apLapor():apHome();}
  catch(e){console.warn('app',e);h=apKepala('Rove','apKe(\'home\')')+'<div class="ap-isi"><div class="mj-kt"><h3>Bagian ini gagal ditampilkan</h3><p class="mj-m">'+esc(e.message||e)+'</p><button type="button" class="mj-t2" onclick="mjKe(\'kerja\')">Buka Meja kerja</button></div></div>';}
  if(S.ok&&S.a==='log'&&!S.l){h=h.replace('<div class="ap-isi">','<div class="ap-isi"><p class="ap-ok">'+esc(S.ok)+(S.hub?' <a href="../">Buka HUB</a>':'')+'</p>');}
  m.innerHTML='<div class="mejaS apS">'+h+'</div>';
  if(ST._mjAtas){ST._mjAtas=0;try{m.scrollTop=0;window.scrollTo(0,0);}catch(e){}}}
try{(function(T){Object.keys(T).forEach(function(k){if(!(k in EN))EN[k]=T[k];});})({'Logbook':'Logbook','Kalkulator':'Calculator','Jawaban client':'Client replies','Laporan harian':'Daily report','Pengajuan biaya':'Expense claim','Hari ini':'Today','Buka Meja kerja':'Open My desk','Logbook kunjungan':'Visit logbook','＋ Client baru':'＋ New client','Prospek yang masih ditagih':'Leads still being chased','Lewat':'Via','Hasilnya':'Outcome','Simpan, masih dibicarakan':'Save, still talking','Jadi order':'Became an order','Tidak jadi':'Not going ahead','Catatan sebelumnya':'Earlier notes','Kalkulator harga':'Price calculator','Jumlah (pcs)':'Quantity (pcs)','Tingkat harga':'Price tier','Jadikan prospek baru':'Make a new lead','Tambah ke prospek yang ada':'Add to an existing lead','Tambah ke prospek':'Add to lead','Tambah':'Add','Ganti':'Change','Menunggu client':'Waiting for client','Catat':'Record','‹ Kembali':'‹ Back','App HP':'Phone app','Versi baru tersedia':'New version available','Versi yang sekarang tetap bisa dipakai sampai kamu update.':'You can keep using this version until you update.','Update app':'Update app','Mengunduh…':'Downloading…','Nanti':'Later','Cek update':'Check for updates','Versi':'Version','Memeriksa…':'Checking…','Sudah versi terbaru.':'You have the latest version.','Tidak bisa memeriksa. Cek internet.':'Could not check. Check your internet.','Versi baru belum siap diunduh. Coba lagi beberapa menit lagi.':'The new version is not ready to download yet. Try again in a few minutes.','Gagal mengunduh. Cek internet, lalu coba lagi. Versi sekarang tetap dipakai.':'Download failed. Check your internet and try again. The current version stays in use.'});}catch(e){}

function apBukaDari(id){if(!ST.user||!mjOrder(id))return false;var P=apProfil();if(!P)return false;
  if(P==='sales'){var x=null;try{x=mjSemua().filter(function(y){return y.o&&y.id===id;})[0];}catch(e){}ST._ap=(x&&AP_JWB.indexOf(x.f)>=0)?{a:'jwb',o:id,f:x.f}:{a:'order',o:id};ST.view='app';render();return true;}
  var A=(AP_ORANG[P]||[]).filter(function(a){return a[0]!=='kon'&&apDaftarApp(a[0]).some(function(y){return y.id===id;});})[0];if(A){apBukaOrder(A[0],id);return true;}
  ST._ap={a:'order',o:id};ST.view='app';render();return true;}
/* ================= UPDATE APP (21 Des 2026) =================
   User: "versi sebelumnya tetap di pakai, dan akan update ketika di pencet update app".
   sw.js membuka app dari versi yang terpasang di perangkat. Di sini: memeriksa versi.txt, menampilkan ajakan di beranda dan
   layar masuk saja (tak mengganggu isian), dan memasang versi baru hanya saat tombolnya ditekan. Unduhan gagal = versi lama tetap. */
function apVersiTeks(v){var m=/^(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)/.exec(String(v||''));return m?(m[3]+'/'+m[2]+'/'+m[1]+' '+m[4]+'.'+m[5]):'';}
function apVersiSet(t){t=String(t||'').trim();ST._apBaru=(VERSI!=='-'&&/^\d{8}-\d{6}$/.test(t)&&t>VERSI)?t:'';}
function apVersiCek(manual){if(VERSI==='-')return;if(manual){ST._apVp='Memeriksa…';apVersiPasang();}
  try{fetch('versi.txt?t='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text();}).then(function(t){apVersiSet(t);if(manual){ST._apVp=ST._apBaru?'':'Sudah versi terbaru.';}apVersiPasang();if(ST._apBaru)versiCatMuat(ST._apBaru,apVersiPasang);})
    .catch(function(){if(manual){ST._apVp='Tidak bisa memeriksa. Cek internet.';apVersiPasang();}});}catch(e){}}
function apVersiKakiIsi(){if(VERSI==='-')return '';return '<span>Versi</span> '+esc(apVersiTeks(VERSI))+(ST._apVp?(' · <span>'+esc(ST._apVp)+'</span>'):'')+' <button type="button" class="mj-a" onclick="'+(ST._apBaru?'apUpdate()':'apVersiCek(1)')+'"'+(ST._apUnduh?' disabled':'')+'>'+(ST._apUnduh?'Mengunduh…':ST._apBaru?'Update app':'Cek update')+'</button> <button type="button" class="mj-a" onclick="versiCatBuka()">Yang baru</button>';}
function apVersiKaki(){return '<p class="mj-m" id="apVersi" style="font-size:13.5px;text-align:center">'+apVersiKakiIsi()+'</p>';}
function apVersiPasang(){try{var k=document.getElementById('apVersi');if(k)k.innerHTML=apVersiKakiIsi();
  /* pita kuning di atas (patch308): layar masuk, beranda, dan daftar — bukan di layar isian, supaya ketikan yang belum disimpan tak hilang */
  var ada=!!ST._apBaru&&(!ST.user||!apBoleh()||['home','m'].indexOf((ST._ap||{a:'home'}).a)>=0);
  versiPita('apBaru',ada?{gagal:ST._apVg,unduh:ST._apUnduh,fn:'apUpdate()'}:null);}catch(e){console.warn('versi',e);}}
function apUpdate(){if(ST._apUnduh)return;ST._apUnduh=1;ST._apVg='';apVersiPasang();
  var gagal=function(p){ST._apUnduh=0;ST._apVg=p;apVersiPasang();},ulang=function(){location.replace(location.origin+location.pathname+'?v='+Date.now());};
  if(typeof caches==='undefined'){ulang();return Promise.resolve();}
  return fetch('./?t='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text();}).then(function(t){
    var m=/const VERSI='([^']+)';/.exec(t);
    if(!m||!(m[1]>VERSI)||!/<\/html>\s*$/.test(t)){gagal('Versi baru belum siap diunduh. Coba lagi beberapa menit lagi.');return;}
    return caches.open('rove-app').then(function(c){return c.put(new URL('__app',location.href).href,new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}));}).then(ulang);
  }).catch(function(){gagal('Gagal mengunduh. Cek internet, lalu coba lagi. Versi sekarang tetap dipakai.');});}
/* tanda untuk sw.js: versi ini berhasil tampil */
function apVersiSehat(){try{if(typeof caches!=='undefined'&&VERSI!=='-')caches.open('rove-app').then(function(c){return c.put(new URL('__buka',location.href).href,new Response('0'));}).catch(function(){});}catch(e){}}

/* ---------- menyambung ke mesin HUB ---------- */
(function(){
  try{var st=document.createElement('style');st.textContent='.apS{max-width:560px;margin:0 auto}.ap-top{display:flex;align-items:center;gap:10px;padding:12px 16px;background:#fff;border-bottom:1px solid var(--mjl);position:sticky;top:0;z-index:2}.ap-top b{font:700 20px Georgia,serif;flex:1}.ap-isi{padding:16px;display:grid;gap:14px}.ap-isi .mj-kt{margin:0}.ap-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 8px}.ap-i{border:0;background:none;display:grid;gap:6px;justify-items:center;font-size:13.5px;font-weight:600;text-align:center;color:inherit}.ap-i i{width:62px;height:62px;border-radius:18px;display:grid;place-items:center;font:700 22px Georgia,serif;font-style:normal;color:#fff}.ap-i.mati{opacity:.45}.ap-ak{display:grid;gap:8px}.ap-ak button{width:100%}.ap-pk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ap-pk button{border:1.5px solid var(--mjl);background:#fff;border-radius:14px;padding:8px;display:grid;gap:4px;text-align:left;color:inherit}.ap-pk small{color:var(--mjm);font-size:13px}.ap-ko{display:block;aspect-ratio:1;border-radius:9px;background:var(--mjt)}.ap-tot{background:var(--mjn);color:#fff;border-radius:16px;padding:14px;display:grid;gap:2px}.ap-tot b{font:700 26px Georgia,serif}.ap-tot small{color:#c6cde3}.ap-ok{background:#e3f4ea;color:#19713f;border-radius:12px;padding:10px 12px;font-weight:600}a.mj-t1,a.mj-t2{display:block}';document.head.appendChild(st);}catch(e){}
  try{document.title='Rove';}catch(e){}
  /* prospek yang baru dibuat dari app dibuka di logbook app, bukan di papan HUB */
  bukaProspek=function(id){if(ST._apL){apSesudahLead(id);return;}ST._ap={a:'log',l:id};ST.view='app';render();};
  /* Simpan di tahap milik orang lain (mis. Project Pricing): kembali ke daftar app-nya */
  var PS=pfSelesai;pfSelesai=function(id){var S=ST._ap||{};PS(id);if(ST.view==='app'||S.a==='d'){var o=mjOrder(id);if(S.a==='d'&&o&&(o.phase||0)===S.ph&&!ST._mj){ST._ap={a:'m',app:S.app,ok:'Tersimpan.'};render();}}};
  drBuka=function(){if(ST.user==='Holding')ST._apSiapa='dr';apKe('home');};
  lhBuka=function(){apKe('lapor');};
  /* notifikasi diklik: buka order itu di app yang memegangnya (patch296) */
  try{navigator.serviceWorker.addEventListener('message',function(e){var d=e&&e.data;if(d&&d.hub==='bukaOrder'&&d.id)apBukaDari(d.id);});}catch(e){}
  /* sesudah login, layar selalu app; layar masuk tetap milik HUB */
  var R0=render;
  render=function(){if(!ST.user){document.body.classList.remove('mjOn','mjPenuh','apMode');var h=R0.apply(this,arguments);apVersiPasang();return h;}
    ST.view='app';ST.cur=null;document.body.classList.add('mjOn','mjPenuh','apMode');renderApp();apVersiPasang();try{tjPasang();}catch(e){}};
  try{if(ST.user){var c0=ST.cur;if(ST._mjP==='lapor'){ST._mjP='kerja';ST._ap={a:'lapor'};}ST.view='app';if(!c0||!apBukaDari(c0))render();}}catch(e){console.warn('app',e);}
  try{apVersiSehat();apVersiCek();}catch(e){}
})();

/* patch318 (23 Des 2026): Rove AU di App Rove — isinya sama dengan menu Rove AU di HUB (auHal), tanpa menu baru di HUB */
function apAUTombol(){try{if(!auLihat())return '';var n=auTugasSaya().length;return apTombol('au','AU','#c9a86a','Rove AU'+(n?(' ('+n+')'):''),'apKe(\'au\')');}catch(e){return '';}}
function apAU(){return apKepala('Rove AU','apKe(\'home\')')+'<div class="ap-isi">'+auHal()+'</div>';}
function apAUHome(){return apKepala('Rove')+'<div class="ap-isi">'+apProfilChip()+'<p class="mj-m">'+esc(pfSapa())+' · Sales AU</p>'+(ST.user==='Holding'?'':notifAjakBlok())+auMejaBlok('au')+'<div class="ap-grid">'+apGDTombol()+'</div>'+
  '<div class="mj-ak">'+auBtn('＋ Enquiry AU','auBaru(\'EVT\')','mj-t1','apAUBaru')+auBtn('＋ PO stok AU','auBaru(\'RVAU\')','mj-t2')+auBtn('Pipeline AU','apKe(\'au\')','mj-t2')+'</div>'+apVersiKaki()+'</div>';}

/* patch325: Stok & pinjam + Tugas meeting (mesin di HUB: gdHal / gdTmHalPenuh / gdMejaBlok) */
function apGDTombol(){try{if(!ST.user)return '';var a=gdAku(),nt=gdTmSaya().length,np=gdPinjamAktif().filter(function(p){return p.u===a;}).length;
  return apTombol('stok','S','#0b716c','Stok & pinjam'+(np?(' ('+np+')'):''),'gdKe(\'brg\')')+apTombol('tm','T','#4b49dc','Tugas meeting'+(nt?(' ('+nt+')'):''),'gdKe(\'tm\')');}catch(e){return '';}}
function apGD(p){return apKepala(p==='tm'?'Tugas meeting':'Stok & pinjam','apKe(\'home\')')+'<div class="ap-isi">'+(p==='tm'?gdTmHalPenuh():gdHal())+'</div>';}
/* patch328: Agency (mesin di HUB: agHal) — untuk Marketing / Creative / Holding */
function apAgTombol(){try{if(!agBolehKerja())return '';var n=agKerja().filter(function(j){return j.pic===gdAku()&&(j.st==='review'||(j.st==='brief'&&-gdHari(j.tglBrief)>=2));}).length;return apTombol('agensi','A','#7a3fb0','Agency'+(n?(' ('+n+')'):''),'agKe(\'\')');}catch(e){return '';}}
function apAg(){return apKepala('Agency','apKe(\'home\')')+'<div class="ap-isi">'+agHal()+'</div>';}
