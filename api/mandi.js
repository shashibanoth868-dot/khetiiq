const{json}=require('./_lib');
// Server-side mandi fetch: key from DATA_GOV_API_KEY env (never in frontend code) or ?key= supplied by farmer.
module.exports=async(req,res)=>{const q=req.query||{};const key=process.env.DATA_GOV_API_KEY||q.key;const state=q.state||'Telangana';
 if(!key)return json(res,400,{error:'No mandi API key. Set DATA_GOV_API_KEY in Vercel env or pass farmer key. Free key: data.gov.in registration.'});
 const u='https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key='+encodeURIComponent(key)+'&format=json&limit=1000&filters[state]='+encodeURIComponent(state);
 const r=await fetch(u);const j=await r.json();
 json(res,r.status,{source:'data.gov.in Agmarknet daily mandi dataset',state,fetchedAt:new Date().toISOString(),count:(j.records||[]).length,records:j.records||[]})};
