package br.com.novaalianca.transportes;
import android.content.Context;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import java.io.*;
import java.security.KeyStore;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import org.json.*;

final class SecureQueue {
 static final Object LOCK=new Object();
 private static javax.crypto.SecretKey key() throws Exception {KeyStore store=KeyStore.getInstance("AndroidKeyStore");store.load(null);String alias="nova.offline.queue.v1";if(!store.containsAlias(alias)){KeyGenerator g=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");g.init(new KeyGenParameterSpec.Builder(alias,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());g.generateKey();}return (javax.crypto.SecretKey)store.getKey(alias,null);}
 static JSONObject read(Context c) throws Exception {File f=new File(c.getFilesDir(),"sync.enc");if(!f.exists()&&!new File(f.getPath()+".bak").exists())return new JSONObject();try(DataInputStream in=new DataInputStream(new AtomicFile(f).openRead())){int n=in.readUnsignedByte();if(n!=12)throw new IOException("Invalid IV");byte[] iv=new byte[n];in.readFully(iv);Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");cipher.init(Cipher.DECRYPT_MODE,key(),new GCMParameterSpec(128,iv));return new JSONObject(new String(cipher.doFinal(readBytes(in)),java.nio.charset.StandardCharsets.UTF_8));}}
 static void write(Context c,JSONObject value) throws Exception {Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");cipher.init(Cipher.ENCRYPT_MODE,key());AtomicFile f=new AtomicFile(new File(c.getFilesDir(),"sync.enc"));FileOutputStream out=f.startWrite();try{out.write(cipher.getIV().length);out.write(cipher.getIV());out.write(cipher.doFinal(value.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8)));f.finishWrite(out);}catch(Exception e){f.failWrite(out);throw e;}}
 static byte[] readBytes(InputStream in)throws IOException {ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1)out.write(b,0,n);return out.toByteArray();}
 static boolean has(JSONArray values,String id){for(int i=0;i<values.length();i++)if(id.equals(values.optString(i)))return true;return false;}
 static void mirror(Context c,JSONObject incoming,String cookie)throws Exception {synchronized(LOCK){JSONObject root=read(c),old=root.optJSONObject(incoming.getString("userId"));if(old==null)old=new JSONObject();JSONArray acks=old.optJSONArray("acknowledged");if(acks==null)acks=new JSONArray();JSONArray queue=new JSONArray(),events=incoming.getJSONArray("events");for(int i=0;i<events.length();i++){JSONObject e=events.getJSONObject(i);if(!has(acks,e.getJSONObject("event").getString("id")))queue.put(e);}incoming.put("events",queue).put("acknowledged",acks).put("cookie",cookie==null?"":cookie);if(old.has("blocked")){String blockedId=old.getJSONObject("blocked").optString("id");for(int i=0;i<queue.length();i++)if(blockedId.equals(queue.getJSONObject(i).getJSONObject("event").optString("id"))){incoming.put("blocked",old.get("blocked"));break;}}root.put(incoming.getString("userId"),incoming);write(c,root);}}
 static void lock(Context c,String user)throws Exception{synchronized(LOCK){JSONObject root=read(c),r=root.optJSONObject(user);if(r!=null){r.remove("cookie");r.remove("csrf");r.put("loginRequired",true);write(c,root);}}}
}
