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
      const stories=await fetch("stories.json?v="+Date.now()).then(r=>r.ok?r.json():[]);
      document.querySelectorAll("[data-stories-link]").forEach(a=>a.hidden=!stories.length);
    }catch(e){
      document.querySelectorAll("[data-stories-link]").forEach(a=>a.hidden=true);
    }
  }
  return {src,createViewer,photoFigure,slug,embedUrl,toggleStoriesLinks};
})();