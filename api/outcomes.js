const{json,save,list}=require('./_lib');
module.exports=async(req,res)=>{if(req.method==='OPTIONS')return json(res,200,{ok:true});
 if(req.method==='POST'){let b='';for await(const c of req)b+=c;let data;try{data=JSON.parse(b||'{}')}catch(e){return json(res,400,{error:'invalid JSON'})}
  return json(res,201,await save('outcomes',data))}
 return json(res,200,{kind:'outcomes',records:await list('outcomes')})};
