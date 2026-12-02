package br.com.novaalianca.transportes;
import android.content.Context;import org.json.*;import java.nio.file.*;
// Test double only. Production encryption is tested separately by APK inspection / device QA.
final class SecureQueue {static boolean has(JSONArray a,String id){for(int i=0;i<a.length();i++)if(id.equals(a.optString(i)))return true;return false;}static final Object LOCK=new Object();static Path file;static JSONObject read(Context c)throws Exception{return Files.exists(file)?new JSONObject(Files.readString(file)):new JSONObject();}static void write(Context c,JSONObject r)throws Exception{Files.writeString(file,r.toString());}}
