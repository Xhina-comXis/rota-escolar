package br.com.novaalianca.transportes;
import android.content.Context;
import android.net.*;
import java.net.*;
import java.io.*;
import org.json.*;

final class NativeApi {
 static final String BASE="https://novaaliancamogi.vercel.app";
 static class Failure extends IOException {final int status;Failure(int s,String message){super(message);status=s;}}
 static class Reply {JSONObject data;String cookie;Reply(JSONObject d,String c){data=d;cookie=c;}}
 static boolean online(Context c){ConnectivityManager cm=(ConnectivityManager)c.getSystemService(Context.CONNECTIVITY_SERVICE);NetworkCapabilities n=cm.getNetworkCapabilities(cm.getActiveNetwork());return n!=null&&n.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);}
 static Reply request(JSONObject account,String path,String method,JSONObject body)throws Exception {
  if(!path.startsWith("/api/")||path.contains(".."))throw new IOException("Endereço de serviço inválido.");
  HttpURLConnection c=(HttpURLConnection)new URL(BASE+path).openConnection();c.setInstanceFollowRedirects(false);c.setConnectTimeout(8000);c.setReadTimeout(15000);c.setRequestMethod(method);c.setRequestProperty("Accept","application/json");c.setRequestProperty("Origin",BASE);c.setRequestProperty("User-Agent","NovaAliancaAndroid/1.1");
  if(account!=null){c.setRequestProperty("Cookie",account.optString("cookie"));c.setRequestProperty("X-CSRF-Token",account.optString("csrf"));}
  try{if(body!=null){c.setDoOutput(true);c.setRequestProperty("Content-Type","application/json; charset=utf-8");try(OutputStream out=c.getOutputStream()){out.write(body.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8));}}
   int code=c.getResponseCode();String cookie="";for(java.util.Map.Entry<String,java.util.List<String>> h:c.getHeaderFields().entrySet())if(h.getKey()!=null&&h.getKey().equalsIgnoreCase("Set-Cookie"))for(String v:h.getValue())if(v.startsWith("nova_session="))cookie=v.split(";",2)[0];
   InputStream stream=code>=400?c.getErrorStream():c.getInputStream();JSONObject data;try(InputStream in=stream){if(in==null)throw new IOException("Serviço indisponível.");data=new JSONObject(new String(SecureQueue.readBytes(in),java.nio.charset.StandardCharsets.UTF_8));}catch(JSONException e){throw new IOException("O serviço respondeu de forma inesperada. Tente novamente.");}
   if(code<200||code>=300)throw new Failure(code,data.optString("error","Não foi possível concluir a operação."));return new Reply(data,cookie);
  }finally{c.disconnect();}
 }
}
