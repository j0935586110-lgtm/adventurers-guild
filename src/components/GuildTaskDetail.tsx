import {useEffect,useState} from 'react';
import {useGuild} from './GuildProvider';
import {supabase} from '../lib/supabase';
import {LEGACY_DEMO_CLIENT_ID} from '../lib/quest-visibility';
type Task={id:string;title:string;description:string;status:string;category:string;reward_g_coin:number;deadline:string|null;created_at:string};
const idPattern=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export default function GuildTaskDetail(){
 const {user,loading}=useGuild();
 const id=new URLSearchParams(location.search).get('id')||'';
 const [state,setState]=useState<{loading:boolean;task:Task|null;error:string}>({loading:true,task:null,error:''});
 useEffect(()=>{
  if(loading)return;
  let active=true;setState({loading:true,task:null,error:''});
  if(!idPattern.test(id)){setState({loading:false,task:null,error:'缺少有效的任務編號。'});return;}
  let q=supabase.from('quests').select('id,title,description,status,category,reward_g_coin,deadline,created_at').eq('id',id).neq('client_id',LEGACY_DEMO_CLIENT_ID);
  q=user&&idPattern.test(user.id)?q.or('status.eq.posted,client_id.eq.'+user.id+',adventurer_id.eq.'+user.id):q.eq('status','posted');
  void q.maybeSingle().then(({data,error})=>{if(active)setState({loading:false,task:data as Task|null,error:error?'任務暫時無法讀取。':!data?'此任務不存在或目前無權查看。':''})});
  return()=>{active=false};
 },[id,user?.id,loading]);
 return <main className="guild-document"><a href="/matching">返回任務市場</a><h1>{state.task?.title||'任務詳情'}</h1>
 {state.loading?<p role="status">讀取任務中…</p>:state.error?<p role="alert">{state.error}</p>:state.task&&<><p>{state.task.status} · {state.task.category} · {state.task.reward_g_coin} G（既有公會點數）</p><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{state.task.description}</p>{state.task.deadline&&<p>截止：{new Date(state.task.deadline).toLocaleDateString('zh-TW')}</p>}</>}
 <p>舊版點數交易操作未直接移植；請在既有會員工作台查看合作紀錄。</p><a href="/me?tab=desk">查看合作紀錄</a></main>;
}
