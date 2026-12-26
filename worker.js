
const cors = {
 "Access-Control-Allow-Origin": "*",
 "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
 "Access-Control-Allow-Headers": "Content-Type, X-Upload-Key"
};

function json(data,status=200){
 return new Response(JSON.stringify(data),{
  status,
  headers:{...cors,"Content-Type":"application/json"}
 });
}

function toBase64(buffer){
 const bytes=new Uint8Array(buffer);
 let binary="";
 for(let i=0;i<bytes.length;i+=32768){
  binary+=String.fromCharCode(...bytes.subarray(i,i+32768));
 }
 return btoa(binary);
}

function encodePath(path){
 return path.split("/").map(encodeURIComponent).join("/");
}

export default {
 async fetch(request,env){

  if(request.method==="OPTIONS"){
   return new Response(null,{headers:cors});
  }

  const api="https://api.github.com";
  const repo=env.GITHUB_REPO;
  const branch=env.GITHUB_BRANCH || "main";

  const headers={
   "Authorization":`Bearer ${env.GITHUB_TOKEN}`,
   "Accept":"application/vnd.github+json",
   "X-GitHub-Api-Version":"2022-11-28",
   "User-Agent":"MC-MODS"
  };

  if(!repo || !env.GITHUB_TOKEN){
   return json({error:"Server configuration missing"},500);
  }

  // عرض المودات
  if(request.method==="GET" && new URL(request.url).pathname==="/mods"){
   try{
    const url=`${api}/repos/${repo}/contents/mods?ref=${encodeURIComponent(branch)}`;
    const r=await fetch(url,{headers});

    if(r.status===404) return json([]);
    if(!r.ok) return json({error:"GitHub error"},r.status);

    const files=await r.json();
    if(!Array.isArray(files)) return json([]);

    const metadata=files.filter(f=>
     f.type==="file" && f.name.endsWith(".meta.json")
    );

    const mods=await Promise.all(metadata.map(async meta=>{
     try{
      const r=await fetch(meta.download_url);
      if(!r.ok) return null;
      const info=await r.json();

      const target=files.find(f=>
       f.name===info.filename && f.type==="file"
      );

      if(!target) return null;

      return {
       name:info.name,
       description:info.description,
       extension:info.extension,
       size:target.size,
       download:target.download_url
      };
     }catch{
      return null;
     }
    }));

    return json(mods.filter(Boolean));
   }catch{
    return json({error:"Server error"},500);
   }
  }

  // رفع المودات
  if(request.method==="POST" && new URL(request.url).pathname==="/upload"){

   if(request.headers.get("X-Upload-Key")!==env.UPLOAD_KEY){
    return json({error:"كود الرفع غير صحيح"},401);
   }

   try{
    const form=await request.formData();
    const file=form.get("file");
    const name=String(form.get("name") || "").trim();
    const description=String(form.get("description") || "").trim();

    if(!file || typeof file==="string" || !name){
     return json({error:"البيانات ناقصة"},400);
    }

    if(file.size===0 || file.size>25*1024*1024){
     return json({error:"حجم الملف غير صالح أو يتجاوز 25MB"},413);
    }

    const filename=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");

    if(!filename || filename.startsWith(".")){
     return json({error:"اسم الملف غير صالح"},400);
    }

    const extension=filename.includes(".")
     ? filename.slice(filename.lastIndexOf("."))
     : "";

    const content=toBase64(await file.arrayBuffer());
    const filePath=`mods/${filename}`;

    const check=await fetch(
     `${api}/repos/${repo}/contents/${encodePath(filePath)}?ref=${encodeURIComponent(branch)}`,
     {headers}
    );

    if(check.ok){
     return json({error:"الملف موجود مسبقًا"},409);
    }

    if(check.status!==404){
     return json({error:"تعذر التحقق من الملف"},check.status);
    }

    // رفع الملف نفسه
    const upload=await fetch(
     `${api}/repos/${repo}/contents/${encodePath(filePath)}`,
     {
      method:"PUT",
      headers,
      body:JSON.stringify({
       message:`Upload mod: ${filename}`,
       content,
       branch
      })
     }
    );

    const result=await upload.json();

    if(!upload.ok){
     return json({error:result.message || "فشل رفع الملف"},upload.status);
    }

    // حفظ بيانات المود
    const metadata={
     name,
     description,
     filename,
     extension
    };

    const metaContent=toBase64(
     new TextEncoder().encode(JSON.stringify(metadata))
    );

    const metaPath=`mods/${filename}.meta.json`;

    const saveMeta=await fetch(
     `${api}/repos/${repo}/contents/${encodePath(metaPath)}`,
     {
      method:"PUT",
      headers,
      body:JSON.stringify({
       message:`Save mod information: ${filename}`,
       content:metaContent,
       branch
      })
     }
    );

    if(!saveMeta.ok){
     return json({
      success:true,
      warning:"تم رفع الملف لكن تعذر حفظ بياناته."
     });
    }

    return json({success:true,message:"تم رفع المود بنجاح"});
   }catch(error){
    return json({error:"حدث خطأ أثناء الرفع"},500);
   }
  }

  return json({error:"Not Found"},404);
 }
};
