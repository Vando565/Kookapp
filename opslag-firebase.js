/* ------------------------------------------------------------------
   Gedeelde opslag via Firebase Firestore.

   Wordt enkel gebruikt als firebase-config.js ingevuld is.
   Lezen mag iedereen met de link; schrijven enkel het account dat in
   de beveiligingsregels staat. Foto's worden verkleind en als
   afbeeldingsgegevens in de database bewaard, zodat de gratis
   bestandsopslag van Firebase niet nodig is.
   ------------------------------------------------------------------ */
const BASIS = 'https://www.gstatic.com/firebasejs/13.1.0/';

if (window.KEUKENBOEK_MET_FIREBASE) {

  // pas ophalen als er echt een Firebase-project ingesteld is
  const [vApp, vStore, vAuth] = await Promise.all([
    import(BASIS + 'firebase-app.js'),
    import(BASIS + 'firebase-firestore.js'),
    import(BASIS + 'firebase-auth.js')
  ]);
  const { initializeApp } = vApp;
  const { getFirestore, collection, doc, setDoc, deleteDoc, getDoc, onSnapshot } = vStore;
  const { getAuth, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } = vAuth;

  const app  = initializeApp(window.KEUKENBOEK_FIREBASE);
  const fs   = getFirestore(app);
  const auth = getAuth(app);

  /* ---------------- recepten en instellingen ---------------- */
  const cbs = {};              // naam -> callback van de app
  const laatste = {};          // naam -> laatste momentopname

  const db = {
    doc(pad){
      const [naam, id] = String(pad).split('/');
      const ref = doc(fs, naam, id);
      return {
        set: obj => setDoc(ref, Object.assign({}, obj, {id})),
        delete: () => deleteDoc(ref)
      };
    },
    collection(pad){
      const naam = String(pad).split('/')[0];
      return {
        onSnapshot(cb, fout){
          cbs[naam] = cb;
          onSnapshot(collection(fs, naam), snap => {
            laatste[naam] = snap.docs.map(d => ({ id: d.id, data: () => d.data() }));
            cb({ docs: laatste[naam] });
          }, err => { if (fout) fout(err); });
        }
      };
    }
  };

  // de app opnieuw laten tekenen zodra een foto binnen is
  let pook = null;
  function hertekenStraks(){
    clearTimeout(pook);
    pook = setTimeout(() => {
      if (cbs.recepten && laatste.recepten) cbs.recepten({ docs: laatste.recepten });
    }, 180);
  }

  /* ---------------- foto's ---------------- */
  const cache = {}, bezig = {};

  async function haalFoto(id){
    if (bezig[id]) return;
    bezig[id] = true;
    try{
      const snap = await getDoc(doc(fs, 'fotos', id));
      if (snap.exists()){
        const d = snap.data();
        if (d && typeof d.d === 'string'){ cache[id] = d.d; hertekenStraks(); }
      }
    }catch(e){ /* geen rechten of offline: dan blijft het vakje leeg */ }
  }

  // leest de app een onbekende foto uit, dan halen we die alsnog op
  window.KEUKENBOEK_FOTOS = new Proxy(cache, {
    get(t, k){
      if (typeof k !== 'string') return t[k];
      if (!(k in t)){ t[k] = ''; haalFoto(k); }
      return t[k];
    }
  });

  function laadAfbeelding(blob){
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(blob);
      const im = new Image();
      im.onload  = () => res({ im, url });
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Deze foto kon ik niet lezen.')); };
      im.src = url;
    });
  }
  async function verklein(blob){
    const { im, url } = await laadAfbeelding(blob);
    try{
      let kwaliteit = 0.72, zijde = 900, uit = '';
      for (let poging = 0; poging < 4; poging++){
        const s = Math.min(1, zijde / Math.max(im.naturalWidth, im.naturalHeight));
        const w = Math.max(1, Math.round(im.naturalWidth  * s));
        const h = Math.max(1, Math.round(im.naturalHeight * s));
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(im, 0, 0, w, h);
        uit = c.toDataURL('image/jpeg', kwaliteit);
        if (uit.length < 780000) return uit;        // ruim onder de limiet van 1 MB
        kwaliteit -= 0.12; zijde -= 140;
      }
      return uit;
    } finally { URL.revokeObjectURL(url); }
  }

  const assets = {
    async upload(blob){
      const data = await verklein(blob);
      if (data.length > 950000) throw new Error('Deze foto blijft te groot, probeer een andere.');
      const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      await setDoc(doc(fs, 'fotos', id), { d: data, op: Date.now() });
      cache[id] = data;
      return { id };
    },
    async delete(id){
      delete cache[id];
      await deleteDoc(doc(fs, 'fotos', id));
    }
  };

  window.KEUKENBOEK_ZET_OPSLAG({ db, assets });

  /* ---------------- aanmelden ---------------- */
  const knop = document.createElement('button');
  knop.className = 'btn ghost';
  knop.style.cssText = 'padding:7px 12px;font-size:13px';
  knop.textContent = '… ';
  function plaats(){
    const balk = document.querySelector('.hd-top');
    if (balk) balk.insertBefore(knop, balk.querySelector('#btn-lijst'));
    else setTimeout(plaats, 300);
  }
  plaats();

  onAuthStateChanged(auth, gebruiker => {
    if (gebruiker){
      const naam = (gebruiker.displayName || gebruiker.email || 'aangemeld').split(' ')[0];
      knop.textContent = '✓ ' + naam;
      knop.title = 'Aangemeld als ' + (gebruiker.email || naam) + ' — klik om af te melden.\nJouw gebruikers-ID: ' + gebruiker.uid;
      knop.onclick = () => { if (confirm('Afmelden?')) signOut(auth); };
      console.log('[Keukenboek] aangemeld, jouw gebruikers-ID is:', gebruiker.uid);
    } else {
      knop.textContent = 'Aanmelden';
      knop.title = 'Meld je aan om recepten toe te voegen of te wijzigen.';
      knop.onclick = async () => {
        try{ await signInWithPopup(auth, new GoogleAuthProvider()); }
        catch(e){ alert('Aanmelden lukte niet: ' + (e && e.message ? e.message : e)); }
      };
    }
  });

  /* ---------------- backup ---------------- */
  window.KEUKENBOEK_LOKAAL = {
    async exporteer(){
      const rijen = (laatste.recepten || []).map(d => Object.assign({}, d.data()));
      for (const r of rijen){
        const eigen = {};
        for (const id of (r.fotos || [])){
          if (!cache[id]){
            try{
              const s = await getDoc(doc(fs, 'fotos', id));
              if (s.exists()) cache[id] = s.data().d || '';
            }catch(e){}
          }
          if (cache[id]) eigen[id] = cache[id];
        }
        if (Object.keys(eigen).length) r._fotos = eigen;
      }
      const blob = new Blob([JSON.stringify(rijen, null, 2)], {type:'application/json'});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'recepten-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    },
    importeer(){
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'application/json,.json';
      inp.onchange = () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        const fr = new FileReader();
        fr.onload = async () => {
          try{
            const v = JSON.parse(fr.result);
            if (!Array.isArray(v)) throw new Error('geen lijst');
            if (!confirm('Dit zet ' + v.length + ' recepten in de gedeelde database. Doorgaan?')) return;
            let fotos = 0;
            for (const r of v){
              if (!r || !r.id) continue;
              const rij = Object.assign({}, r);
              if (rij._fotos){
                for (const id of Object.keys(rij._fotos)){
                  await setDoc(doc(fs, 'fotos', id), { d: rij._fotos[id], op: Date.now() });
                  cache[id] = rij._fotos[id]; fotos++;
                }
                delete rij._fotos;
              }
              await setDoc(doc(fs, 'recepten', rij.id), rij);
            }
            alert('Klaar: ' + v.length + ' recepten en ' + fotos + ' foto’s overgezet.');
          }catch(e){ alert('Dat lukte niet: ' + (e && e.message ? e.message : e)); }
        };
        fr.readAsText(f);
      };
      inp.click();
    }
  };
}
