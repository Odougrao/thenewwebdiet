import { useState, useMemo, useCallback, useEffect, useRef } from "react";

// ─── PALETA E ESTILOS GLOBAIS ─────────────────────────────────────────────────
const G = {
  bg: "#0f1117", panel: "#181c27", card: "#1e2335",
  border: "#2a3050", accent: "#4ade80", accentDim: "#22c55e",
  text: "#e8eaf0", muted: "#7c85a2", danger: "#f87171",
  warn: "#fbbf24", info: "#60a5fa",
  grad: "linear-gradient(135deg,#4ade80 0%,#22d3ee 100%)",
};
const css = (obj) => Object.entries(obj).map(([k,v])=>`${k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())}:${v}`).join(';');

// ─── BANCO DE ALIMENTOS (extraído fielmente da planilha) ─────────────────────
// Valores por 100g (ou por unidade quando indicado). ptn_a=proteína animal, ptn_v=vegetal
const FOODS_RAW = [
  // CARBOIDRATOS
  {nome:"Arroz branco",medida:"g",ptn_a:0,ptn_v:2.52,carb:28.06,sat:0.20,poli:0,mono:0,fibra:1.56,ca:3.54,mg:2.25,mn:0.30,p:17.95,fe:0.08,na:1.20,k:14.67,cu:0.015,zn:0.49,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Arroz integral",medida:"g",ptn_a:0,ptn_v:2.59,carb:25.81,sat:0.30,poli:0.30,mono:0.40,fibra:2.75,ca:5.20,mg:58.70,mn:0.63,p:105.85,fe:0.26,na:1.24,k:75.15,cu:0.02,zn:0.68,vit_a:0,b1:0.08,b2:0,b6:0.08,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Macarrão cozido",medida:"g",ptn_a:0,ptn_v:2.5,carb:22.0,sat:0.15,poli:0.1,mono:0.1,fibra:1.5,ca:7,mg:18,mn:0.3,p:58,fe:0.5,na:1,k:44,cu:0.1,zn:0.5,vit_a:0,b1:0.02,b2:0.02,b6:0.04,b3:0,vit_c:0,se:1,vit_d:0,vit_e:0.06,b9:7},
  {nome:"Batata inglesa",medida:"g",ptn_a:0,ptn_v:1.16,carb:11.94,sat:0,poli:0,mono:0,fibra:1.34,ca:3.52,mg:5.43,mn:0.07,p:24.34,fe:0.19,na:2.29,k:161.33,cu:0.06,zn:0.19,vit_a:0,b1:0.05,b2:0,b6:0.08,b3:0,vit_c:3.76,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Batata doce",medida:"g",ptn_a:0,ptn_v:0.64,carb:18.42,sat:0,poli:0,mono:0,fibra:2.21,ca:17.15,mg:11.16,mn:0.14,p:15.39,fe:0.19,na:2.70,k:148.44,cu:0.06,zn:0.12,vit_a:0,b1:0.08,b2:0,b6:0.05,b3:2.57,vit_c:23.79,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Mandioca (macaxeira)",medida:"g",ptn_a:0,ptn_v:0.58,carb:30.09,sat:0.10,poli:0.10,mono:0.10,fibra:1.56,ca:18.63,mg:26.82,mn:0.06,p:22.41,fe:0.07,na:0.91,k:100.36,cu:0.01,zn:0.17,vit_a:0,b1:0.06,b2:0,b6:0.03,b3:0,vit_c:11.07,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Pão francês",medida:"g",ptn_a:0,ptn_v:7.95,carb:58.65,sat:1.0,poli:0.70,mono:0.90,fibra:2.31,ca:15.75,mg:25.46,mn:0.46,p:94.74,fe:1.0,na:647.67,k:142.20,cu:0.13,zn:0.76,vit_a:2.99,b1:0.39,b2:0.67,b6:0.60,b3:2.34,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Pão integral",medida:"g",ptn_a:0,ptn_v:9.43,carb:49.94,sat:0.70,poli:1.10,mono:0.80,fibra:6.88,ca:131.76,mg:60.43,mn:1.62,p:193.44,fe:2.99,na:506.10,k:162.87,cu:0.15,zn:1.59,vit_a:0,b1:0.08,b2:0.04,b6:0.15,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Aveia em flocos",medida:"g",ptn_a:0,ptn_v:13.92,carb:66.64,sat:1.54,poli:3.02,mono:3.16,fibra:9.13,ca:47.89,mg:118.76,mn:1.89,p:153.40,fe:4.45,na:4.63,k:336.33,cu:0.44,zn:2.63,vit_a:0,b1:0.55,b2:0.03,b6:0,b3:4.47,vit_c:1.35,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Farinha de aveia",medida:"g",ptn_a:0,ptn_v:10.0,carb:73.3,sat:0,poli:0,mono:0,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:107,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Farinha de mandioca",medida:"g",ptn_a:0,ptn_v:1.2,carb:87.0,sat:0,poli:0,mono:0,fibra:6.6,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Tapioca",medida:"g",ptn_a:0,ptn_v:0,carb:85.0,sat:0,poli:0,mono:0,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Mel",medida:"g",ptn_a:0,ptn_v:0,carb:84.03,sat:0,poli:0,mono:0,fibra:0,ca:10.20,mg:5.51,mn:0.38,p:3.89,fe:0.25,na:6.04,k:99.32,cu:0,zn:0.17,vit_a:0,b1:0.11,b2:0,b6:0,b3:0,vit_c:0.74,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Lentilha",medida:"g",ptn_a:0,ptn_v:9.02,carb:20.13,sat:0.41,poli:1.5,mono:0.59,fibra:5.86,ca:19.0,mg:36.0,mn:0.49,p:180.0,fe:3.33,na:2.0,k:369.0,cu:0.25,zn:1.27,vit_a:0.42,b1:0.17,b2:0.07,b6:0.18,b3:1.06,vit_c:1.5,se:3.85,vit_d:0,vit_e:0.30,b9:181},
  {nome:"Feijão cozido",medida:"g",ptn_a:0,ptn_v:4.78,carb:13.59,sat:0.10,poli:0.30,mono:0.10,fibra:8.51,ca:26.59,mg:42.34,mn:0.28,p:86.85,fe:1.29,na:1.76,k:254.62,cu:0.19,zn:0.70,vit_a:0,b1:0.04,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Feijão preto",medida:"g",ptn_a:0,ptn_v:4.48,carb:14.01,sat:0.10,poli:0.30,mono:0.10,fibra:8.40,ca:29.00,mg:40.37,mn:0.37,p:88.03,fe:1.47,na:1.85,k:256.37,cu:0.20,zn:0.72,vit_a:0,b1:0.06,b2:0,b6:0.03,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Pipoca",medida:"g",ptn_a:0,ptn_v:9.93,carb:70.31,sat:2.36,poli:9.19,mono:3.69,fibra:14.34,ca:2.83,mg:90.76,mn:0.65,p:225.13,fe:1.16,na:4.32,k:255.96,cu:0.46,zn:2.05,vit_a:0,b1:0.03,b2:0.03,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Cuscuz",medida:"g",ptn_a:0,ptn_v:0.20,carb:25.0,sat:0.20,poli:0.30,mono:0.20,fibra:2.1,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  // PROTEÍNAS ANIMAIS
  {nome:"Peito de frango grelhado",medida:"g",ptn_a:31.47,ptn_v:0,carb:0,sat:1.10,poli:0.60,mono:1.10,fibra:0,ca:6.44,mg:13.76,mn:0,p:224.43,fe:0.34,na:36.17,k:231.05,cu:0.02,zn:0.95,vit_a:0,b1:0.10,b2:0,b6:0,b3:7.60,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Tilápia",medida:"g",ptn_a:26.0,ptn_v:0,carb:0,sat:0.90,poli:0.60,mono:1.0,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Carne vermelha magra (patinho)",medida:"g",ptn_a:32.38,ptn_v:0,carb:0,sat:4.30,poli:0.20,mono:3.40,fibra:0,ca:3.73,mg:13.47,mn:0,p:182.67,fe:2.56,na:43.50,k:238.51,cu:0.11,zn:4.70,vit_a:2.47,b1:0,b2:0,b6:0,b3:4.09,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Sobrecoxa de frango sem pele",medida:"g",ptn_a:28.0,ptn_v:0,carb:0,sat:5.0,poli:0,mono:4.50,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Lombo suíno",medida:"g",ptn_a:25.34,ptn_v:0,carb:0,sat:7.36,poli:1.89,mono:9.02,fibra:0,ca:0.15,mg:0.22,mn:0.03,p:2.57,fe:0.98,na:0.59,k:3.38,cu:0.10,zn:3.06,vit_a:0.03,b1:0.58,b2:0.30,b6:0.40,b3:4.46,vit_c:0.30,se:43.30,vit_d:0,vit_e:0.22,b9:5},
  {nome:"Atum em lata",medida:"g",ptn_a:15.17,ptn_v:0,carb:0,sat:0.83,poli:0.67,mono:1.0,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Sardinha",medida:"lata (125g)",ptn_a:27.5,ptn_v:0,carb:0,sat:9.13,poli:0,mono:0,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0,unidade:true},
  {nome:"Ovo inteiro",medida:"unidade",ptn_a:6.65,ptn_v:0,carb:0.31,sat:1.45,poli:0.55,mono:1.90,fibra:0,ca:24.61,mg:5.62,mn:0.01,p:92.10,fe:0.76,na:72.95,k:69.45,cu:0.02,zn:0.62,vit_a:16.22,b1:0.04,b2:0.15,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0,unidade:true},
  {nome:"Clara de ovo",medida:"unidade",ptn_a:3.15,ptn_v:0,carb:0.31,sat:0.05,poli:0,mono:0,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0,unidade:true},
  {nome:"Presunto",medida:"fatia (15g)",ptn_a:2.25,ptn_v:0,carb:0.34,sat:0.26,poli:0,mono:0,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0,unidade:true},
  // LACTICÍNIOS
  {nome:"Leite integral",medida:"g",ptn_a:3.22,ptn_v:0,carb:4.52,sat:1.87,poli:0.20,mono:0.81,fibra:0,ca:113.05,mg:10.00,mn:0,p:91.04,fe:0.03,na:40.02,k:143.06,cu:0.01,zn:0.40,vit_a:28.01,b1:0.04,b2:0.18,b6:0.04,b3:0.11,vit_c:0,se:3.70,vit_d:0.01,vit_e:0.06,b9:5},
  {nome:"Leite desnatado",medida:"g",ptn_a:3.15,ptn_v:0,carb:4.70,sat:0,poli:0,mono:0,fibra:0,ca:133.81,mg:10.23,mn:0,p:85.37,fe:0,na:51.14,k:140.03,cu:0.02,zn:0.38,vit_a:0,b1:0.04,b2:0.26,b6:0,b3:1.49,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Iogurte natural",medida:"g",ptn_a:4.06,ptn_v:0,carb:1.92,sat:1.80,poli:0.10,mono:0.90,fibra:0,ca:143.10,mg:11.25,mn:0,p:119.04,fe:0,na:51.62,k:71.28,cu:0.02,zn:0.44,vit_a:22.50,b1:0.04,b2:0.22,b6:0,b3:0,vit_c:0.93,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Iogurte grego zero",medida:"g",ptn_a:3.80,ptn_v:0,carb:6.20,sat:0,poli:0,mono:0,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Whey protein",medida:"g",ptn_a:75.0,ptn_v:0,carb:10.0,sat:3.0,poli:0,mono:0,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Queijo mussarela",medida:"g",ptn_a:25.96,ptn_v:0,carb:3.83,sat:12.67,poli:0.63,mono:5.73,fibra:0,ca:731,mg:26,mn:0.01,p:524,fe:0.25,na:528,k:95,cu:0.03,zn:3.13,vit_a:133,b1:0.10,b2:0.33,b6:0.08,b3:0.12,vit_c:0,se:16.30,vit_d:0.16,vit_e:0.37,b9:10},
  {nome:"Queijo minas",medida:"g",ptn_a:17.60,ptn_v:0,carb:10.60,sat:8.85,poli:0.41,mono:4.13,fibra:0,ca:529,mg:33,mn:0.01,p:829,fe:0.20,na:1587,k:330,cu:0.03,zn:2.36,vit_a:247,b1:0.07,b2:0.48,b6:0.08,b3:0.18,vit_c:0,se:12.40,vit_d:0.11,vit_e:0.27,b9:18},
  {nome:"Queijo ricota",medida:"g",ptn_a:11.26,ptn_v:0,carb:3.04,sat:8.30,poli:0.39,mono:3.63,fibra:0,ca:207,mg:11,mn:0.01,p:158,fe:0.38,na:84,k:105,cu:0.02,zn:1.16,vit_a:117,b1:0.01,b2:0.20,b6:0.04,b3:0.10,vit_c:0,se:14.50,vit_d:0.11,vit_e:0.11,b9:12},
  {nome:"Queijo cottage",medida:"g",ptn_a:11.0,ptn_v:0,carb:3.79,sat:1.70,poli:0.10,mono:0.80,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Requeijão",medida:"g",ptn_a:10.60,ptn_v:0,carb:7.0,sat:11.09,poli:0.64,mono:4.97,fibra:0,ca:112,mg:8,mn:0.01,p:146,fe:1.68,na:296,k:167,cu:0.02,zn:0.76,vit_a:352,b1:0.02,b2:0.28,b6:0.07,b3:0.14,vit_c:0,se:4.0,vit_d:0.58,vit_e:0.15,b9:18},
  {nome:"Leite em pó integral",medida:"g",ptn_a:25.76,ptn_v:0,carb:36.16,sat:14.92,poli:1.56,mono:6.50,fibra:0,ca:904,mg:80,mn:0.02,p:728,fe:0.24,na:320,k:1144,cu:0.09,zn:3.20,vit_a:224,b1:0.35,b2:1.46,b6:0.29,b3:0.86,vit_c:0,se:29.60,vit_d:8.0,vit_e:0.48,b9:40},
  // FRUTAS
  {nome:"Banana",medida:"g",ptn_a:0,ptn_v:1.09,carb:26.0,sat:0.11,poli:0.08,mono:0.03,fibra:1.90,ca:5.0,mg:27.0,mn:0.27,p:22.0,fe:0.26,na:1.0,k:358.0,cu:0.08,zn:0.15,vit_a:3.0,b1:0.03,b2:0.07,b6:0.37,b3:0.67,vit_c:8.70,se:1.0,vit_d:0,vit_e:0.10,b9:20},
  {nome:"Maçã",medida:"g",ptn_a:0,ptn_v:0.26,carb:13.81,sat:0.05,poli:0.05,mono:0.01,fibra:2.40,ca:6.0,mg:5.0,mn:0.04,p:11.0,fe:0.12,na:1.0,k:107.0,cu:0.03,zn:0.04,vit_a:3.0,b1:0.02,b2:0.03,b6:0.04,b3:0.09,vit_c:4.60,se:0,vit_d:0,vit_e:0.18,b9:3},
  {nome:"Laranja",medida:"g",ptn_a:0,ptn_v:0.94,carb:11.75,sat:0.02,poli:0.02,mono:0.02,fibra:2.40,ca:40.0,mg:10.0,mn:0.03,p:14.0,fe:0.10,na:0,k:181.0,cu:0.05,zn:0.07,vit_a:11.0,b1:0.09,b2:0.04,b6:0.06,b3:0.28,vit_c:53.20,se:0.50,vit_d:0,vit_e:0.18,b9:30},
  {nome:"Morango",medida:"g",ptn_a:0,ptn_v:0.67,carb:7.68,sat:0.02,poli:0.10,mono:0.05,fibra:2.0,ca:16.0,mg:13.0,mn:0.39,p:24.0,fe:0.41,na:1.0,k:153.0,cu:0.05,zn:0.14,vit_a:1.0,b1:0.02,b2:0.02,b6:0.05,b3:0.39,vit_c:58.80,se:0.40,vit_d:0,vit_e:0.29,b9:24},
  {nome:"Abacate",medida:"g",ptn_a:0,ptn_v:2.0,carb:8.53,sat:2.13,poli:1.82,mono:9.80,fibra:6.70,ca:12.0,mg:29.0,mn:0.14,p:52.0,fe:0.55,na:7.0,k:485.0,cu:0.19,zn:0.64,vit_a:7.0,b1:0.07,b2:0.13,b6:0.26,b3:1.74,vit_c:10.0,se:0.40,vit_d:0,vit_e:2.07,b9:81},
  {nome:"Uva",medida:"g",ptn_a:0,ptn_v:0.72,carb:18.10,sat:0.05,poli:0.05,mono:0.02,fibra:0.90,ca:10.0,mg:7.0,mn:0.07,p:20.0,fe:0.36,na:2.0,k:191.0,cu:0.13,zn:0.07,vit_a:3.0,b1:0.07,b2:0.07,b6:0.09,b3:0.19,vit_c:10.80,se:0.10,vit_d:0,vit_e:0.19,b9:2},
  // GORDURAS
  {nome:"Azeite de oliva",medida:"g",ptn_a:0,ptn_v:0,carb:0,sat:13.81,poli:10.52,mono:72.96,fibra:0,ca:1.0,mg:0,mn:0,p:0,fe:0.56,na:2.0,k:1.0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0.60,vit_d:0,vit_e:14.35,b9:0},
  {nome:"Manteiga",medida:"g",ptn_a:0.85,ptn_v:0,carb:0.06,sat:50.49,poli:3.04,mono:23.43,fibra:0,ca:24.0,mg:2.0,mn:0,p:24.0,fe:0.02,na:576.0,k:26.0,cu:0,zn:0.09,vit_a:684.0,b1:0,b2:0.03,b6:0,b3:0.04,vit_c:0,se:1.0,vit_d:1.50,vit_e:2.32,b9:3},
  {nome:"Amendoim",medida:"g",ptn_a:0,ptn_v:25.80,carb:16.13,sat:6.28,poli:15.56,mono:24.43,fibra:8.50,ca:92.0,mg:168.0,mn:1.93,p:376.0,fe:4.58,na:18.0,k:705.0,cu:1.14,zn:3.27,vit_a:0,b1:0.64,b2:0.14,b6:0.35,b3:12.07,vit_c:0,se:7.20,vit_d:0,vit_e:8.33,b9:240},
  {nome:"Pasta de amendoim",medida:"g",ptn_a:0,ptn_v:22.21,carb:22.31,sat:10.07,poli:9.82,mono:23.26,fibra:4.80,ca:43.0,mg:154.0,mn:1.63,p:358.0,fe:1.74,na:472.0,k:564.0,cu:0.58,zn:2.51,vit_a:0,b1:0.15,b2:0.23,b6:0.44,b3:13.12,vit_c:0,se:4.0,vit_d:0,vit_e:9.11,b9:86},
  // SUPLEMENTOS
  {nome:"Creatina",medida:"g",ptn_a:0,ptn_v:0,carb:0,sat:0,poli:0,mono:0,fibra:0,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  // VERDURAS
  {nome:"Brócolis",medida:"g",ptn_a:0,ptn_v:2.0,carb:4.0,sat:0.01,poli:0,mono:0,fibra:2.90,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Alface",medida:"folha grande",ptn_a:0,ptn_v:0.13,carb:0.29,sat:0.02,poli:0,mono:0,fibra:0.23,ca:0,mg:0,mn:0,p:0,fe:0,na:0,k:0,cu:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0,unidade:true},
  {nome:"Tomate",medida:"g",ptn_a:0,ptn_v:0.88,carb:3.89,sat:0.03,poli:0.10,mono:0.04,fibra:1.20,ca:10.0,mg:11.0,mn:0.11,p:24.0,fe:0.27,na:5.0,k:237.0,cu:0.06,zn:0.17,vit_a:42.0,b1:0.04,b2:0.02,b6:0.08,b3:0.59,vit_c:13.70,se:0,vit_d:0,vit_e:0.54,b9:15},
  {nome:"Pepino",medida:"g",ptn_a:0,ptn_v:0.65,carb:3.63,sat:0.03,poli:0.02,mono:0.01,fibra:0.50,ca:16.0,mg:13.0,mn:0.08,p:24.0,fe:0.28,na:2.0,k:147.0,cu:0.04,zn:0.20,vit_a:5.0,b1:0.03,b2:0.03,b6:0.04,b3:0.10,vit_c:2.80,se:0.30,vit_d:0,vit_e:0.03,b9:7},
  {nome:"Cenoura",medida:"g",ptn_a:0,ptn_v:0.93,carb:9.58,sat:0.04,poli:0,mono:0,fibra:2.80,ca:33.0,mg:12.0,mn:0.14,p:35.0,fe:0.30,na:69.0,k:320.0,cu:0.05,zn:0.24,vit_a:835.0,b1:0.07,b2:0.06,b6:0.14,b3:1.02,vit_c:5.90,se:0.10,vit_d:0,vit_e:0.66,b9:19},
  // DOCES / OUTROS
  {nome:"Chocolate 70%",medida:"g",ptn_a:0,ptn_v:4.86,carb:62.42,sat:13.10,poli:1.0,mono:8.10,fibra:4.94,ca:44.67,mg:107.36,mn:0.83,p:219.98,fe:3.61,na:8.87,k:431.70,cu:0.77,zn:1.52,vit_a:0,b1:0.20,b2:0.04,b6:0,b3:1.06,vit_c:2.10,se:0,vit_d:0,vit_e:0,b9:0},
  {nome:"Doce de leite",medida:"g",ptn_a:5.48,ptn_v:0,carb:59.49,sat:1.32,poli:1.95,mono:3.86,fibra:0,ca:195.10,mg:16.26,mn:0.01,p:140.78,fe:0.07,na:120.09,k:259.46,cu:0.02,zn:0.53,vit_a:35.64,b1:0.05,b2:0.26,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0},
];

// IDR (Ingestão Diária de Referência - adultos)
const IDR = {
  fibra:25, ca:1000, mg:400, mn:2.3, p:700, fe:14, na:2300, k:4700,
  cu:0.9, zn:11, vit_a:900, b1:1.2, b2:1.3, b6:1.3, b12:2.4,
  vit_c:90, se:55, vit_d:15, vit_e:15, b9:400, b3:16
};

// ─── CÁLCULOS ────────────────────────────────────────────────────────────────
const calcKcal = (f, g) => {
  if (f.unidade) {
    return (f.ptn_a + f.ptn_v + f.carb) * 4 + (f.sat + f.poli + f.mono) * 9;
  }
  const fator = g / 100;
  return ((f.ptn_a + f.ptn_v + f.carb) * 4 + (f.sat + f.poli + f.mono) * 9) * fator;
};

const calcNutriente = (f, g, key) => {
  if (f.unidade) return (f[key] || 0);
  return (f[key] || 0) * (g / 100);
};

const calcTMB = (p) => {
  const { peso, altura, idade, sexo, gordura, fa } = p;
  const mlg = peso * (1 - gordura / 100);
  let harris, mifflin, tinsley_p, tinsley_mlg, cunningham;
  if (sexo === 'M') {
    harris = 88.362 + 13.397 * peso + 4.799 * altura - 5.677 * idade;
    mifflin = 10 * peso + 6.25 * altura - 5 * idade + 5;
  } else {
    harris = 447.593 + 9.247 * peso + 3.098 * altura - 4.330 * idade;
    mifflin = 10 * peso + 6.25 * altura - 5 * idade - 161;
  }
  tinsley_p = 7.7 * peso + 1729;
  tinsley_mlg = 14.4 * mlg + 113 * (altura / 100) + 113;
  cunningham = 500 + 22 * mlg;
  return {
    harris: Math.round(harris * fa),
    mifflin: Math.round(mifflin * fa),
    tinsley_p: Math.round(tinsley_p * fa),
    tinsley_mlg: Math.round(tinsley_mlg * fa),
    cunningham: Math.round(cunningham * fa),
    mlg: Math.round(mlg * 10) / 10,
    mgorda: Math.round((peso - mlg) * 10) / 10,
  };
};

// ─── COMPONENTES ─────────────────────────────────────────────────────────────
const Badge = ({ v, max, label, unit }) => {
  const pct = Math.min((v / max) * 100, 100);
  const ok = pct >= 80;
  const warn = pct >= 50 && pct < 80;
  const color = ok ? G.accent : warn ? G.warn : G.danger;
  return (
    <div style={{marginBottom:6}}>
      <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:G.muted,marginBottom:2}}>
        <span>{label}</span>
        <span style={{color:ok?G.accent:warn?G.warn:G.danger}}>{v.toFixed(1)}{unit} <span style={{color:G.muted}}>/ {max}{unit}</span></span>
      </div>
      <div style={{height:4,borderRadius:4,background:'#2a3050',overflow:'hidden'}}>
        <div style={{height:'100%',width:`${pct}%`,background:color,borderRadius:4,transition:'width .4s'}}/>
      </div>
    </div>
  );
};

// Autocomplete de alimentos
const FoodSearch = ({ onAdd }) => {
  const [query, setQuery]       = useState('');
  const [open, setOpen]         = useState(false);
  const [highlighted, setHigh]  = useState(-1);   // índice destacado no dropdown
  const [qtd, setQtd]           = useState('');
  const [sel, setSel]           = useState(null);
  const wrapRef   = useRef();   // div externa (fecha ao clicar fora)
  const inputRef  = useRef();   // input de busca
  const qtdRef    = useRef();   // input de quantidade
  const listRef   = useRef();   // div da lista (para scroll automático)

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    return FOODS_RAW.filter(f => {
      const n = f.nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      return n.includes(q);
    }).slice(0, 10);
  }, [query]);

  // Fecha dropdown ao clicar fora do componente inteiro
  useEffect(() => {
    const h = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // Scroll automático para item destacado
  useEffect(() => {
    if (highlighted >= 0 && listRef.current) {
      const el = listRef.current.children[highlighted];
      if (el) el.scrollIntoView({ block: 'nearest' });
    }
  }, [highlighted]);

  const choose = (f) => {
    setSel(f);
    setQuery(f.nome);
    setOpen(false);
    setHigh(-1);
    const defaultQtd = f.unidade ? '1' : '100';
    setQtd(defaultQtd);
    // Foca e seleciona tudo no campo de quantidade
    setTimeout(() => {
      if (qtdRef.current) { qtdRef.current.focus(); qtdRef.current.select(); }
    }, 30);
  };

  const add = () => {
    if (!sel || !qtd) return;
    onAdd({ food: sel, qtd: parseFloat(qtd) });
    setQuery(''); setSel(null); setQtd(''); setOpen(false); setHigh(-1);
    // Devolve foco para o campo de busca
    setTimeout(() => inputRef.current?.focus(), 30);
  };

  // Navegação por teclado no input de busca
  const handleSearchKey = (e) => {
    if (!open || results.length === 0) {
      if (e.key === 'ArrowDown') { setOpen(true); setHigh(0); e.preventDefault(); }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHigh(h => Math.min(h + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHigh(h => Math.max(h - 1, 0));
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      if (highlighted >= 0 && results[highlighted]) {
        e.preventDefault();
        choose(results[highlighted]);
      } else if (results.length > 0) {
        // Nenhum destacado → pega o primeiro
        e.preventDefault();
        choose(results[0]);
      }
    } else if (e.key === 'Escape') {
      setOpen(false); setHigh(-1);
    }
  };

  // Enter/Tab no campo de quantidade → adiciona o alimento
  const handleQtdKey = (e) => {
    if (e.key === 'Enter' || e.key === 'Tab') {
      if (sel && qtd) {
        e.preventDefault();
        add();
      }
    }
  };

  return (
    <div ref={wrapRef} style={{display:'flex',gap:8,alignItems:'flex-end',flexWrap:'wrap'}}>

      {/* ── Campo de busca com dropdown ── */}
      <div style={{position:'relative',flex:'1 1 200px',minWidth:180}}>
        <input
          ref={inputRef}
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); setSel(null); setHigh(-1); }}
          onFocus={() => { if (query.trim()) setOpen(true); }}
          onKeyDown={handleSearchKey}
          placeholder="Buscar alimento… (↑↓ navegar, Enter selecionar)"
          autoComplete="off"
          style={{width:'100%',padding:'8px 12px',background:G.card,
            border:`1px solid ${open && results.length ? G.accent : G.border}`,
            borderRadius:8,color:G.text,fontSize:13,outline:'none',
            boxSizing:'border-box',transition:'border-color .15s'}}
        />

        {/* Dropdown */}
        {open && results.length > 0 && (
          <div ref={listRef} style={{
            position:'absolute',top:'calc(100% + 4px)',left:0,right:0,
            background:G.panel,border:`1px solid ${G.accent}55`,
            borderRadius:8,zIndex:9999,maxHeight:240,overflowY:'auto',
            boxShadow:'0 12px 40px #00000088',
          }}>
            {results.map((f, i) => (
              <div
                key={i}
                onMouseDown={e => { e.preventDefault(); choose(f); }} // preventDefault evita blur no input
                onMouseEnter={() => setHigh(i)}
                style={{
                  padding:'8px 12px',cursor:'pointer',fontSize:13,
                  color: i === highlighted ? '#0f1117' : G.text,
                  background: i === highlighted ? G.accent : 'transparent',
                  borderBottom:`1px solid ${G.border}30`,
                  display:'flex',justifyContent:'space-between',alignItems:'center',
                  transition:'background .1s',
                }}
              >
                <span style={{fontWeight: i === highlighted ? 700 : 400}}>{f.nome}</span>
                <span style={{
                  fontSize:11,
                  color: i === highlighted ? '#0f1117aa' : G.muted,
                  marginLeft:8,
                }}>{f.medida}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Quantidade ── */}
      <div style={{display:'flex',alignItems:'center',gap:6}}>
        <input
          ref={qtdRef}
          value={qtd}
          onChange={e => setQtd(e.target.value)}
          onKeyDown={handleQtdKey}
          type="number"
          min="0"
          placeholder={sel?.unidade ? 'Un.' : 'g'}
          style={{width:72,padding:'8px 10px',background:G.card,
            border:`1px solid ${G.border}`,borderRadius:8,
            color:G.text,fontSize:13,outline:'none'}}
        />
        <span style={{color:G.muted,fontSize:12,minWidth:16}}>{sel?.unidade ? 'un.' : 'g'}</span>
      </div>

      {/* ── Botão adicionar ── */}
      <button
        onClick={add}
        disabled={!sel || !qtd}
        style={{padding:'8px 18px',background:G.accent,color:'#0f1117',borderRadius:8,
          border:'none',fontWeight:700,fontSize:13,
          cursor: sel && qtd ? 'pointer' : 'not-allowed',
          opacity: sel && qtd ? 1 : 0.4,
          transition:'opacity .15s'}}
      >
        + Adicionar
      </button>
    </div>
  );
};

// Tabela de uma refeição
const MealTable = ({ meal, onChange, onDelete, weight }) => {
  const [name, setName] = useState(meal.nome);

  const totals = useMemo(() => {
    const t = {kcal:0,ptn_a:0,ptn_v:0,carb:0,sat:0,poli:0,mono:0,fibra:0};
    meal.items.forEach(({food,qtd}) => {
      t.kcal += calcKcal(food,qtd);
      ['ptn_a','ptn_v','carb','sat','poli','mono','fibra'].forEach(k => t[k] += calcNutriente(food,qtd,k));
    });
    return t;
  }, [meal.items]);

  const removeItem = (idx) => {
    const items = meal.items.filter((_,i)=>i!==idx);
    onChange({...meal, items});
  };

  return (
    <div style={{background:G.card,borderRadius:12,border:`1px solid ${G.border}`,marginBottom:12}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 14px',background:G.panel,borderRadius:'12px 12px 0 0'}}>
        <input value={name} onChange={e=>{setName(e.target.value);onChange({...meal,nome:e.target.value});}}
          style={{background:'transparent',border:'none',color:G.text,fontSize:14,fontWeight:700,outline:'none',flex:1}}/>
        <div style={{display:'flex',gap:12,alignItems:'center'}}>
          <span style={{color:G.accent,fontSize:13,fontWeight:600}}>{totals.kcal.toFixed(0)} kcal</span>
          <button onClick={onDelete} style={{background:'none',border:'none',color:G.danger,cursor:'pointer',fontSize:16,padding:0}}>×</button>
        </div>
      </div>
      <div style={{padding:'10px 14px',position:'relative'}}>
        <FoodSearch onAdd={item=>onChange({...meal,items:[...meal.items,item]})}/>
        {meal.items.length > 0 && (
          <table style={{width:'100%',marginTop:12,borderCollapse:'collapse',fontSize:12}}>
            <thead>
              <tr style={{color:G.muted}}>
                <th style={{textAlign:'left',padding:'4px 6px',fontWeight:500}}>Alimento</th>
                <th style={{textAlign:'right',padding:'4px 6px',fontWeight:500}}>Qtd</th>
                <th style={{textAlign:'right',padding:'4px 6px',fontWeight:500}}>Kcal</th>
                <th style={{textAlign:'right',padding:'4px 6px',fontWeight:500}}>Ptn</th>
                <th style={{textAlign:'right',padding:'4px 6px',fontWeight:500}}>Carb</th>
                <th style={{textAlign:'right',padding:'4px 6px',fontWeight:500}}>Gord</th>
                <th style={{padding:'4px 6px'}}></th>
              </tr>
            </thead>
            <tbody>
              {meal.items.map((item,i) => {
                const k = calcKcal(item.food, item.qtd);
                const ptn = calcNutriente(item.food,item.qtd,'ptn_a') + calcNutriente(item.food,item.qtd,'ptn_v');
                const carb = calcNutriente(item.food,item.qtd,'carb');
                const gord = calcNutriente(item.food,item.qtd,'sat') + calcNutriente(item.food,item.qtd,'poli') + calcNutriente(item.food,item.qtd,'mono');
                const updateSub = (val) => {
                  const items = meal.items.map((it,idx) => idx===i ? {...it, sub: val} : it);
                  onChange({...meal, items});
                };
                return (
                  <tr key={i} style={{borderTop:`1px solid ${G.border}30`,color:G.text}}>
                    <td style={{padding:'5px 6px'}}>
                      <div style={{fontWeight:500}}>{item.food.nome}</div>
                      <input
                        value={item.sub || ''}
                        onChange={e => updateSub(e.target.value)}
                        placeholder="substituição… ex: ou macarrão 150g"
                        style={{marginTop:3,width:'100%',fontSize:11,padding:'2px 6px',
                          background:'transparent',border:`1px dashed ${G.border}`,
                          borderRadius:4,color:G.muted,outline:'none',
                          fontStyle:'italic'}}
                      />
                    </td>
                    <td style={{textAlign:'right',padding:'5px 6px',color:G.muted,verticalAlign:'top'}}>{item.qtd}{item.food.unidade?'un.':'g'}</td>
                    <td style={{textAlign:'right',padding:'5px 6px',color:G.accent,verticalAlign:'top'}}>{k.toFixed(0)}</td>
                    <td style={{textAlign:'right',padding:'5px 6px',verticalAlign:'top'}}>{ptn.toFixed(1)}g</td>
                    <td style={{textAlign:'right',padding:'5px 6px',verticalAlign:'top'}}>{carb.toFixed(1)}g</td>
                    <td style={{textAlign:'right',padding:'5px 6px',verticalAlign:'top'}}>{gord.toFixed(1)}g</td>
                    <td style={{padding:'5px 6px',verticalAlign:'top'}}>
                      <button onClick={()=>removeItem(i)} style={{background:'none',border:'none',color:G.danger,cursor:'pointer',fontSize:14}}>×</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr style={{borderTop:`1px solid ${G.border}`,color:G.accent,fontWeight:700}}>
                <td style={{padding:'6px 6px'}}>Total</td>
                <td></td>
                <td style={{textAlign:'right',padding:'6px 6px'}}>{totals.kcal.toFixed(0)}</td>
                <td style={{textAlign:'right',padding:'6px 6px'}}>{(totals.ptn_a+totals.ptn_v).toFixed(1)}g</td>
                <td style={{textAlign:'right',padding:'6px 6px'}}>{totals.carb.toFixed(1)}g</td>
                <td style={{textAlign:'right',padding:'6px 6px'}}>{(totals.sat+totals.poli+totals.mono).toFixed(1)}g</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
};

// Resumo nutricional completo
const Summary = ({ meals, targetKcal, weight }) => {
  const totals = useMemo(() => {
    const t = {};
    const keys = ['kcal','ptn_a','ptn_v','carb','sat','poli','mono','fibra','ca','mg','mn','p','fe','na','k','cu','zn','vit_a','b1','b2','b6','b3','vit_c','se','vit_d','vit_e','b9'];
    keys.forEach(k => t[k] = 0);
    meals.forEach(m => m.items.forEach(({food,qtd}) => {
      t.kcal += calcKcal(food,qtd);
      keys.filter(k=>k!=='kcal').forEach(k => t[k] += calcNutriente(food,qtd,k));
    }));
    return t;
  }, [meals]);

  const ptn = totals.ptn_a + totals.ptn_v;
  const gord = totals.sat + totals.poli + totals.mono;
  const kcal = totals.kcal || 1;

  const macro = [
    {label:'Proteína Animal', g:totals.ptn_a, kcal_v: totals.ptn_a*4, pct: (totals.ptn_a*4/kcal*100), color:'#60a5fa'},
    {label:'Proteína Vegetal', g:totals.ptn_v, kcal_v: totals.ptn_v*4, pct: (totals.ptn_v*4/kcal*100), color:'#a78bfa'},
    {label:'Carboidrato', g:totals.carb, kcal_v: totals.carb*4, pct: (totals.carb*4/kcal*100), color:'#fbbf24'},
    {label:'Gord. Saturada', g:totals.sat, kcal_v: totals.sat*9, pct: (totals.sat*9/kcal*100), color:'#f87171'},
    {label:'Gord. Poliinsaturada', g:totals.poli, kcal_v: totals.poli*9, pct: (totals.poli*9/kcal*100), color:'#fb923c'},
    {label:'Gord. Monoinsaturada', g:totals.mono, kcal_v: totals.mono*9, pct: (totals.mono*9/kcal*100), color:'#34d399'},
  ];

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
      {/* Macros */}
      <div style={{background:G.card,borderRadius:12,border:`1px solid ${G.border}`,padding:16}}>
        <div style={{fontWeight:700,color:G.text,marginBottom:12,fontSize:13}}>📊 Macronutrientes</div>
        <div style={{textAlign:'center',marginBottom:12}}>
          <div style={{fontSize:28,fontWeight:900,background:G.grad,WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>
            {totals.kcal.toFixed(0)}
          </div>
          <div style={{color:G.muted,fontSize:12}}>kcal totais / meta: {targetKcal} kcal</div>
          {weight > 0 && <div style={{color:G.muted,fontSize:11,marginTop:2}}>{(totals.kcal/weight).toFixed(1)} kcal/kg · {(ptn/weight).toFixed(1)}g ptn/kg</div>}
        </div>
        <div style={{height:6,borderRadius:6,background:'#2a3050',marginBottom:16,overflow:'hidden'}}>
          <div style={{height:'100%',width:`${Math.min(totals.kcal/targetKcal*100,100)}%`,background:G.grad,transition:'width .5s'}}/>
        </div>
        <table style={{width:'100%',fontSize:12,borderCollapse:'collapse'}}>
          <thead><tr style={{color:G.muted}}>
            <th style={{textAlign:'left',padding:'3px 0',fontWeight:500}}>Nutriente</th>
            <th style={{textAlign:'right',fontWeight:500}}>g/dia</th>
            <th style={{textAlign:'right',fontWeight:500}}>%kcal</th>
            <th style={{textAlign:'right',fontWeight:500}}>kcal</th>
          </tr></thead>
          <tbody>
            {macro.map((m,i)=>(
              <tr key={i} style={{borderTop:`1px solid ${G.border}30`,color:G.text}}>
                <td style={{padding:'4px 0',display:'flex',alignItems:'center',gap:6}}>
                  <span style={{width:8,height:8,borderRadius:'50%',background:m.color,display:'inline-block'}}/>
                  {m.label}
                </td>
                <td style={{textAlign:'right',padding:'4px 0'}}>{m.g.toFixed(1)}</td>
                <td style={{textAlign:'right',padding:'4px 0',color:m.color}}>{m.pct.toFixed(1)}%</td>
                <td style={{textAlign:'right',padding:'4px 0'}}>{m.kcal_v.toFixed(0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Micronutrientes */}
      <div style={{background:G.card,borderRadius:12,border:`1px solid ${G.border}`,padding:16,overflowY:'auto',maxHeight:380}}>
        <div style={{fontWeight:700,color:G.text,marginBottom:12,fontSize:13}}>💊 Micronutrientes (% IDR)</div>
        {[
          {k:'fibra',label:'Fibra',unit:'g'},{k:'ca',label:'Cálcio',unit:'mg'},{k:'mg',label:'Magnésio',unit:'mg'},
          {k:'p',label:'Fósforo',unit:'mg'},{k:'fe',label:'Ferro',unit:'mg'},{k:'na',label:'Sódio',unit:'mg'},
          {k:'k',label:'Potássio',unit:'mg'},{k:'zn',label:'Zinco',unit:'mg'},{k:'vit_a',label:'Vit A',unit:'mcg'},
          {k:'b1',label:'Vit B1',unit:'mg'},{k:'b2',label:'Vit B2',unit:'mg'},{k:'b6',label:'Vit B6',unit:'mg'},
          {k:'b3',label:'Vit B3',unit:'mg'},{k:'vit_c',label:'Vit C',unit:'mg'},{k:'se',label:'Selênio',unit:'mcg'},
          {k:'vit_d',label:'Vit D',unit:'mcg'},{k:'vit_e',label:'Vit E',unit:'mg'},{k:'b9',label:'Folato B9',unit:'mcg'},
        ].map(({k,label,unit})=>IDR[k]&&(
          <Badge key={k} v={totals[k]} max={IDR[k]} label={label} unit={unit}/>
        ))}
      </div>
    </div>
  );
};

// ─── APP PRINCIPAL ───────────────────────────────────────────────────────────
// ─── TEMPLATE DE IMPRESSÃO ───────────────────────────────────────────────────
// Replica fielmente o layout da aba "Template" da planilha original:
// - Nome do paciente centralizado, fonte 18px bold (igual à planilha)
// - Recomendações em laranja #E36C0A (cor exata da planilha)
// - Nome de cada refeição em negrito, sem fundo
// - Itens alternando entre #EBF1DE (verde-claro) e branco, como na planilha
// - Tabela nutricional com cabeçalho e dados em #C5D9F1 (azul-claro), igual ao Excel
// - Rodapé com dados do profissional
const PrintTemplate = ({ patient, targetKcal }) => {
  const printRef = useRef();
  const [logo, setLogo] = useState(() => localStorage.getItem('nutriplan_logo') || null);
  const [logoPos, setLogoPos] = useState(() => localStorage.getItem('nutriplan_logo_pos') || 'header');

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setLogo(dataUrl);
      localStorage.setItem('nutriplan_logo', dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    setLogo(null);
    localStorage.removeItem('nutriplan_logo');
  };

  // Calcula totais gerais da dieta toda
  const totals = useMemo(() => {
    const t = {kcal:0,ptn_a:0,ptn_v:0,carb:0,sat:0,poli:0,mono:0,fibra:0,
               ca:0,mg:0,fe:0,na:0,k:0,zn:0,vit_a:0,b1:0,b2:0,b6:0,b3:0,vit_c:0,se:0,vit_d:0,vit_e:0,b9:0};
    patient.meals.forEach(m => m.items.forEach(({food,qtd}) => {
      t.kcal += calcKcal(food, qtd);
      Object.keys(t).filter(k=>k!=='kcal').forEach(k => t[k] += calcNutriente(food, qtd, k));
    }));
    return t;
  }, [patient.meals]);

  const kcal = totals.kcal || 1;
  const peso = patient.peso || 1;

  // Função para imprimir: abre o conteúdo numa janela nova com CSS de impressão
  const handlePrint = () => {
    const content = printRef.current.innerHTML;
    const win = window.open('', '_blank');
    win.document.write(`
      <!DOCTYPE html><html><head>
      <meta charset="UTF-8">
      <title>Plano Alimentar - ${patient.nome || 'Paciente'}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: Arial, sans-serif; font-size: 10pt; color: #000; background: #fff; }
        @media print {
          body { margin: 1cm 1.5cm; }
          .meal-block {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .orientacoes-block {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          table { page-break-inside: avoid; break-inside: avoid; }
        }
        table { border-collapse: collapse; width: 100%; }
        td, th { padding: 3px 6px; }
      </style>
      </head><body>${content}</body></html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 300);
  };

  // Macros para a tabela nutricional (replicando colunas da planilha: g/dieta, %/kcal, kcal, g/kg)
  const ptnTotal = totals.ptn_a + totals.ptn_v;
  const gordTotal = totals.sat + totals.poli + totals.mono;
  const macroRows = [
    { label: 'Proteína (Total)',       g: ptnTotal,     kcalV: ptnTotal * 4,     bold: true },
    { label: 'Proteína (Animal)',      g: totals.ptn_a, kcalV: totals.ptn_a * 4, sub: true  },
    { label: 'Proteína (Vegetal)',     g: totals.ptn_v, kcalV: totals.ptn_v * 4, sub: true  },
    { label: 'Carboidrato',            g: totals.carb,  kcalV: totals.carb * 4,  bold: true },
    { label: 'Fibra',                  g: totals.fibra, kcalV: 0,                bold: true, noKcal: true },
    { label: 'Gordura Total',          g: gordTotal,    kcalV: gordTotal * 9,    bold: true },
    { label: 'Gordura Saturada',       g: totals.sat,   kcalV: totals.sat * 9,   sub: true  },
    { label: 'Gordura Polinsaturada',  g: totals.poli,  kcalV: totals.poli * 9,  sub: true  },
    { label: 'Gordura Monoinsaturada', g: totals.mono,  kcalV: totals.mono * 9,  sub: true  },
  ];

  // Cores exatas da planilha
  const COR_LINHA_PAR   = '#EBF1DE'; // verde-claro (linhas ímpares dos alimentos)
  const COR_TABELA      = '#C5D9F1'; // azul-claro (tabela nutricional)
  const COR_REC         = '#E36C0A'; // laranja (recomendações)
  const COR_HEADER_REF  = '#D7E4BC'; // verde médio (cabeçalho de refeição)

  return (
    <div style={{background:G.card,borderRadius:12,border:`1px solid ${G.border}`,padding:16}}>
      {/* Cabeçalho da seção no app */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12,flexWrap:'wrap',gap:8}}>
        <div style={{fontWeight:700,fontSize:13,color:G.text}}>🖨 Template para Impressão</div>
        <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
          {/* Controles de logo */}
          <div style={{display:'flex',gap:6,alignItems:'center'}}>
            {logo ? (
              <>
                <img src={logo} alt="logo" style={{height:32,borderRadius:4,border:`1px solid ${G.border}`,objectFit:'contain',background:'#fff',padding:2}}/>
                <select value={logoPos} onChange={e=>{setLogoPos(e.target.value);localStorage.setItem('nutriplan_logo_pos',e.target.value);}}
                  style={{padding:'4px 8px',background:G.panel,border:`1px solid ${G.border}`,borderRadius:6,color:G.text,fontSize:12,outline:'none'}}>
                  <option value="header">No cabeçalho</option>
                  <option value="footer">No rodapé</option>
                </select>
                <button onClick={removeLogo} style={{padding:'4px 8px',background:'none',border:`1px solid ${G.danger}`,borderRadius:6,color:G.danger,fontSize:12,cursor:'pointer'}}>
                  Remover
                </button>
              </>
            ) : (
              <label style={{padding:'5px 12px',background:G.card,border:`1px dashed ${G.border}`,borderRadius:6,color:G.muted,fontSize:12,cursor:'pointer',display:'flex',alignItems:'center',gap:6}}>
                🖼 Adicionar logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} style={{display:'none'}}/>
              </label>
            )}
          </div>
          <button onClick={handlePrint}
            style={{padding:'7px 18px',background:G.accent,border:'none',borderRadius:8,
                    color:'#0f1117',fontWeight:700,fontSize:13,cursor:'pointer',letterSpacing:'-0.3px'}}>
            Imprimir / Salvar PDF
          </button>
        </div>
      </div>

      {/* ── PRÉVIA — idêntica ao impresso ── */}
      <div ref={printRef} style={{
        background:'#fff', color:'#000', borderRadius:8,
        fontFamily:'Arial, sans-serif', fontSize:'10pt', lineHeight:1.5,
        border:`1px solid ${G.border}`,
        overflow:'hidden',
      }}>

        {/* ══ CABEÇALHO: logo à esquerda, dados profissional à direita ══ */}
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center',
          padding:'16px 24px', borderBottom:'2px solid #e0e0e0'}}>
          {/* Logo */}
          <div style={{minWidth:120}}>
            {logo ? (
              <img src={logo} alt="logo" style={{maxHeight:64,maxWidth:160,objectFit:'contain'}}/>
            ) : (
              <div style={{width:120,height:48,background:'#f5f5f5',borderRadius:4,
                display:'flex',alignItems:'center',justifyContent:'center',
                color:'#bbb',fontSize:'9pt'}}>sem logo</div>
            )}
          </div>
          {/* Dados profissional */}
          <div style={{textAlign:'right', fontSize:'9.5pt', color:'#333', lineHeight:1.6}}>
            {patient.profissional.nome && <div style={{fontWeight:'bold'}}>{patient.profissional.nome}</div>}
            {patient.profissional.crn && <div>CRN {patient.profissional.crn}</div>}
            {patient.profissional.contato && <div>{patient.profissional.contato}</div>}
          </div>
        </div>

        <div style={{padding:'20px 24px'}}>

          {/* ══ NOME DO PACIENTE ══ */}
          <div style={{textAlign:'center', marginBottom:patient.objetivo ? 4 : 16}}>
            <div style={{fontWeight:'bold', fontSize:'16pt'}}>
              {patient.nome || 'Paciente'}
            </div>
          </div>

          {/* ══ TÍTULO: objetivo centralizado ══ */}
          {patient.objetivo && (
            <div style={{textAlign:'center', marginBottom:16}}>
              <div style={{fontWeight:'bold', fontSize:'12pt', color:'#444'}}>{patient.objetivo}</div>
              <div style={{fontSize:'9.5pt', color:'#777'}}>Planejamento alimentar</div>
            </div>
          )}

          {/* ══ ORIENTAÇÕES INICIAIS ══ */}
          {patient.rec1 && (
            <div className="orientacoes-block" style={{margin:'16px 0', padding:'14px 18px',
              background:'#f8f8f8', border:'1px solid #e0e0e0', borderRadius:6}}>
              <div style={{fontWeight:'bold', fontSize:'11pt', marginBottom:8}}>Orientações gerais</div>
              <div style={{fontSize:'9.5pt', color:'#333', whiteSpace:'pre-wrap', lineHeight:1.7}}>
                {patient.rec1}
              </div>
            </div>
          )}

          {/* ══ REFEIÇÕES: inspiradas no modelo PDF ══
              - Cabeçalho cinza centralizado em negrito
              - Tabela de 2 colunas: alimento | quantidade
              - Substituições em bullet points abaixo da tabela */}
          {patient.meals.map((m) => (
            <div key={m.id} className="meal-block" style={{marginBottom:20}}>

              {/* Cabeçalho da refeição — caixa cinza centralizada como no PDF */}
              <div style={{
                textAlign:'center', fontWeight:'bold', fontSize:'11pt',
                padding:'7px 12px', background:'#EFEFEF',
                border:'1px solid #d0d0d0', borderRadius:'4px 4px 0 0',
                marginBottom:0,
              }}>
                {m.nome}
              </div>

              {/* Tabela de alimentos — duas colunas: nome | quantidade */}
              {m.items.length > 0 && (
                <table style={{width:'100%', borderCollapse:'collapse', fontSize:'9.5pt',
                  border:'1px solid #d0d0d0', borderTop:'none'}}>
                  <tbody>
                    {m.items.map(({food, qtd, sub}, idx) => (
                      <tr key={idx} style={{borderBottom:'1px solid #e8e8e8'}}>
                        <td style={{padding:'5px 10px', width:'60%',
                          background: idx % 2 === 0 ? '#fff' : '#fafafa'}}>
                          {food.nome}
                        </td>
                        <td style={{padding:'5px 10px', color:'#444',
                          background: idx % 2 === 0 ? '#fff' : '#fafafa'}}>
                          {qtd}{food.unidade ? 'un.' : 'g'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Substituições em bullet points — estilo do PDF */}
              {m.items.some(it => it.sub) && (
                <div style={{padding:'8px 12px', border:'1px solid #d0d0d0',
                  borderTop:'none', fontSize:'9pt', background:'#fff'}}>
                  {m.items.filter(it => it.sub).map(({food, sub}, idx) => (
                    <div key={idx} style={{marginBottom:4}}>
                      <span style={{fontWeight:'bold'}}>• Substituição para {food.nome}: </span>
                      <span style={{color:'#333'}}>{sub}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* ══ ORIENTAÇÕES FINAIS ══ */}
          {patient.rec2 && (
            <div className="orientacoes-block" style={{margin:'16px 0', padding:'14px 18px',
              background:'#f8f8f8', border:'1px solid #e0e0e0', borderRadius:6}}>
              <div style={{fontSize:'9.5pt', color:'#333', whiteSpace:'pre-wrap', lineHeight:1.7}}>
                {patient.rec2}
              </div>
            </div>
          )}

          {/* ══ TABELA NUTRICIONAL (mantida idêntica à planilha) ══ */}
          <div style={{marginTop:20}}>
            <div style={{textAlign:'center', fontWeight:'bold', fontSize:'11pt', marginBottom:6}}>
              Relatório de nutrientes
            </div>
            {patient.objetivo && (
              <div style={{textAlign:'center', fontSize:'9pt', color:'#555', marginBottom:10}}>
                {patient.objetivo}
              </div>
            )}

            {/* Tabela por refeição */}
            <table style={{width:'100%', borderCollapse:'collapse', fontSize:'9.5pt', marginBottom:16}}>
              <thead>
                <tr style={{borderBottom:'2px solid #333'}}>
                  <th style={{textAlign:'left', padding:'5px 8px', fontWeight:'bold'}}>Refeição</th>
                  <th style={{textAlign:'center', padding:'5px 8px', fontWeight:'bold'}}>Proteínas</th>
                  <th style={{textAlign:'center', padding:'5px 8px', fontWeight:'bold'}}>Lipídeos</th>
                  <th style={{textAlign:'center', padding:'5px 8px', fontWeight:'bold'}}>Carboidratos</th>
                  <th style={{textAlign:'center', padding:'5px 8px', fontWeight:'bold'}}>Calorias</th>
                </tr>
              </thead>
              <tbody>
                {patient.meals.map((m, mi) => {
                  const mt = {kcal:0,ptn:0,gord:0,carb:0};
                  m.items.forEach(({food,qtd}) => {
                    mt.kcal += calcKcal(food,qtd);
                    mt.ptn  += calcNutriente(food,qtd,'ptn_a') + calcNutriente(food,qtd,'ptn_v');
                    mt.gord += calcNutriente(food,qtd,'sat') + calcNutriente(food,qtd,'poli') + calcNutriente(food,qtd,'mono');
                    mt.carb += calcNutriente(food,qtd,'carb');
                  });
                  return (
                    <tr key={m.id} style={{borderBottom:'1px solid #e0e0e0'}}>
                      <td style={{padding:'5px 8px'}}>{m.nome}</td>
                      <td style={{textAlign:'center', padding:'5px 8px'}}>{mt.ptn.toFixed(1)}g</td>
                      <td style={{textAlign:'center', padding:'5px 8px'}}>{mt.gord.toFixed(1)}g</td>
                      <td style={{textAlign:'center', padding:'5px 8px'}}>{mt.carb.toFixed(1)}g</td>
                      <td style={{textAlign:'center', padding:'5px 8px'}}>{mt.kcal.toFixed(0)} Kcal</td>
                    </tr>
                  );
                })}
                {/* Linha de total */}
                <tr style={{borderTop:'2px solid #333', fontWeight:'bold', background:'#f5f5f5'}}>
                  <td style={{padding:'5px 8px'}}>Total das refeições</td>
                  <td style={{textAlign:'center', padding:'5px 8px'}}>{(totals.ptn_a+totals.ptn_v).toFixed(1)}g</td>
                  <td style={{textAlign:'center', padding:'5px 8px'}}>{(totals.sat+totals.poli+totals.mono).toFixed(1)}g</td>
                  <td style={{textAlign:'center', padding:'5px 8px'}}>{totals.carb.toFixed(1)}g</td>
                  <td style={{textAlign:'center', padding:'5px 8px'}}>{totals.kcal.toFixed(0)} Kcal</td>
                </tr>
              </tbody>
            </table>

            {/* Tabela de macros detalhada (fiel à planilha) */}
            <table style={{width:'100%',borderCollapse:'collapse',fontSize:'9.5pt'}}>
              <thead>
                <tr style={{background:'#fff'}}>
                  <th style={{textAlign:'left',padding:'4px 6px',borderBottom:'1px solid #aaa',fontWeight:'bold'}}>Macronutrientes</th>
                  <th style={{textAlign:'center',padding:'4px 6px',borderBottom:'1px solid #aaa',fontWeight:'bold'}}>g/dieta</th>
                  <th style={{textAlign:'center',padding:'4px 6px',borderBottom:'1px solid #aaa',fontWeight:'bold'}}>%/kcal</th>
                  <th style={{textAlign:'center',padding:'4px 6px',borderBottom:'1px solid #aaa',fontWeight:'bold'}}>Kcal</th>
                  <th style={{textAlign:'center',padding:'4px 6px',borderBottom:'1px solid #aaa',fontWeight:'bold'}}>g/kg</th>
                </tr>
              </thead>
              <tbody>
                {macroRows.map((r, i) => (
                  <tr key={i} style={{background: r.bold ? '#f5f5f5' : '#fff'}}>
                    <td style={{
                      padding: r.sub ? '2px 6px 2px 18px' : '3px 6px',
                      fontWeight: r.bold ? 'bold' : 'normal',
                      fontStyle: r.sub ? 'italic' : 'normal',
                      borderBottom:'1px solid #eee',
                      fontSize: r.sub ? '9pt' : '9.5pt',
                    }}>{r.label}</td>
                    <td style={{textAlign:'center',padding:'3px 6px',background:COR_TABELA,borderBottom:'1px solid #eee'}}>{r.g.toFixed(1)}</td>
                    <td style={{textAlign:'center',padding:'3px 6px',background:COR_TABELA,borderBottom:'1px solid #eee',color:r.noKcal?'#888':'inherit',fontStyle:r.noKcal?'italic':'inherit'}}>{r.noKcal ? '**' : (r.kcalV/kcal*100).toFixed(1)+'%'}</td>
                    <td style={{textAlign:'center',padding:'3px 6px',background:COR_TABELA,borderBottom:'1px solid #eee',color:r.noKcal?'#888':'inherit',fontStyle:r.noKcal?'italic':'inherit'}}>{r.noKcal ? '**' : r.kcalV.toFixed(0)}</td>
                    <td style={{textAlign:'center',padding:'3px 6px',background:COR_TABELA,borderBottom:'1px solid #eee',color:r.noKcal?'#888':'inherit',fontStyle:r.noKcal?'italic':'inherit'}}>{r.noKcal ? '**' : (r.g/peso).toFixed(1)}</td>
                  </tr>
                ))}
                <tr style={{fontWeight:'bold',borderTop:'2px solid #aaa',background:'#f5f5f5'}}>
                  <td style={{padding:'4px 6px'}}></td>
                  <td style={{textAlign:'center',padding:'4px 6px'}} colSpan={2}>Total</td>
                  <td style={{textAlign:'center',padding:'4px 6px',background:COR_TABELA}}>{totals.kcal.toFixed(0)}</td>
                  <td style={{textAlign:'center',padding:'4px 6px',color:'#555',fontSize:'9pt'}}>kcals</td>
                </tr>
                <tr style={{background:'#fafafa'}}>
                  <td style={{padding:'4px 6px'}}></td>
                  <td style={{textAlign:'center',padding:'4px 6px'}} colSpan={2}>Kcal/kg</td>
                  <td style={{textAlign:'center',padding:'4px 6px',background:COR_TABELA}}>{(totals.kcal/peso).toFixed(1)}</td>
                  <td style={{textAlign:'center',padding:'4px 6px',color:'#555',fontSize:'9pt'}}>kcal/kg</td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>{/* fim padding wrapper */}

        {/* ══ RODAPÉ ══ */}
        <div style={{borderTop:'2px solid #e0e0e0', padding:'10px 24px',
          display:'flex', justifyContent:'space-between', alignItems:'center',
          background:'#fafafa', fontSize:'9pt', color:'#555'}}>
          <div>
            {patient.profissional.nome && (
              <span style={{fontWeight:'bold'}}>Nutricionista {patient.profissional.nome}</span>
            )}
          </div>
          <div style={{textAlign:'right', lineHeight:1.6}}>
            {patient.profissional.crn && <div>CRN {patient.profissional.crn}</div>}
            {patient.profissional.contato && <div>{patient.profissional.contato}</div>}
          </div>
        </div>

      </div>
    </div>
  );
};

const STORAGE_KEY = 'nutriplan_v2';

const defaultPatient = () => ({
  id: Date.now(),
  nome: '', objetivo: '',
  peso: 70, altura: 170, idade: 30, sexo: 'M',
  gordura: 20, fa: 1.55,
  tmb_formula: 'mifflin',
  profissional: { nome: '', crn: '', contato: '' },
  meals: [],
  rec1: '', rec2: '',
});

export default function App() {
  const [patients, setPatients] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [defaultPatient()]; } catch { return [defaultPatient()]; }
  });
  const [currentId, setCurrentId] = useState(() => patients[0]?.id);
  const [tab, setTab] = useState('tmb');
  const [showProf, setShowProf] = useState(false);

  const patient = patients.find(p=>p.id===currentId) || patients[0];

  const save = useCallback((updated) => {
    setPatients(prev => {
      const next = prev.map(p => p.id===updated.id ? updated : p);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const upd = (field, val) => save({...patient, [field]:val});
  const updProf = (field, val) => save({...patient, profissional:{...patient.profissional,[field]:val}});

  const tmb = useMemo(() => patient.peso && patient.altura && patient.idade
    ? calcTMB({peso:patient.peso,altura:patient.altura,idade:patient.idade,sexo:patient.sexo,gordura:patient.gordura,fa:patient.fa})
    : null, [patient.peso,patient.altura,patient.idade,patient.sexo,patient.gordura,patient.fa]);

  const targetKcal = tmb ? tmb[patient.tmb_formula] || tmb.mifflin : 2000;

  const addMeal = () => save({...patient, meals:[...patient.meals, {id:Date.now(),nome:`Refeição ${patient.meals.length+1}`,items:[]}]});
  const updateMeal = (m) => save({...patient, meals:patient.meals.map(x=>x.id===m.id?m:x)});
  const deleteMeal = (id) => save({...patient, meals:patient.meals.filter(m=>m.id!==id)});

  const addPatient = () => {
    const p = defaultPatient();
    setPatients(prev=>{const n=[...prev,p];localStorage.setItem(STORAGE_KEY,JSON.stringify(n));return n;});
    setCurrentId(p.id);
  };
  const deletePatient = () => {
    if (patients.length<=1) return;
    const next = patients.filter(p=>p.id!==currentId);
    setPatients(next); localStorage.setItem(STORAGE_KEY,JSON.stringify(next));
    setCurrentId(next[0].id);
  };

  const inp = (label,field,type='text',opts={}) => (
    <div style={{display:'flex',flexDirection:'column',gap:4,flex:opts.flex||'1 1 120px'}}>
      <label style={{fontSize:11,color:G.muted,fontWeight:500}}>{label}</label>
      <input type={type} value={patient[field]||''} onChange={e=>upd(field,type==='number'?parseFloat(e.target.value)||0:e.target.value)}
        style={{padding:'7px 10px',background:G.panel,border:`1px solid ${G.border}`,borderRadius:8,color:G.text,fontSize:13,outline:'none'}}
        {...opts}/>
    </div>
  );

  const FA_OPTS = [
    {v:1.2,l:'Sedentário (1.2)'},{v:1.375,l:'Pouco ativo (1.375)'},
    {v:1.55,l:'Mod. ativo (1.55)'},{v:1.725,l:'Muito ativo (1.725)'},{v:1.9,l:'Extremamente ativo (1.9)'}
  ];

  const TMB_FMLS = [
    {k:'mifflin',l:'Mifflin-St Jeor',desc:'Melhor para emagrecimento'},
    {k:'harris',l:'Harris-Benedict',desc:'Clássica, crescimento muscular'},
    {k:'tinsley_p',l:'Tinsley (peso)',desc:'Atletas (considera peso)'},
    {k:'tinsley_mlg',l:'Tinsley (MLG)',desc:'Atletas (considera MLG)'},
    {k:'cunningham',l:'Cunningham',desc:'Atletas (baixo % gordura)'},
  ];

  return (
    <div style={{minHeight:'100vh',background:G.bg,color:G.text,fontFamily:"'DM Sans',system-ui,sans-serif"}}>
      {/* Barra superior */}
      <div style={{background:G.panel,borderBottom:`1px solid ${G.border}`,padding:'0 16px',display:'flex',alignItems:'center',gap:12,height:48,position:'sticky',top:0,zIndex:50}}>
        <span style={{fontWeight:900,fontSize:15,background:G.grad,WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',letterSpacing:'-0.5px'}}>
          NutriPlan Pro
        </span>
        <div style={{flex:1,display:'flex',gap:4,overflowX:'auto'}}>
          {patients.map(p=>(
            <button key={p.id} onClick={()=>setCurrentId(p.id)}
              style={{padding:'4px 12px',borderRadius:6,border:'none',fontSize:12,cursor:'pointer',whiteSpace:'nowrap',
                background:p.id===currentId?G.accent:G.card,color:p.id===currentId?'#0f1117':G.muted,fontWeight:p.id===currentId?700:400}}>
              {p.nome||'Novo Paciente'}
            </button>
          ))}
          <button onClick={addPatient} style={{padding:'4px 10px',borderRadius:6,border:`1px dashed ${G.border}`,background:'none',color:G.muted,fontSize:12,cursor:'pointer'}}>+ Paciente</button>
        </div>
        <button onClick={()=>setShowProf(!showProf)} style={{padding:'4px 10px',background:G.card,border:`1px solid ${G.border}`,borderRadius:6,color:G.muted,fontSize:12,cursor:'pointer'}}>
          ⚙ Profissional
        </button>
      </div>

      {/* Modal profissional */}
      {showProf && (
        <div style={{position:'fixed',inset:0,background:'#000000aa',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center'}}>
          <div style={{background:G.panel,borderRadius:16,padding:24,width:320,border:`1px solid ${G.border}`}}>
            <div style={{fontWeight:700,marginBottom:16}}>Dados do Profissional</div>
            {['nome','crn','contato'].map(f=>(
              <div key={f} style={{marginBottom:10}}>
                <label style={{fontSize:11,color:G.muted}}>{f.toUpperCase()}</label>
                <input value={patient.profissional[f]||''} onChange={e=>updProf(f,e.target.value)}
                  style={{width:'100%',marginTop:4,padding:'7px 10px',background:G.card,border:`1px solid ${G.border}`,borderRadius:8,color:G.text,fontSize:13,outline:'none',boxSizing:'border-box'}}/>
              </div>
            ))}
            <button onClick={()=>setShowProf(false)} style={{width:'100%',padding:'8px',background:G.accent,border:'none',borderRadius:8,fontWeight:700,color:'#0f1117',cursor:'pointer',marginTop:4}}>Fechar</button>
          </div>
        </div>
      )}

      {/* Tabs — sticky abaixo da navbar */}
      <div style={{position:'sticky',top:48,zIndex:40,background:G.bg,borderBottom:`1px solid ${G.border}`}}>
        <div style={{maxWidth:960,margin:'0 auto',padding:'0 12px',display:'flex',gap:4}}>
          {[{k:'tmb',l:'📐 Avaliação'},{k:'diet',l:'🍽 Plano Alimentar'},{k:'summary',l:'📊 Resumo'}].map(t=>(
            <button key={t.k} onClick={()=>setTab(t.k)}
              style={{padding:'10px 18px',background:'none',border:'none',
                borderBottom:tab===t.k?`2px solid ${G.accent}`:'2px solid transparent',
                color:tab===t.k?G.accent:G.muted,fontWeight:tab===t.k?700:400,
                cursor:'pointer',fontSize:13,transition:'color .15s'}}>
              {t.l}
            </button>
          ))}
        </div>
      </div>

      <div style={{maxWidth:960,margin:'0 auto',padding:'16px 12px'}}>

        {/* ABA: Avaliação */}
        {tab==='tmb' && (
          <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <div style={{background:G.card,borderRadius:12,border:`1px solid ${G.border}`,padding:16}}>
              <div style={{fontWeight:700,marginBottom:12,fontSize:13,color:G.accent}}>👤 Dados do Paciente</div>
              <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:10}}>
                {inp('Nome','nome')}
                {inp('Objetivo','objetivo')}
              </div>
              <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:10}}>
                {inp('Peso (kg)','peso','number')}
                {inp('Altura (cm)','altura','number')}
                {inp('Idade','idade','number')}
                <div style={{display:'flex',flexDirection:'column',gap:4,flex:'1 1 80px'}}>
                  <label style={{fontSize:11,color:G.muted}}>Sexo</label>
                  <select value={patient.sexo} onChange={e=>upd('sexo',e.target.value)}
                    style={{padding:'7px 10px',background:G.panel,border:`1px solid ${G.border}`,borderRadius:8,color:G.text,fontSize:13,outline:'none'}}>
                    <option value="M">Masculino</option>
                    <option value="F">Feminino</option>
                  </select>
                </div>
                {inp('% Gordura','gordura','number')}
              </div>
              <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                <div style={{flex:'1 1 200px',display:'flex',flexDirection:'column',gap:4}}>
                  <label style={{fontSize:11,color:G.muted}}>Fator de Atividade (FA)</label>
                  <input
                    type="number" step="0.01" min="1" max="2.5"
                    value={patient.fa}
                    onChange={e => upd('fa', parseFloat(e.target.value) || 1)}
                    style={{padding:'7px 10px',background:G.panel,border:`1px solid ${G.border}`,
                      borderRadius:8,color:G.text,fontSize:13,outline:'none'}}
                  />
                  <div style={{fontSize:10,color:G.muted,lineHeight:1.7,marginTop:2}}>
                    {FA_OPTS.map(o => (
                      <div key={o.v} style={{display:'flex',gap:6,cursor:'pointer'}}
                        onClick={() => upd('fa', o.v)}>
                        <span style={{color:G.accent,minWidth:34}}>{o.v}</span>
                        <span>{o.l.split('(')[0].trim()}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {tmb && (
                  <div style={{flex:'1 1 200px',display:'flex',gap:8,alignItems:'center',padding:'8px 12px',background:G.panel,borderRadius:8,border:`1px solid ${G.border}`}}>
                    <div>
                      <div style={{fontSize:11,color:G.muted}}>Massa Magra</div>
                      <div style={{fontWeight:700,color:G.accent}}>{tmb.mlg}kg</div>
                    </div>
                    <div style={{width:1,height:30,background:G.border}}/>
                    <div>
                      <div style={{fontSize:11,color:G.muted}}>Massa Gorda</div>
                      <div style={{fontWeight:700,color:G.warn}}>{tmb.mgorda}kg</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Fórmulas TMB */}
            {tmb && (
              <div style={{background:G.card,borderRadius:12,border:`1px solid ${G.border}`,padding:16}}>
                <div style={{fontWeight:700,marginBottom:12,fontSize:13,color:G.accent}}>🔥 Taxa Metabólica Basal (GCD = TMB × FA)</div>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:10}}>
                  {TMB_FMLS.map(f=>(
                    <div key={f.k} onClick={()=>upd('tmb_formula',f.k)} style={{
                      padding:12,borderRadius:10,border:`2px solid ${patient.tmb_formula===f.k?G.accent:G.border}`,
                      cursor:'pointer',background:patient.tmb_formula===f.k?`${G.accent}15`:G.panel,transition:'all .2s'}}>
                      <div style={{fontSize:11,color:G.muted,marginBottom:4}}>{f.l}</div>
                      <div style={{fontSize:22,fontWeight:900,color:patient.tmb_formula===f.k?G.accent:G.text}}>{tmb[f.k]}</div>
                      <div style={{fontSize:10,color:G.muted}}>kcal/dia</div>
                      <div style={{fontSize:10,color:G.muted,marginTop:4}}>{f.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <button onClick={deletePatient} disabled={patients.length<=1}
              style={{alignSelf:'flex-start',padding:'6px 14px',background:'none',border:`1px solid ${G.danger}`,borderRadius:8,color:G.danger,fontSize:12,cursor:'pointer',opacity:patients.length<=1?0.3:1}}>
              🗑 Excluir paciente
            </button>
          </div>
        )}

        {/* ABA: Plano Alimentar */}
        {tab==='diet' && (
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            <div>
              <label style={{fontSize:11,color:G.muted,fontWeight:500}}>Recomendações iniciais</label>
              <textarea value={patient.rec1||''} onChange={e=>upd('rec1',e.target.value)} rows={3}
                placeholder="Orientações para o paciente…"
                style={{width:'100%',marginTop:4,padding:'10px 12px',background:G.card,border:`1px solid ${G.border}`,borderRadius:8,color:G.text,fontSize:13,outline:'none',resize:'vertical',boxSizing:'border-box'}}/>
            </div>
            {patient.meals.map(m=>(
              <MealTable key={m.id} meal={m} onChange={updateMeal} onDelete={()=>deleteMeal(m.id)} weight={patient.peso}/>
            ))}
            <button onClick={addMeal}
              style={{padding:'10px',background:G.card,border:`1px dashed ${G.border}`,borderRadius:10,color:G.muted,cursor:'pointer',fontSize:13,transition:'all .2s'}}>
              + Adicionar Refeição
            </button>
            <div>
              <label style={{fontSize:11,color:G.muted,fontWeight:500}}>Recomendações adicionais</label>
              <textarea value={patient.rec2||''} onChange={e=>upd('rec2',e.target.value)} rows={3}
                placeholder="Orientações complementares…"
                style={{width:'100%',marginTop:4,padding:'10px 12px',background:G.card,border:`1px solid ${G.border}`,borderRadius:8,color:G.text,fontSize:13,outline:'none',resize:'vertical',boxSizing:'border-box'}}/>
            </div>
          </div>
        )}

        {/* ABA: Resumo */}
        {tab==='summary' && (
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            <Summary meals={patient.meals} targetKcal={targetKcal} weight={patient.peso}/>
            {/* Tabela por refeição */}
            {patient.meals.length > 0 && (
              <div style={{background:G.card,borderRadius:12,border:`1px solid ${G.border}`,padding:16}}>
                <div style={{fontWeight:700,color:G.text,marginBottom:12,fontSize:13}}>🗓 Distribuição por Refeição</div>
                <table style={{width:'100%',fontSize:12,borderCollapse:'collapse'}}>
                  <thead><tr style={{color:G.muted,borderBottom:`1px solid ${G.border}`}}>
                    <th style={{textAlign:'left',padding:'4px 0',fontWeight:500}}>Refeição</th>
                    <th style={{textAlign:'right',fontWeight:500}}>Kcal</th>
                    <th style={{textAlign:'right',fontWeight:500}}>Ptn(A)</th>
                    <th style={{textAlign:'right',fontWeight:500}}>Ptn(V)</th>
                    <th style={{textAlign:'right',fontWeight:500}}>Carb</th>
                    <th style={{textAlign:'right',fontWeight:500}}>Gord</th>
                    <th style={{textAlign:'right',fontWeight:500}}>Fibra</th>
                  </tr></thead>
                  <tbody>
                    {patient.meals.map(m=>{
                      const t = {kcal:0,ptn_a:0,ptn_v:0,carb:0,sat:0,poli:0,mono:0,fibra:0};
                      m.items.forEach(({food,qtd})=>{
                        t.kcal+=calcKcal(food,qtd);
                        ['ptn_a','ptn_v','carb','sat','poli','mono','fibra'].forEach(k=>t[k]+=calcNutriente(food,qtd,k));
                      });
                      return (
                        <tr key={m.id} style={{borderBottom:`1px solid ${G.border}30`,color:G.text}}>
                          <td style={{padding:'5px 0'}}>{m.nome}</td>
                          <td style={{textAlign:'right',color:G.accent,fontWeight:600}}>{t.kcal.toFixed(0)}</td>
                          <td style={{textAlign:'right'}}>{t.ptn_a.toFixed(1)}g</td>
                          <td style={{textAlign:'right'}}>{t.ptn_v.toFixed(1)}g</td>
                          <td style={{textAlign:'right'}}>{t.carb.toFixed(1)}g</td>
                          <td style={{textAlign:'right'}}>{(t.sat+t.poli+t.mono).toFixed(1)}g</td>
                          <td style={{textAlign:'right'}}>{t.fibra.toFixed(1)}g</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* ── TEMPLATE DE IMPRESSÃO (fiel à aba Template da planilha) ── */}
            {patient.meals.length > 0 && (
              <PrintTemplate patient={patient} targetKcal={targetKcal} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
