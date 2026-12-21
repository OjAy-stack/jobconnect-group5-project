require('dotenv').config();
const fs=require('fs'), path=require('path');
const {Pool}=require('pg');
if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing');
const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:{ca:fs.readFileSync(path.join(__dirname,'supabase-ca.crt'),'utf8'),rejectUnauthorized:true},max:5,connectionTimeoutMillis:10000});
async function initialize(seed){
 const c=await pool.connect();
 try{await c.query('BEGIN');await c.query('SELECT pg_advisory_xact_lock(735021)');await c.query(fs.readFileSync(path.join(__dirname,'schema.sql'),'utf8'));
 const r=await c.query('SELECT 1 FROM jobconnect.initialized WHERE id=1');
 if(!r.rowCount){const data=seed();for(const table of ['users','jobs','applications','messages'])for(const item of data[table])await c.query(`INSERT INTO jobconnect.${table}(payload) VALUES($1)`,[JSON.stringify(item)]);await c.query('INSERT INTO jobconnect.initialized VALUES(1)');}
 await c.query('COMMIT');console.log('Database ready');}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
}
module.exports={pool,initialize};
