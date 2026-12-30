const{json}=require('./_lib');
module.exports=async(req,res)=>{const{lat,lon}=req.query||{};if(!lat||!lon)return json(res,400,{error:'lat & lon required'});
 const u=`https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lon}&lat=${lat}&property=phh2o&property=soc&property=clay&property=sand&property=silt&depth=0-5cm&value=mean`;
 const r=await fetch(u);json(res,r.status,{source:'ISRIC SoilGrids v2.0 modelled 250m — not a lab test',fetchedAt:new Date().toISOString(),data:await r.json()})};
