package br.com.novaalianca.transportes;
import org.json.JSONObject;
/** UI preflight only: POST /api/time/punch always repeats authorization on the server. */
final class NativePointPolicy {
 static boolean canPunch(boolean online,JSONObject point){return online&&point!=null&&point.optBoolean("canPunch");}
 static String networkMessage(JSONObject point){if(point==null)return "Atualize para verificar sua conexão com o servidor.";if(!point.optBoolean("canPunch")&&point.optJSONObject("configuration")!=null&&point.optJSONObject("configuration").optString("markingChannel").equals("kiosk"))return "A empresa permite ponto apenas no aparelho autorizado. Use o aparelho cadastrado pela administração.";if(point.optBoolean("remotePointAllowed"))return "Exceção de ponto fora da garagem autorizada.";if(point.optBoolean("companyNetwork"))return "Conexão da garagem reconhecida pelo servidor.";return "Esta conexão ainda não foi reconhecida. A administração pode conferir o cadastro da rede em Equipe → Rede e exceções no site.";}
}
