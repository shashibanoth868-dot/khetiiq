const{json}=require('./_lib');
module.exports=async(req,res)=>{const{lat,lon}=req.query||{};if(!lat||!lon)return json(res,400,{error:'lat & lon required'});
 const u=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=7&past_days=7`;
 const r=await fetch(u);json(res,r.status,{source:'Open-Meteo live',fetchedAt:new Date().toISOString(),data:await r.json()})};
