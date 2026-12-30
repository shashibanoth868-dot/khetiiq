#!/usr/bin/env python3
"""KhetiIQ real-data collection pipeline. Fetches public sources, writes data/*.json with source+date.
Usage: DATA_GOV_API_KEY=xxx python3 scripts/collect_data.py [lat] [lon]
No key = mandi step skipped and labelled, never faked."""
import json, os, sys, urllib.request, urllib.parse, datetime, pathlib
lat, lon = (sys.argv[1], sys.argv[2]) if len(sys.argv) > 2 else ("19.36", "79.28")
out = pathlib.Path(__file__).parent.parent / "data"; out.mkdir(exist_ok=True)
now = datetime.datetime.now(datetime.timezone.utc).isoformat()
def get(u):
    with urllib.request.urlopen(u, timeout=30) as r: return json.loads(r.read())
jobs = {
 "weather.json": ("Open-Meteo live forecast", f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,precipitation&daily=precipitation_sum,temperature_2m_max&timezone=Asia%2FKolkata&forecast_days=7&past_days=7"),
 "soil.json": ("ISRIC SoilGrids v2.0 modelled 250m (not lab test)", f"https://rest.isric.org/soilgrids/v2.0/properties/query?lon={lon}&lat={lat}&property=phh2o&property=soc&property=clay&property=sand&depth=0-5cm&value=mean"),
 "place.json": ("BigDataCloud reverse geocode", f"https://api.bigdatacloud.net/data/reverse-geocode-client?latitude={lat}&longitude={lon}&localityLanguage=en"),
}
for fn,(src,u) in jobs.items():
    try: data=get(u); print(fn,"OK")
    except Exception as e: data={"error":str(e)}; print(fn,"FAIL",e)
    (out/fn).write_text(json.dumps({"source":src,"fetched_at":now,"lat":lat,"lon":lon,"data":data},indent=1))
key=os.environ.get("DATA_GOV_API_KEY")
if key:
    u="https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key="+urllib.parse.quote(key)+"&format=json&limit=1000&filters[state]=Telangana"
    try: data=get(u); print("mandi.json OK",len(data.get("records",[])))
    except Exception as e: data={"error":str(e)}; print("mandi FAIL",e)
else:
    data={"skipped":"DATA_GOV_API_KEY not set — get free key at data.gov.in; no prices faked"}; print("mandi skipped (no key)")
(out/"mandi.json").write_text(json.dumps({"source":"data.gov.in Agmarknet daily dataset","fetched_at":now,"data":data},indent=1))
(out/"msp.json").write_text(json.dumps({"source":"MSP Kharif 2026-27, CCEA/PIB 2026-09-30; Gram Rabi 2026-27","unit":"INR/quintal",
 "values":{"paddy":2441,"maize":2410,"tur":8450,"soybean":5708,"groundnut":7517,"cotton_medium":8267,"jowar":4023,"gram":5875}},indent=1))
print("done ->",out)
