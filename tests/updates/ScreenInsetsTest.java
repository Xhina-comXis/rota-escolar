package br.com.novaalianca.transportes;
import java.util.Arrays;
public class ScreenInsetsTest {
 static void check(int[] actual,int[] expected){if(!Arrays.equals(actual,expected))throw new AssertionError(Arrays.toString(actual));}
 public static void main(String[] args){int[] z={0,0,0,0};check(ScreenInsets.fit(z,z,z),z);check(ScreenInsets.fit(new int[]{0,24,0,96},z,z),new int[]{0,24,0,96});check(ScreenInsets.fit(new int[]{0,24,0,24},z,z),new int[]{0,24,0,24});check(ScreenInsets.fit(new int[]{0,24,0,96},new int[]{0,40,0,0},new int[]{0,0,0,300}),new int[]{0,40,0,300});check(ScreenInsets.fit(z,new int[]{40,0,0,0},z),new int[]{40,0,0,0});System.out.println("OK Tela: três botões, gestos, barras escondidas, recorte lateral e teclado sem somar margens.");}
}
