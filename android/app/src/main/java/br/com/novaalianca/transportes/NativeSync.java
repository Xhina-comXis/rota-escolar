package br.com.novaalianca.transportes;
import android.content.Context;
import org.json.*;
import java.util.*;
final class NativeSync {
 static synchronized boolean send(Context c)throws Exception {JSONObject root;synchronized(SecureQueue.LOCK){root=SecureQueue.read(c);}boolean retry=false;Iterator<String> keys=root.keys();while(keys.hasNext()){String user=keys.next();JSONObject r=root.optJSONObject(user);if(r==null||r.optBoolean("loginRequired")||r.optString("cookie").isEmpty()||r.has("blocked"))continue;JSONArray queue=r.optJSONArray("events");if(queue==null||queue.length()==0)continue;JSONArray batch=new JSONArray();for(int i=0;i<Math.min(100,queue.length());i++)batch.put(queue.get(i));JSONObject result;try{result=NativeApi.request(r,"/api/school/mobile/sync","POST",new JSONObject().put("events",batch)).data;}catch(NativeApi.Failure e){if(e.status==401||e.status==403){SecureQueue.lock(c,user);continue;}throw e;}
  JSONObject updated=NativeStore.mutate(c,user,latest->{JSONArray acks=latest.optJSONArray("acknowledged");if(acks==null)acks=new JSONArray();JSONArray acknowledged=result.getJSONArray("acknowledged");for(int i=0;i<acknowledged.length();i++){String id=acknowledged.getJSONObject(i).getString("id");if(!SecureQueue.has(acks,id))acks.put(id);}JSONArray remaining=new JSONArray(),current=latest.getJSONArray("events");for(int i=0;i<current.length();i++){JSONObject e=current.getJSONObject(i);if(!SecureQueue.has(acks,e.getJSONObject("event").getString("id")))remaining.put(e);}latest.put("events",remaining).put("acknowledged",acks);if(!result.isNull("blocked"))latest.put("blocked",result.getJSONObject("blocked"));else latest.remove("blocked");});
  if(updated.getJSONArray("events").length()>0&&!updated.has("blocked"))retry=true;
  if(updated.getJSONArray("events").length()==0&&updated.has("nativeState")){try{JSONObject data=NativeApi.request(updated,"/api/school/mobile/bootstrap","GET",null).data;NativeStore.refresh(c,user,data);}catch(Exception ignored){}}
 }return retry;}
}
