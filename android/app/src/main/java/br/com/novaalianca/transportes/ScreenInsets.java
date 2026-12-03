package br.com.novaalianca.transportes;
/** Maxima, never sums: reserve space once for visible bars, display cutouts or keyboard. */
final class ScreenInsets {static int[] fit(int[] bars,int[] cutout,int[] ime){int[] out=new int[4];for(int i=0;i<4;i++)out[i]=Math.max(0,Math.max(bars[i],Math.max(cutout[i],ime[i])));return out;}}
