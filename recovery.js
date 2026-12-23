const crypto=require('crypto');
const digest=t=>crypto.createHash('sha256').update(t).digest('hex');
const tokenValid=t=>/^[a-f0-9]{64}$/.test(t);
const attempts=new Map();
function limited(ip){const now=Date.now();for(const [k,v] of attempts)if(v.until<=now)attempts.delete(k);let v=attempts.get(ip);if(!v){if(attempts.size>=10000)return true;v={count:0,until:now+900000};attempts.set(ip,v);}return ++v.count>10;}
module.exports=({app,db,context,hash,save,render,msg,clean,validEmail})=>{
 const client=()=>context.getStore().client;
 const generic='If an account exists for that email, a reset link will be sent. Check your inbox and spam folder.';
 const headers=(q,r,next)=>{r.set('Cache-Control','no-store');r.set('Referrer-Policy','no-referrer');next();};
 app.get('/forgot-password',headers,(q,r)=>render(r,'forgot'));
 app.post('/forgot-password',headers,async(q,r,next)=>{try{
  const email=clean(q.body.email).toLowerCase();
  if(limited(q.ip)||!validEmail(email)||email.length>254)return msg(q,r,'/forgot-password',generic);
  const u=db.users.find(x=>x.email===email);
  const key=process.env.RESEND_API_KEY,from=process.env.RESET_FROM_EMAIL,base=process.env.APP_BASE_URL;
  if(!key||!from||!base){console.error('Password recovery email configuration missing');return msg(q,r,'/forgot-password',generic);}
  if(u){const token=crypto.randomBytes(32).toString('hex');const url=new URL('/reset-password',base);if(process.env.NODE_ENV==='production'&&url.protocol!=='https:')throw Error('HTTPS base URL required');url.searchParams.set('token',token);
   const result=await client().query(`INSERT INTO jobconnect.password_resets(user_id,token_hash,expires_at) VALUES($1,$2,now()+interval '15 minutes') ON CONFLICT(user_id) DO UPDATE SET token_hash=EXCLUDED.token_hash,expires_at=EXCLUDED.expires_at,requested_at=now() WHERE jobconnect.password_resets.requested_at < now()-interval '60 seconds' RETURNING user_id`,[u.id,digest(token)]);
   if(result.rowCount){try{const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({from,to:[email],subject:'Reset your JobConnect password',text:`Use this link to reset your JobConnect password within 15 minutes:\n${url}\nIf you did not request this, ignore this email.`}),signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error('Email provider rejected request');}catch(e){await client().query('DELETE FROM jobconnect.password_resets WHERE user_id=$1 AND token_hash=$2',[u.id,digest(token)]);console.error('Password recovery email delivery failed');}}
  }
  return msg(q,r,'/forgot-password',generic);
 }catch(e){next(e);}});
 app.get('/reset-password',headers,async(q,r,next)=>{try{const token=clean(q.query.token);const valid=tokenValid(token)&&!!(await client().query('SELECT 1 FROM jobconnect.password_resets WHERE token_hash=$1 AND expires_at>now()',[digest(token)])).rowCount;render(r,'reset',{token,valid});}catch(e){next(e);}});
 app.post('/reset-password',headers,async(q,r,next)=>{try{const token=clean(q.body.token),p=clean(q.body.password),confirm=clean(q.body.confirm);if(!tokenValid(token))return render(r,'reset',{token:'',valid:false});const result=await client().query('SELECT user_id FROM jobconnect.password_resets WHERE token_hash=$1 AND expires_at>now()',[digest(token)]);const u=result.rowCount&&db.users.find(x=>x.id===result.rows[0].user_id);if(!u)return render(r,'reset',{token:'',valid:false});if(p.length<8||p.length>128||p!==confirm){r.locals.notice='Passwords must match and contain 8–128 characters.';return r.status(400).render('index',{page:'reset',token,valid:true});}u.password=hash(p);u.authVersion=(u.authVersion||0)+1;save();await client().query('DELETE FROM jobconnect.password_resets WHERE user_id=$1',[u.id]);q.session.regenerate(err=>{if(err)return r.sendStatus(500);msg(q,r,'/login','Password reset successfully. Sign in with your new password.');});}catch(e){next(e);}});
};
