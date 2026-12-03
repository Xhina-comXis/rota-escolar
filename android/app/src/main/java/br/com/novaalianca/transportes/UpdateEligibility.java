package br.com.novaalianca.transportes;
import org.json.*;
final class UpdateEligibility {
 static boolean safe(JSONObject root){java.util.Iterator<String> keys=root.keys();while(keys.hasNext()){String id=keys.next();JSONObject r=root.optJSONObject(id);if(r==null)continue;if(nonempty(r.optJSONArray("events"))||nonempty(r.optJSONArray("fleetQueue"))||(id.equals(root.optString("_nativeActive"))&&(busy(r.optJSONObject("hybrid"))||busy(r.optJSONObject("nativeState")))))return false;}return true;}
 private static boolean nonempty(JSONArray a){return a!=null&&a.length()>0;}
 private static boolean busy(JSONObject s){if(s==null)return false;if(nonempty(s.optJSONArray("queue"))||nonempty(s.optJSONArray("fleetQueue")))return true;JSONArray legs=s.optJSONArray("legs"),calls=s.optJSONArray("calls");if(legs!=null)for(int i=0;i<legs.length();i++){JSONObject l=legs.optJSONObject(i);if(l!=null&&l.isNull("arrivedAt"))return true;}if(calls!=null)for(int i=0;i<calls.length();i++){JSONObject call=calls.optJSONObject(i);if(call!=null&&"progress".equals(call.optString("status")))return true;}return false;}
}
