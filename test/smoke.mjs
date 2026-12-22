import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

test('registration, private crops, activities and rule-based guidance', {timeout:60000}, async t => {
  if(process.env.SMARTAGRI_TEST_POSTGRES==='1'){
    assert.equal(new URL(process.env.TEST_DATABASE_URL).hostname,'127.0.0.1');
  }
  const dir = await mkdtemp(join(tmpdir(),'smartagri-'));
  const port = 3175, base = 'http://127.0.0.1:'+port;
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)],{
    stdio:'inherit', env:{...process.env,SESSION_SECRET:randomUUID(),POSTGRES_URL:'',DATABASE_URL:process.env.SMARTAGRI_TEST_POSTGRES==='1'?process.env.TEST_DATABASE_URL:'',DATABASE_PATH:join(dir,'test.db')}
  });
  t.after(async()=>{server.kill(); await rm(dir,{recursive:true,force:true})});
  for(let i=0;i<80;i++){
    if (server.exitCode !== null) throw Error('Next server failed to start');
    try { if((await fetch(base)).ok)break; }catch{}
    await delay(250);
  }
  let cookie='';
  async function call(path,method='GET',data,status=200){
    const response=await fetch(base+'/api/'+path,{method,headers:{'Content-Type':'application/json',cookie},body:JSON.stringify(data)});
    const result=await response.json();
    assert.equal(response.status,status,path+' '+JSON.stringify(result));
    if(response.headers.has('set-cookie')) cookie=response.headers.get('set-cookie').split(';')[0];
    return result;
  }
  assert.equal((await fetch(base+'/api/health')).status,200);
  await call('crops','GET',undefined,401);
  const user={name:'Test Farmer',email:randomUUID()+'@example.test',password:randomUUID()};
  await call('auth/register','POST',user);
  const crop={name:'Wheat',planted_on:'2026-11-23',harvest_on:'2027-04-01'};
  await call('crops','POST',{...crop,harvest_on:'2025-01-01'},400);
  const {id}=await call('crops','POST',crop);
  await call('crops/'+id,'PUT',{...crop,name:'Barley'});
  assert.equal((await call('crops'))[0].name,'Barley');
  await call('activities','POST',{kind:'Irrigation',details:'Field 1',crop_id:String(id),happened_on:'2026-12-01'});
  assert.equal((await call('activities'))[0].crop_name,'Barley');
  const answer=await call('assistant','POST',{question:'When to irrigate?'});
  assert.match(answer.answer,/moisture/);
  assert.equal(answer.mode,'Rule-based guidance');
  await call('assistant','POST',{question:'?'},400);
  await call('weather?lat=100&lon=70','GET',undefined,400);
  await call('geocode?q=x','GET',undefined,400);
  await call('auth/logout','POST');
  await call('assistant','POST',{question:'Watering?'},401);
  await call('auth/login','POST',user);
  await call('crops/'+id,'DELETE');
  assert.equal((await call('crops')).length,0);
  assert.equal((await call('activities'))[0].crop_name,null);
});
