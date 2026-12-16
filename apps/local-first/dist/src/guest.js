async function boot(){
  const main=document.querySelector("main");
  main.textContent="Đang mở dữ liệu trên máy…";
  try{
    window.BM_REPO=await BM_LOCAL.createRepository();
    if(!window.BM_REPO.current.rev){
      // A same-origin v2 snapshot may exist during a future cutover. Keep its key untouched.
      try{
        const legacy=localStorage.getItem("betterLabV2");
        if(legacy){
          const candidate=BM_LOCAL.validate(JSON.parse(legacy));
          const result=await window.BM_REPO.write(candidate,0);
          if(!result.ok)await window.BM_REPO.reload();
        }
      }catch{
        throw Error("Không chuyển được dữ liệu cũ; bản gốc vẫn giữ nguyên.");
      }
    }
    const s=document.createElement("script");
    s.src="./src/app.js?v=lf8-comfort";
    s.onerror=()=>{main.textContent="Không tải được BetterMe. Hãy thử tải lại trang.";};
    document.body.append(s);
  }catch(err){
    main.textContent=err?.message?.startsWith("Không chuyển")?err.message:"Không mở được kho dữ liệu của trình duyệt. Hãy thử ngoài chế độ riêng tư hoặc đóng tab BetterMe cũ.";
  }
}
boot();
