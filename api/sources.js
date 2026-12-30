const{json}=require('./_lib');
module.exports=(req,res)=>json(res,200,{checked:'2026-12-31',sources:[
{name:'MSP Kharif 2026-27',publisher:'CCEA / PIB, Govt of India',date:'2026-09-30',values:{paddy:2441,maize:2410,tur:8450,soybean:5708,groundnut:7517,cotton_medium:8267,jowar:4023,gram_rabi_2026_27:5875},unit:'INR/quintal'},
{name:'Weather',publisher:'Open-Meteo',api:'https://api.open-meteo.com/v1/forecast',live:true},
{name:'Reverse geocode',publisher:'BigDataCloud',api:'https://api.bigdatacloud.net/data/reverse-geocode-client',live:true},
{name:'Soil estimate (modelled 250m, not lab test)',publisher:'ISRIC SoilGrids v2.0',api:'https://rest.isric.org/soilgrids/v2.0/properties/query',live:true},
{name:'Mandi daily prices',publisher:'data.gov.in / Agmarknet, Ministry of Agriculture & Farmers Welfare',resource:'9ef84268-d588-465a-a308-a864a43d0070',needsKey:true},
{name:'Yield/cost/labour',publisher:'Farmer-editable planning assumptions — not sourced farm data'}]});
