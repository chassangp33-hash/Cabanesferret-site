/* Cabanes Ferret · applique les contenus modifiés dans Pages CMS (dossier content/). */
(function(){
  var H=document.documentElement;
  var f=(location.pathname.split('/').pop()||'index.html');if(!/\.html$/.test(f))f='index.html';
  var page=f.replace(/\.html$/,'');if(page==='index')page='accueil';
  var POLICES={
    gill:{f:"'Gill Sans','Gill Sans MT','Gill Sans Nova','Lato',sans-serif",w:'Lato:ital,wght@0,300;0,400;0,700;1,300;1,400'},
    newsreader:{f:"'Newsreader',serif"},jost:{f:"'Jost',sans-serif"},
    cormorant:{f:"'Cormorant Garamond',serif",w:'Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400'},
    playfair:{f:"'Playfair Display',serif",w:'Playfair+Display:ital,wght@0,400;0,500;0,700;1,400'},
    lora:{f:"'Lora',serif",w:'Lora:ital,wght@0,400;0,500;0,700;1,400'},
    montserrat:{f:"'Montserrat',sans-serif",w:'Montserrat:ital,wght@0,200;0,300;0,400;0,500;0,700;1,300'},
    lato:{f:"'Lato',sans-serif",w:'Lato:ital,wght@0,300;0,400;0,700;1,300;1,400'},
    raleway:{f:"'Raleway',sans-serif",w:'Raleway:ital,wght@0,200;0,300;0,400;0,500;0,700;1,300'}
  };
  var ORIG={brun:'#4a2f22',terre_cuite:'#a94f35',gris_vert:'#4e5756',creme:'#f5eedf',ivoire:'#fbf8f3',lin:'#d9c7aa'};

  function hexOk(c){return typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c.toLowerCase():null}
  var OK={BR:1,EM:1,I:1,STRONG:1,B:1,SPAN:1,A:1,U:1};
  function lienSur(h){return h&&/^(https:\/\/|mailto:|tel:|#|[\w-]+\.html(#[\w-]*)?$)/i.test(h)?h:null}
  function styleSur(s){return s&&!/url\s*\(|expression|javascript/i.test(s)&&/^[\w\s:;\-.,'"#%()]*$/.test(s)?s:null}
  function nettoieNoeud(n){
    Array.prototype.slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3)return;if(c.nodeType!==1){c.remove();return}
      nettoieNoeud(c);var t=c.tagName;
      if(t==='DIV'||t==='P'){var fr=document.createDocumentFragment();if(c.previousSibling)fr.appendChild(document.createElement('br'));while(c.firstChild)fr.appendChild(c.firstChild);c.replaceWith(fr);return}
      if(!OK[t]){var g=document.createDocumentFragment();while(c.firstChild)g.appendChild(c.firstChild);c.replaceWith(g);return}
      var st=styleSur(c.getAttribute('style')),hr=t==='A'?lienSur(c.getAttribute('href')):null;
      Array.prototype.slice.call(c.attributes).forEach(function(a){c.removeAttribute(a.name)});
      if(st&&t!=='BR')c.setAttribute('style',st);if(hr)c.setAttribute('href',hr);
    });
  }
  function poserTexte(el,v){
    if(typeof v!=='string')return;
    el.style.display=v.trim()===''?'none':'';
    if(/<[a-z]/i.test(v)){var t=document.createElement('template');t.innerHTML=v;nettoieNoeud(t.content);el.innerHTML=t.innerHTML.replace(/(<br>)+$/,'')}
    else el.textContent=v;
    var h=el.getAttribute&&el.getAttribute('href'),x=(el.textContent||'').trim();
    if(h&&/^tel:/.test(h)){var d=x.replace(/[^\d+]/g,'');if(d.length>=10)el.setAttribute('href','tel:'+(d[0]==='0'?'+33'+d.slice(1):d))}
    else if(h&&/^mailto:/.test(h)&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x))el.setAttribute('href','mailto:'+x);
  }
  function chemin(u){
    if(typeof u!=='string'||!u)return null;
    var m=u.match(/(?:^|\/)(img\/[\w.\-%]+)$/);if(m)return m[1];
    return /^https:\/\//.test(u)?u:null;
  }
  function poserPhoto(el,u){
    var src=chemin(u);if(!src)return;
    if(el.tagName==='IMG'){el.removeAttribute('srcset');el.setAttribute('src',src);return}
    var img=el.querySelector('img.cms-ajout');
    if(!img){img=document.createElement('img');img.className='cms-ajout';img.alt='';img.style.cssText='width:100%;height:100%;object-fit:cover;display:block';el.appendChild(img)}
    img.src=src;var p=el.querySelector('p');if(p)p.style.display='none';
  }

  /* Couleurs et polices globales */
  function h2(n){return ('0'+(+n).toString(16)).slice(-2)}
  function rgbDe(hex){return [1,3,5].map(function(i){return parseInt(hex.substr(i,2),16)}).join(',')}
  function teinte(v,map){
    return v.replace(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[,\/]\s*([\d.]+%?))?\s*\)|#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi,function(m,r,g,b,a){
      var hex=r!==undefined?'#'+h2(r)+h2(g)+h2(b):(m.length===4?'#'+m[1]+m[1]+m[2]+m[2]+m[3]+m[3]:m).toLowerCase();
      var n=map[hex];if(!n)return m;return a!==undefined?'rgba('+rgbDe(n)+','+a+')':n;
    });
  }
  function charger(k){var p=POLICES[k];if(!p||!p.w)return;var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+p.w+'&display=swap';document.head.appendChild(l)}
  function theme(t){
    var map={},cs=(t&&t.couleurs)||{},pol=(t&&t.polices)||{},n=0;
    Object.keys(ORIG).forEach(function(k){var v=hexOk(cs[k]);if(v&&v!==ORIG[k]){map[ORIG[k]]=v;n++}});
    var ti=POLICES[pol.titres]?pol.titres:null,te=POLICES[pol.texte]?pol.texte:null;
    if(!n&&!ti&&!te)return;if(ti)charger(ti);if(te&&te!==ti)charger(te);
    function scan(d){for(var i=0;i<d.length;i++){var p=d[i],v=d.getPropertyValue(p),w=v;
      if(p==='font-family'){if(/newsreader/i.test(v)&&ti)w=POLICES[ti].f;else if(/jost/i.test(v)&&te)w=POLICES[te].f}
      else if(n&&/rgb|#/i.test(v))w=teinte(v,map);
      if(w!==v)d.setProperty(p,w,d.getPropertyPriority(p))}}
    function regles(rs){for(var i=0;i<rs.length;i++){var r=rs[i];if(r.type===1&&r.style)scan(r.style);else if(r.cssRules)regles(r.cssRules)}}
    Array.prototype.forEach.call(document.styleSheets,function(s){try{regles(s.cssRules)}catch(e){}});
    document.querySelectorAll('[style]').forEach(function(e){scan(e.style)});
  }

  function lire(nom){return fetch('content/'+nom+'.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():{}}).catch(function(){return {}})}
  function montrer(){H.classList.remove('cf-att')}
  setTimeout(montrer,1500);
  Promise.all([lire('commun'),lire(page),lire('theme')]).then(function(r){
    var commun=r[0]||{},data=r[1]||{};
    document.querySelectorAll('[data-cms]').forEach(function(el){
      var k=el.getAttribute('data-cms').split('.'),src=k[0]==='commun'?commun:(data[k[0]]||{}),v=k[0]==='commun'?src[k[1]]:src[k[1]];
      poserTexte(el,v);
    });
    document.querySelectorAll('[data-cms-img]').forEach(function(el){var k=el.getAttribute('data-cms-img').split('.');poserPhoto(el,(data[k[0]]||{})[k[1]])});
    document.querySelectorAll('[data-cms-liste]').forEach(function(box){
      var k=box.getAttribute('data-cms-liste').split('.'),liste=(data[k[0]]||{})[k[1]],modele=box.querySelector('template');
      if(!Array.isArray(liste)||!modele)return;
      Array.prototype.slice.call(box.children).forEach(function(c){if(c!==modele)c.remove()});
      liste.forEach(function(it){
        if(!it||typeof it!=='object')return;
        var n=modele.content.firstElementChild.cloneNode(true);
        n.querySelectorAll('[data-champ]').forEach(function(e){var v=it[e.getAttribute('data-champ')];poserTexte(e,typeof v==='string'?v:'')});
        n.querySelectorAll('[data-champ-img]').forEach(function(e){var v=chemin(it[e.getAttribute('data-champ-img')]);if(v)e.setAttribute('src',v);else e.style.display='none'});
        n.querySelectorAll('[data-champ-lien]').forEach(function(e){var v=lienSur((it[e.getAttribute('data-champ-lien')]||'').trim().replace(/^www\./i,'https://www.'));if(v)e.setAttribute('href',v);else e.style.display='none'});
        box.appendChild(n);
      });
    });
    theme(r[2]);
    document.querySelectorAll('[data-cms-sec]').forEach(function(el){
      var s=data[el.getAttribute('data-cms-sec')]||{};
      if(s.afficher===false)el.style.setProperty('display','none','important');
      var fd=hexOk(s.fond);if(fd)el.style.setProperty('background',fd,'important');
    });
  }).then(montrer,montrer);
})();
