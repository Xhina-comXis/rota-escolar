package br.com.novaalianca.transportes;
import android.content.Context;import org.json.*;import java.nio.file.*;
public class NativeStoreTest {
 static void check(boolean b,String s){if(!b)throw new AssertionError(s);System.out.println("OK "+s);}
 public static void main(String[] args)throws Exception {SecureQueue.file=Files.createTempDirectory("nova-native-test-").resolve("state.json");Context c=new Context();String user="driver",route="route",car="car";
 JSONObject data=new JSONObject().put("issuedAt",NativeStore.iso(System.currentTimeMillis())).put("grant","fixture-grant").put("routes",new JSONArray().put(new JSONObject().put("id",route).put("students",new JSONArray()))).put("vehicles",new JSONArray().put(new JSONObject().put("id",car).put("plate","ABC1D23").put("km",100))).put("calls",new JSONArray()).put("legs",new JSONArray()).put("fuel",new JSONArray());
 JSONObject login=new JSONObject().put("user",new JSONObject().put("id",user).put("name","Motorista fictício")).put("csrf","test-csrf");
 NativeStore.install(c,login,data,"test-cookie");JSONObject a=NativeStore.active(c);check(a.getString("userId").equals(user),"Conta abre do disco local sem API");
 a=NativeStore.event(c,user,"leg-start",route,"leg",new JSONObject().put("vehicleId",car).put("km",120).put("origin","Garagem").put("destination","Escola"));
 a=NativeStore.active(c);check(a.getJSONArray("events").length()==1&&a.getJSONObject("nativeState").getJSONArray("legs").length()==1,"Reabertura preserva percurso e fila");check(a.getJSONObject("nativeState").getJSONObject("data").getJSONArray("vehicles").getJSONObject(0).getInt("km")==120,"Saída atualiza km local para próxima validação");
 a=NativeStore.event(c,user,"leg-finish",route,"leg",new JSONObject().put("actualDestination","Outra escola"));
 a=NativeStore.event(c,user,"fuel-add",route,"leg",new JSONObject().put("vehicleId",car).put("km",140).put("liters",20).put("total",100).put("full",true));
 check(NativeStore.active(c).getJSONArray("events").length()==3,"Chegada e abastecimento sobrevivem à releitura");
 NativeStore.refresh(c,user,data);check(NativeStore.active(c).getJSONArray("events").length()==3,"Atualização do servidor não descarta pendências");
 login.put("_rememberAccess",false);NativeStore.install(c,login,data,"test-cookie-session");check(NativeStore.active(c)!=null,"Sem manter login funciona durante a sessão atual");NativeStore.mutate(c,user,r->r.put("interactiveProcess","previous-process"));check(NativeStore.active(c)==null,"Sem manter login não abre a conta em outro processo");login.put("_rememberAccess",true);NativeStore.install(c,login,data,"test-cookie-restored");
 NativeStore.logout(c,user);check(NativeStore.active(c)==null,"Sair remove conta ativa sem apagar fila");
 NativeStore.install(c,login,data,"test-cookie-2");check(NativeStore.active(c).getJSONArray("events").length()==3,"Novo login recupera pendências da mesma conta");
 NativeStore.mutate(c,user,r->r.remove("nativeState"));NativeStore.install(c,login,data,"test-cookie-3");boolean refused=false;try{NativeStore.event(c,user,"leg-start",route,"other",new JSONObject());}catch(Exception expected){refused=true;}check(refused,"Migração conserva fila antiga e bloqueia duplicação até sincronizar");
 NativeStore.mutate(c,user,r->r.put("events",new JSONArray()));NativeStore.refresh(c,user,data);check(!NativeStore.active(c).optBoolean("migrationPending"),"Migração é liberada após confirmação da fila");
 Files.delete(SecureQueue.file);Files.delete(SecureQueue.file.getParent()); }
}
