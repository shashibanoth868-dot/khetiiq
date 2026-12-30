const{json,db}=require('./_lib');
module.exports=async(req,res)=>{const s=await db();json(res,200,{ok:true,app:'KhetiIQ API',time:new Date().toISOString(),
database:s?'postgres (DATABASE_URL set)':'memory-ephemeral (set DATABASE_URL via Neon/Vercel integration for permanent DB)',
mandiKeyConfigured:!!process.env.DATA_GOV_API_KEY,
sources:['Open-Meteo weather','BigDataCloud reverse geocode','ISRIC SoilGrids','data.gov.in Agmarknet mandi','MSP Kharif 2026-27 CCEA/PIB']})};
