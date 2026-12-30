// Shared helpers. DB: Neon Postgres via DATABASE_URL env (Vercel/Neon integration) if set, else in-memory (resets on cold start — labelled honestly in /api/health).
let mem={farms:[],outcomes:[]};let sql=null;
async function db(){if(!process.env.DATABASE_URL)return null;if(sql)return sql;
 try{const{neon}=await import('@neondatabase/serverless');sql=neon(process.env.DATABASE_URL);
 await sql`CREATE TABLE IF NOT EXISTS khetiiq_records(id SERIAL PRIMARY KEY,kind TEXT,data JSONB,created_at TIMESTAMPTZ DEFAULT now())`;return sql}catch(e){return null}}
async function save(kind,data){const s=await db();if(s){const r=await s`INSERT INTO khetiiq_records(kind,data) VALUES(${kind},${JSON.stringify(data)}::jsonb) RETURNING id,created_at`;return{...r[0],storage:'postgres'}}
 const rec={id:mem[kind].length+1,data,created_at:new Date().toISOString(),storage:'memory-ephemeral'};mem[kind].push(rec);return rec}
async function list(kind){const s=await db();if(s)return s`SELECT id,data,created_at FROM khetiiq_records WHERE kind=${kind} ORDER BY id DESC LIMIT 100`;return[...mem[kind]].reverse()}
function json(res,code,obj){res.statusCode=code;res.setHeader('Content-Type','application/json');res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type');res.end(JSON.stringify(obj))}
module.exports={save,list,json,db};
