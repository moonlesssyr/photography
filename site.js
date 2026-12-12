window.PhotoSite=(()=>{
  const src=p=>p.path.split("/").map(encodeURIComponent).join("/");
  function createViewer(dialogId="viewer"){
    const dialog=document.getElementById(dialogId);
    if(!dialog)return null;
    const image=dialog.querySelector("[data-viewer-image]");
    const prev=dialog.querySelector("[data-viewer-prev]");
    const next=dialog.querySelector("[data-viewer-next]");
    const close=dialog.querySelector("[data-viewer-close]");
    let items=[],current=0,startX=null;
    const show=i=>{
      if(!items.length)return;
      current=(i+items.length)%items.length;
      const p=items[current];
      image.src=src(p);
      image.alt=p.category?("Photograph from "+p.category):"Photograph";
      if(!dialog.open)dialog.showModal();
    };
    prev.onclick=()=>show(current-1);
    next.onclick=()=>show(current+1);
    close.onclick=()=>dialog.close();
    dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
    dialog.addEventListener("touchstart",e=>{startX=e.changedTouches[0].clientX},{passive:true});
    dialog.addEventListener("touchend",e=>{
      if(startX===null)return;
      const dx=e.changedTouches[0].clientX-startX;
      if(Math.abs(dx)>50)show(dx>0?current-1:current+1);
      startX=null;
    },{passive:true});
    document.addEventListener("keydown",e=>{
      if(!dialog.open)return;
      if(e.key==="ArrowLeft")show(current-1);
      if(e.key==="ArrowRight")show(current+1);
    });
    return {setItems:newItems=>{items=newItems},open:show};
  }
  function photoFigure(p,onOpen,index,altPrefix="Photograph"){
    const f=document.createElement("figure");
    f.className="photo";
    const im=document.createElement("img");
    im.src=src(p);
    im.alt=p.category?altPrefix+" — "+p.category:altPrefix;
    im.loading="lazy";
    im.decoding="async";
    im.tabIndex=0;
    im.onclick=()=>onOpen(index);
    im.onkeydown=e=>{if(e.key==="Enter"||e.key===" ")onOpen(index)};
    f.append(im);
    return f;
  }
  function slug(s){
    return s.toLowerCase().normalize("NFKD")
      .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"place";
  }
  function embedUrl(url){
    try{
      const u=new URL(url);
      if(u.hostname.includes("youtube.com")){
        const id=u.searchParams.get("v");
        return id?"https://www.youtube-nocookie.com/embed/"+id:null;
      }
      if(u.hostname==="youtu.be"){
        return "https://www.youtube-nocookie.com/embed/"+u.pathname.replace(/^\//,"");
      }
      if(u.hostname.includes("vimeo.com")){
        const id=u.pathname.split("/").filter(Boolean).pop();
        return id?"https://player.vimeo.com/video/"+id:null;
      }
    }catch(e){}
    return null;
  }
  async function toggleStoriesLinks(){
    try{
      const [stories,pride,phone]=await Promise.all([
        fetch("stories.json?v="+Date.now()).then(r=>r.ok?r.json():[]).catch(()=>[]),
        fetch("pride.json?v="+Date.now()).then(r=>r.ok?r.json():[]).catch(()=>[]),
        fetch("iphone.json?v="+Date.now()).then(r=>r.ok?r.json():[]).catch(()=>[])
      ]);
      document.querySelectorAll("[data-stories-link]").forEach(a=>a.hidden=!(stories.length||pride.length||phone.length));
    }catch(e){
      document.querySelectorAll("[data-stories-link]").forEach(a=>a.hidden=true);
    }
  }
  const translations={
    zh:{
      "nav.work":"作品","nav.places":"地点","nav.stories":"专题","nav.about":"关于","nav.collaborate":"合作",
      "home.eyebrow":"精选摄影","home.title":"Through my lens.","home.intro":"关于地点、光线、自然与日常的影像记录。","home.selected":"精选作品","home.explore":"按地点浏览 →",
      "places.kicker":"关于生活过、经过和记住的地方。","places.title":"地点。","places.iphone":"iPhone 拍摄",
      "stories.kicker":"专题","stories.title":"专题。","stories.intro":"摄影组图、视觉研究与长期项目。","pride.intro":"Pride 与 LGBTQ+ 社群活动的影像记录。","betterWorld.title":"更好的世界","betterWorld.intro":"关于开放、包容、社群，以及一个更好世界的影像。","phone.title":"手机拍摄","phone.intro":"偶尔用手机拍下的照片。",
      "about.kicker":"关于","about.title":"Moonless。","about.label":"关于","about.p1":"我出生并成长于山西，之后在阿姆斯特丹生活了四年，现在居住在香港。","about.p2":"这里的大部分照片来自我生活过或旅行经过的地方。我常常被自然光、风景、安静的街道，以及让一个地方变得独特的细节吸引。","about.p3":"我倾向于让照片尽量接近按下快门时看到的样子，通常只做很少或不做后期。目前主要拍摄地点与自然，也在逐渐尝试人像摄影。","about.devices":"设备","about.values":"理念","about.valuesText":"愿世界更和平、开放、包容。",
      "collab.kicker":"合作","collab.title":"合作。","collab.intro":"摄影是这个网站的核心。如果有合适的拍摄、创意合作、摄影助理或图片使用机会，也欢迎联系。","collab.portraits":"人像","collab.portraits.text":"自然、地点感强的人像拍摄与练习。","collab.projects":"创意项目","collab.projects.text":"编辑、文化、旅行、地点相关的小型创意项目。","collab.assisting":"摄影助理","collab.assisting.text":"愿意参与摄影助理、第二摄影师和制作类机会，在实践中学习。","collab.licensing":"图片授权","collab.licensing.text":"如希望发表、展示或使用本站照片，请先联系。","collab.contact":"联系","collab.contactFallback":"如果你是从我的公开社交主页来到这里，也可以直接通过对应平台联系我。",
      "viewer.prev":"← 上一张","viewer.close":"关闭","viewer.next":"下一张 →","footer.rights":"© Moonless. 保留所有摄影作品权利。"
    }
  };
  function applyLanguage(lang){
    const zh=lang==="zh";
    document.documentElement.lang=zh?"zh-CN":"en";
    document.querySelectorAll("[data-i18n]").forEach(el=>{
      if(!el.dataset.en)el.dataset.en=el.textContent;
      const key=el.dataset.i18n;
      el.textContent=zh?(translations.zh[key]||el.dataset.en):el.dataset.en;
    });
    document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===lang)));
    try{localStorage.setItem("moonlessLanguage",lang)}catch(e){}
    window.dispatchEvent(new CustomEvent("moonless-language-changed",{detail:{lang}}));
  }
  function initLanguage(){
    let lang="en";
    try{lang=localStorage.getItem("moonlessLanguage")||"en"}catch(e){}
    document.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>applyLanguage(b.dataset.lang));
    applyLanguage(lang);
  }
  return {src,createViewer,photoFigure,slug,embedUrl,toggleStoriesLinks,initLanguage,applyLanguage};
})();